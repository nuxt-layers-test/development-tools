import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

/** Explicit declared direct graph, not an import scanner or resolved graph. */
export function dependencyGraph({packages,scopes=['@nuxt-layers/'],external=[]}) {
  assert.ok(Array.isArray(packages)&&packages.length,'Supply package manifests')
  assert.ok(Array.isArray(scopes)&&scopes.length&&scopes.every(s=>typeof s==='string'&&/^@[^/]+\/$/.test(s)),'Invalid internal scopes')
  assert.ok(Array.isArray(external)&&external.every(n=>typeof n==='string'&&n.trim()),'Invalid external names')
  const names=new Set(), edges=new Map(), missing=[]
  for(const pkg of packages){
    assert.ok(typeof pkg.name==='string'&&pkg.name.trim()&&!names.has(pkg.name),'Missing or duplicate package name')
    names.add(pkg.name)
  }
  for(const pkg of packages){
    const refs=new Set()
    for(const section of ['dependencies','optionalDependencies','peerDependencies']){
      const declarations=pkg[section]??{}
      assert.ok(declarations&&typeof declarations==='object'&&!Array.isArray(declarations),'Invalid dependency declarations')
      for(const name of Object.keys(declarations))if(names.has(name)||scopes.some(scope=>name.startsWith(scope)))refs.add(name)
    }
    // Explicit caller-supplied Nuxt extension edges, not inferred from package names.
    assert.ok(Array.isArray(pkg.extensionEdges??[]),'Invalid extension edges')
    for(const name of pkg.extensionEdges??[]){assert.ok(typeof name==='string'&&name.trim());refs.add(name)}
    for(const name of refs)if(!names.has(name)&&!external.includes(name))missing.push({from:pkg.name,to:name})
    edges.set(pkg.name,[...refs].filter(name=>names.has(name)).sort())
  }
  const state=new Map(),stack=[],cycles=[]
  function visit(name){
    state.set(name,1);stack.push(name)
    for(const next of edges.get(name)){
      if(state.get(next)===1)cycles.push([...stack.slice(stack.indexOf(next)),next])
      else if(!state.has(next))visit(next)
    }
    stack.pop();state.set(name,2)
  }
  for(const name of names)if(!state.has(name))visit(name)
  return {nodes:names.size,edges:Object.fromEntries(edges),missing,cycles,external,status:missing.length||cycles.length?'fail-declared-graph':'pass-declared-graph-only'}
}
export function dependencyCommand(args){
  assert.ok(args.length===1&&args[0]&&!args[0].startsWith('-'),'Usage: dependencies check graph.json')
  const result=dependencyGraph(JSON.parse(readFileSync(args[0],'utf8')))
  console.log(JSON.stringify(result,null,2))
  return result.status==='pass-declared-graph-only'?0:1
}
