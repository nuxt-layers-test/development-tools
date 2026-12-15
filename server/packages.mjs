import assert from 'node:assert/strict'
import { readFileSync, realpathSync, statSync } from 'node:fs'
import { resolve, relative, sep, isAbsolute } from 'node:path'

function leafTargets(value) {
  if (value===null) return []
  if(typeof value==='string')return [value]
  assert.ok(value&&typeof value==='object','Invalid package entry')
  return Object.values(value).flatMap(leafTargets)
}
export function packageTargets(manifest) {
  assert.ok(typeof manifest.name==='string'&&manifest.name.trim(),'Package name required')
  const paths=[...leafTargets(manifest.exports??null)]
  for(const target of paths)assert.ok(target.startsWith('./'),'Exports must be package-relative')
  for(const value of [manifest.main,manifest.module,manifest.types,manifest.typings,manifest.bin])if(value!==undefined)paths.push(...leafTargets(value))
  assert.ok(paths.length,'No explicit public package entries')
  return [...new Set(paths.map(path=>{
    assert.ok(!path.includes('*')&&!path.includes('\\')&&!isAbsolute(path),'Only explicit package-relative entry targets supported')
    const clean=path.replace(/^\.\//,'')
    assert.ok(clean&&!clean.split('/').some(part=>!part||part==='.'||part==='..'||part==='node_modules'),'Invalid package entry target')
    return clean
  }))]
}
export function verifyPackage(root, inventory) {
  root=realpathSync(root)
  const manifest=JSON.parse(readFileSync(resolve(root,'package.json'),'utf8'))
  const targets=packageTargets(manifest)
  for(const path of ['CONTRACT.md',...targets]){
    const absolute=realpathSync(resolve(root,path)), rel=relative(root,absolute)
    assert.ok(rel&&rel!=='..'&&!rel.startsWith('..'+sep)&&!isAbsolute(rel),'Package entry escapes root')
    assert.ok(statSync(absolute).isFile(),'Package entry is not a file: '+path)
  }
  if(inventory!==undefined){
    assert.ok(Array.isArray(inventory)&&inventory.length===1&&inventory[0].name===manifest.name&&Array.isArray(inventory[0].files),'Invalid npm pack JSON for package')
    if(manifest.version!==undefined)assert.equal(inventory[0].version,manifest.version,'Packed inventory version differs from package')
    const files=new Set(inventory[0].files.map(f=>f.path))
    for(const path of ['package.json','CONTRACT.md',...targets])assert.ok(files.has(path),'Packed package omits '+path)
    assert.ok([...files].some(p=>/^licen[cs]e(?:\..+)?$/i.test(p)),'Packed package omits licence')
  }
  return {name:manifest.name,targets,status:inventory?'pass-packed-inventory':'pass-local-entries-only'}
}
export function packageCommand(args) {
  assert.ok(!args.length||args.length===2&&args[0]==='--inventory'&&args[1]&&!args[1].startsWith('-'),'Usage: package check [--inventory npm-pack.json]')
  console.log(JSON.stringify(verifyPackage(process.cwd(),args.length?JSON.parse(readFileSync(args[1],'utf8')):undefined),null,2))
  return 0
}
