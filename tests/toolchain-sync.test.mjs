import assert from 'node:assert/strict'
import test from 'node:test'
import { planSync } from '../server/toolchain.mjs'

const revision = 'a'.repeat(40)
const baseline = {
  schemaVersion: 1, node: '26.14.0', corepack: '0.36.0', pnpm: '12.25.1',
  dependencies: { nuxt: '4.7.1', vue: '3.5.46', 'vue-router': '5.6.0' },
  devDependencies: { '@types/node': '26.6.11', typescript: '6.0.3', 'vue-tsc': '3.3.14', tsx: '4.23.15', playwright: '1.65.1' },
  frameworkManaged: { nitropack: '2.14.0', vite: '8.4.0' },
}
const layer = {
  name: '@nuxt-layers/sample', engines: { node: '>=22' }, packageManager: 'pnpm@12.16.1',
  peerDependencies: { nuxt: '^4.5.0' }, dependencies: { zod: '^4.6.5' },
  devDependencies: { nuxt: '4.6.4', vue: '3.5.46', 'vue-router': '5.6.0', '@playwright/test': '1.60.0' },
}
test('layer sync keeps runtime engines, peers and unrelated libraries intact', () => {
  const plan = planSync({ baseline, revision, manifest: layer, nodeVersion: '26.13.0' })
  assert.equal(plan.manifest.engines.node, '>=22')
  assert.deepEqual(plan.manifest.peerDependencies, layer.peerDependencies)
  assert.deepEqual(plan.manifest.dependencies, layer.dependencies)
  assert.equal(plan.manifest.devDependencies.nuxt, baseline.dependencies.nuxt)
  assert.equal(plan.manifest.devDependencies['@playwright/test'], baseline.devDependencies.playwright)
  assert.equal(plan.manifest.devDependencies.playwright, undefined)
  assert.equal(plan.manifest.devDependencies.tsx, undefined)
  assert.equal(layer.devDependencies.nuxt, '4.6.4')
  assert.ok(plan.drift.length > 0)
  assert.equal(plan.record.source.revision, revision)
})
test('identical versions at a newer master commit are not drift', () => {
  const plan = planSync({ baseline, revision, manifest: layer, nodeVersion: '26.13.0' })
  const next = planSync({ baseline, revision: 'b'.repeat(40), manifest: plan.manifest, record: plan.record, nodeVersion: plan.nodeVersion })
  assert.deepEqual(next.drift, [])
  assert.equal(next.record.source.revision, revision)
})
test('host owns framework and exact development engines', () => {
  const manifest = { dependencies: { nuxt: '4.6.4', pg: '^8.0.0' }, devDependencies: { playwright: '1.60.0' } }
  const plan = planSync({ baseline, revision, manifest, nodeVersion: '' })
  assert.equal(plan.profile, 'nuxt-host')
  assert.equal(plan.manifest.engines.node, baseline.node)
  assert.equal(plan.manifest.dependencies.nuxt, baseline.dependencies.nuxt)
  assert.equal(plan.manifest.dependencies.pg, '^8.0.0')
  assert.equal(plan.manifest.devDependencies.nuxt, undefined)
})
test('framework-independent packages do not acquire Nuxt or unused tools', () => {
  const manifest = { engines: { node: '>=22' }, devDependencies: { typescript: '6.0.2' } }
  const plan = planSync({ baseline, revision, manifest, nodeVersion: '' })
  assert.deepEqual(plan.manifest.devDependencies, { typescript: baseline.devDependencies.typescript })
  assert.deepEqual(plan.record.frameworkManaged, {})
  assert.equal(plan.manifest.engines.node, '>=22')
})
test('legacy baseline record is extended in place with accepted provenance', () => {
  const record = { schemaVersion: 1, repository: 'nuxt-layers-test/application-test-template', revision: 'b'.repeat(40), path: 'toolchain.json', profile: 'nuxt-layer-development' }
  const plan = planSync({ baseline, revision, manifest: layer, record, nodeVersion: '', legacy: true })
  assert.equal(plan.record.revision, revision)
  assert.equal(plan.record.source, undefined)
  assert.equal(plan.record.node, baseline.node)
})
test('invalid baseline or conflicting framework ownership is rejected', () => {
  assert.throws(() => planSync({ baseline: { ...baseline, node: '27.0.0-rc.1' }, revision, manifest: layer, nodeVersion: '' }))
  assert.throws(() => planSync({ baseline, revision, manifest: { ...layer, dependencies: { nuxt: '4.7.1' } }, nodeVersion: '' }))
})

test('a snapshot without an explicit profile is repaired', () => {
  const plan = planSync({ baseline, revision, manifest: layer, nodeVersion: '' })
  const { profile, ...incomplete } = plan.record
  const next = planSync({ baseline, revision, manifest: plan.manifest, record: incomplete, nodeVersion: plan.nodeVersion })
  assert.equal(next.recordChanged, true)
  assert.equal(next.record.profile, profile)
})
