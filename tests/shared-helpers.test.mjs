import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { withBrowser, withContext, assertNoPageOverflow, assertNoElementOverflow, activateByKeyboard, assertColourMode, assertAccessible } from '../server/browser.mjs'
import { requestExpected, assertDenied, assertNoDisclosure, assertNoStore } from '../server/http.mjs'
import { packageTargets, verifyPackage } from '../server/packages.mjs'
import { dependencyGraph } from '../server/dependencies.mjs'
import { bundledCatalogue, planSync } from '../server/toolchain.mjs'

test('browser and context cleanup even when consumer assertion fails',async()=>{
  let closed=[]
  const context={close:async()=>closed.push('context')}
  const browser={newContext:async()=>context,close:async()=>closed.push('browser')}
  await assert.rejects(withBrowser({launch:async()=>browser},{},b=>withContext(b,{},async()=>{throw Error('failure')})),/failure/)
  assert.deepEqual(closed,['context','browser'])
})
test('browser layout checks reject overflow and hidden zero-width elements',async()=>{
  const ok={evaluate:async()=>({scroll:101,client:100})}
  await assertNoPageOverflow(ok)
  await assertNoElementOverflow(ok)
  await assert.rejects(assertNoPageOverflow(ok,0))
  await assert.rejects(assertNoElementOverflow({evaluate:async()=>({scroll:0,client:0})}))
})
test('keyboard helper requires actual focus; colour and accessibility use explicit inputs',async()=>{
  const calls=[]
  const page={keyboard:{press:async key=>calls.push(key)},waitForFunction:async(fn,arg)=>calls.push(arg)}
  await activateByKeyboard(page,{focus:async()=>{},evaluate:async()=>true})
  await assert.rejects(activateByKeyboard(page,{focus:async()=>{},evaluate:async()=>false}))
  await assertColourMode(page,'dark')
  assert.deepEqual(calls,['Enter',true])
  await assert.rejects(assertAccessible(page,{}),/approved axe/)
  const axe={evaluate:async(fn,arg)=>arg?[{id:'test',impact:'serious',nodes:1}]:true}
  await assert.rejects(assertAccessible(axe,{script:'approved.js'}),/violations/)
  await assertAccessible({evaluate:async(fn,arg)=>arg?[]:true},{script:'approved.js'})
})
test('HTTP checks exercise real local responses, deny redirects, and reject disclosure',async t=>{
  const server=createServer((req,res)=>{
    if(req.url==='/redirect'){res.writeHead(302,{Location:'/public'});return res.end()}
    if(req.url==='/public'){res.writeHead(200);return res.end('public')}
    res.writeHead(403,{'Cache-Control':'private, no-store'})
    res.end(req.url==='/leak'?'private-marker':'denied')
  })
  server.listen(0,'127.0.0.1');await once(server,'listening')
  t.after(()=>{server.closeAllConnections();return new Promise(resolve=>server.close(resolve))})
  const url='http://127.0.0.1:'+server.address().port
  assert.equal((await assertDenied(url+'/deny',{status:403,sentinels:['private-marker']})).body,'denied')
  await assert.rejects(assertDenied(url+'/leak',{status:403,sentinels:['private-marker']}),/prohibited/)
  await assert.rejects(requestExpected(url+'/redirect',{status:200}),/Unexpected HTTP status/)
  await assert.rejects(requestExpected(url+'/public',{status:200,noStore:true}),/no-store/)
  await assert.rejects(assertDenied(url,{status:200}))
  assert.throws(()=>assertNoDisclosure('body',[]))
  assert.throws(()=>assertNoStore(new Headers({'cache-control':'no-store=false'})))
})
test('package entry and packed inventory validate explicit exports and reject omissions or escapes',t=>{
  const root=mkdtempSync(join(tmpdir(),'package-check-'));t.after(()=>rmSync(root,{recursive:true,force:true}))
  const pkg={name:'sample',version:'1.0.0',exports:{'.':{import:'./index.mjs',types:'./index.d.ts'}},bin:{sample:'./index.mjs'}}
  for(const [file,value] of Object.entries({'package.json':JSON.stringify(pkg),'index.mjs':'export {}','index.d.ts':'export {}','CONTRACT.md':'# Contract','LICENSE':'MIT'}))writeFileSync(join(root,file),value)
  assert.deepEqual(packageTargets(pkg),['index.mjs','index.d.ts'])
  const inventory=[{name:'sample',version:'1.0.0',files:['package.json','index.mjs','index.d.ts','CONTRACT.md','LICENSE'].map(path=>({path}))}]
  assert.equal(verifyPackage(root,inventory).status,'pass-packed-inventory')
  assert.throws(()=>verifyPackage(root,[{...inventory[0],version:'2.0.0'}]),/version differs/)
  inventory[0].files.pop();assert.throws(()=>verifyPackage(root,inventory),/licence/)
  assert.throws(()=>packageTargets({name:'bad',exports:'./../private'}))
  assert.throws(()=>packageTargets({name:'bad',exports:{'./*':'./*.mjs'}}))
})
test('declared graph detects cycles, missing nodes and explicit extension edges; excludes dev dependencies',()=>{
  const a={name:'@nuxt-layers/a',dependencies:{'@nuxt-layers/b':'1'},devDependencies:{'@nuxt-layers/test':'1'}}
  const b={name:'@nuxt-layers/b'}
  assert.equal(dependencyGraph({packages:[a,b]}).status,'pass-declared-graph-only')
  assert.equal(dependencyGraph({packages:[a]}).missing.length,1)
  assert.equal(dependencyGraph({packages:[a],external:[b.name]}).missing.length,0)
  assert.equal(dependencyGraph({packages:[a,{...b,extensionEdges:[a.name]}]}).cycles.length,1)
  assert.equal(dependencyGraph({packages:[{...a,dependencies:{[a.name]:'1'}}]}).cycles.length,1)
})
test('catalogue supports 64-character accepted revisions and migrates old provenance without runtime additions',()=>{
  const baseline=bundledCatalogue(),revision='a'.repeat(64)
  const manifest={name:'application-test-template',dependencies:{nuxt:baseline.dependencies.nuxt}}
  const plan=planSync({baseline,revision,manifest,nodeVersion:''})
  assert.equal(plan.record.source.repository,'nuxt-layers-test/development-tools')
  assert.equal(plan.record.source.path,'toolchain-catalogue.json')
  assert.equal(plan.record.source.revision,revision)
  const old={...plan.record,source:{repository:'nuxt-layers-test/application-test-template',revision:'b'.repeat(40),path:'toolchain.json'}}
  const next=planSync({baseline,revision,manifest:plan.manifest,record:old,nodeVersion:plan.nodeVersion})
  assert.equal(next.recordChanged,true)
  assert.deepEqual(next.manifest,plan.manifest)
})
