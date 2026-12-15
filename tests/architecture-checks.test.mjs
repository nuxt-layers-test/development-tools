import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { layout, measure, classifyComposition, formatCompositionSummary, dependencyOnly, main } from '../server/architecture.mjs'

test('layout identifies prohibited src trees, including standalone libraries', () => {
  assert.equal(layout(['nuxt.config.ts', 'src/index.ts']).status, 'review-required')
  assert.equal(layout(['src/index.ts']).status, 'review-required')
  assert.equal(layout(['shared/index.ts']).status, 'pass-structural-only')
  assert.equal(layout(['nuxt.config.ts', 'server/services/index.ts']).status, 'pass-structural-only')
})
test('composition counts nonblank physical lines and rejects ambiguous/overlapping selection', () => {
  const read = () => 'first\n\nsecond\nthird\n'
  assert.deepEqual(measure([{path:'a',range:[1,2]},{path:'a',match:'third'}],read), {total:2,files:[{path:'a',lines:2}]})
  assert.throws(() => measure([{path:'a',range:[0,2]}],read))
  assert.throws(() => measure([{path:'a'},{path:'a',match:'third'}],read))
  assert.throws(() => measure([{path:'a',range:[1,2]},{path:'a',range:[2,3]}],read))
  assert.throws(() => measure([{path:'a',match:'missing'}],read))
  assert.throws(() => measure([{path:'a',match:'i'}],read))
  assert.throws(() => measure([],read))
  assert.equal(classifyComposition(51,false),'over-ceiling-selected-lines')
  assert.equal(classifyComposition(50,false),'incomplete-selection')
  assert.equal(classifyComposition(50,true),'within-ceiling-declared-selection')
})
test('dependency-only comparison rejects application manifest changes and additions', () => {
  const a={name:'host',scripts:{test:'node test'},dependencies:{provider:'a'}}
  assert.equal(dependencyOnly(a,{...a,dependencies:{provider:'b'}}),true)
  assert.equal(dependencyOnly(a,{...a,scripts:{test:'false'},dependencies:{provider:'b'}}),false)
  assert.equal(dependencyOnly(a,{...a,dependencies:{provider:'b',extra:'c'}}),false)
})
test('upgrade guard checks actual committed source differences', t => {
  const root=mkdtempSync(join(tmpdir(),'architecture-check-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
  const write=(path,content)=>writeFileSync(join(root,path),content)
  const commit=()=>{git('add','.');git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-m','fixture');return git('rev-parse','HEAD')}
  git('init','-q')
  write('package.json',JSON.stringify({name:'host',dependencies:{provider:'a'}}))
  write('pnpm-lock.yaml','a')
  write('host.ts','original')
  const a=commit()
  write('package.json',JSON.stringify({name:'host',dependencies:{provider:'b'}}))
  write('pnpm-lock.yaml','b')
  const b=commit()
  assert.equal(main(['upgrade',a,b],root),0)
  assert.equal(main(['upgrade',a,a],root),1)
  write('host.ts','changed')
  assert.equal(main(['upgrade',a,commit()],root),1)
})

test('summary distinguishes below, at and above ceiling without certifying incomplete selections', () => {
  const groups = [
    {name:'below',total:3,complete:false,status:classifyComposition(3,false)},
    {name:'equal',total:50,complete:true,status:classifyComposition(50,true)},
    {name:'above',total:51,complete:false,status:classifyComposition(51,false)},
  ]
  const output = formatCompositionSummary(groups)
  assert.match(output, /ARTEFACT-NAME\s+\|\s+SCORE-VALUE\s+\|\s+TARGET-VALUE/)
  assert.match(output, /below\s+\|\s+3\s+\|\s+50/)
  assert.match(output, /equal\s+\|\s+50\s+\|\s+50/)
  assert.match(output, /above\s+\|\s+51\s+\|\s+50/)
  assert.match(output, /Artefacts assessed\s+\|\s+3/)
  assert.match(output, /Above ceiling\s+\|\s+1/)
  assert.match(output, /At ceiling\s+\|\s+1/)
  assert.match(output, /Below ceiling\s+\|\s+1/)
  assert.match(output, /Incomplete selections\s+\|\s+2/)
  assert.match(output, /NOT ESTABLISHED/)
  assert.match(formatCompositionSummary([groups[1]]), /Declared composition conformance: WITHIN CEILING/)
})
test('table mode preserves strict exit codes, reporting behaviour and detailed JSON', t => {
  const root=mkdtempSync(join(tmpdir(),'architecture-summary-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'})
  git('init','-q')
  writeFileSync(join(root,'host.ts'),'one\n')
  const manifest=complete=>JSON.stringify({groups:[{name:'sample',complete,entries:[{path:'host.ts'}]}]})
  writeFileSync(join(root,'composition.json'),manifest(false))
  git('add','.')
  const output=[]
  const log=console.log
  console.log=value=>output.push(value)
  try {
    assert.equal(main(['composition','composition.json','--table'],root),1)
    assert.match(output.pop(), /NOT ESTABLISHED/)
    assert.equal(main(['composition','composition.json','--report','--table'],root),0)
    assert.match(output.pop(), /NOT ESTABLISHED/)
    assert.equal(main(['composition','composition.json'],root),1)
    const json=JSON.parse(output.pop())
    assert.equal(json.result[0].files[0].lines,1)
    assert.equal(json.result[0].complete,false)
    assert.throws(()=>main(['composition','composition.json','--table','--table'],root))
    writeFileSync(join(root,'composition.json'),manifest(true))
    assert.equal(main(['composition','composition.json','--table'],root),0)
    assert.match(output.pop(), /WITHIN CEILING/)
  } finally {console.log=log}
})
