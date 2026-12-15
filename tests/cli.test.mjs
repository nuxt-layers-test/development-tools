import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'

const cli = fileURLToPath(new URL('../bin/development-tools.mjs', import.meta.url))
test('public executable works from a different Git repository and preserves strict/report semantics', t => {
  const root = mkdtempSync(join(tmpdir(), 'development-tools-'))
  t.after(() => rmSync(root,{recursive:true,force:true}))
  execFileSync('git',['init','-q'],{cwd:root})
  mkdirSync(join(root,'scripts'))
  writeFileSync(join(root,'host.ts'),'one\n')
  const manifest = join(root,'scripts','architecture-composition.json')
  const set = complete => writeFileSync(manifest,JSON.stringify({groups:[{name:'sample',complete,entries:[{path:'host.ts'}]}]}))
  set(false)
  execFileSync('git',['add','.'],{cwd:root})
  const run = (...args) => spawnSync(process.execPath,[cli,...args],{cwd:root,encoding:'utf8'})
  assert.equal(run('--help').status,0)
  const strict = run('architecture','check')
  assert.equal(strict.status,1)
  assert.match(strict.stdout,/NOT ESTABLISHED/)
  const report = run('architecture','report')
  assert.equal(report.status,0)
  assert.match(report.stdout,/Incomplete selections\s+\|\s+1/)
  const json = run('architecture','composition','scripts/architecture-composition.json','--report')
  assert.equal(JSON.parse(json.stdout).result[0].total,1)
  set(true)
  assert.equal(run('architecture','check').status,0)
  const strictJson = run('architecture','check','--json')
  assert.equal(strictJson.status,0)
  assert.equal(JSON.parse(strictJson.stdout).result[0].total,1)
  const reportJson = run('architecture','report','--json')
  assert.equal(reportJson.status,0)
  assert.equal(JSON.parse(reportJson.stdout).result[0].total,1)
  assert.equal(run('architecture','unknown').status,1)
  assert.equal(run('toolchain','verify').status,1)
  assert.equal(run('toolchain','sync','--bad-option').status,1)
  const conflict = run('toolchain','sync','--check','--apply')
  assert.equal(conflict.status,1)
  assert.match(conflict.stderr,/Choose --check or --apply/)
  assert.match(run('toolchain','sync','--check','--check').stderr,/Repeated option/)
})
test('standalone offline toolchain verifies the consumer, not the tooling installation', t => {
  const root = mkdtempSync(join(tmpdir(),'development-toolchain-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const node=process.versions.node, pnpm='12.25.1'
  writeFileSync(join(root,'package.json'),JSON.stringify({name:'consumer',packageManager:'pnpm@'+pnpm,engines:{node:'>=22'}}))
  writeFileSync(join(root,'.node-version'),node+'\n')
  writeFileSync(join(root,'toolchain.json'),JSON.stringify({schemaVersion:1,node,pnpm,corepack:'0.36.0',profile:'typescript',dependencies:{},devDependencies:{},frameworkManaged:{}}))
  const run=()=>spawnSync(process.execPath,[cli,'toolchain','verify','--root',root],{encoding:'utf8',env:{...process.env,npm_config_user_agent:'pnpm/'+pnpm}})
  assert.equal(run().status,0)
  writeFileSync(join(root,'.node-version'),'0.0.0\n')
  assert.equal(run().status,1)
})
