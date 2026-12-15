// Dependency-free, read-only structural evidence; not a full architecture audit.
import { execFileSync } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { resolve, relative, isAbsolute, sep } from 'node:path'
import { isDeepStrictEqual } from 'node:util'

function git(root, ...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
}
function tracked(root) { return new Set(git(root, 'ls-files', '-z').split('\0').filter(Boolean)) }
function inside(root, path, files) {
  if (typeof path !== 'string' || !files.has(path)) throw Error('Not a tracked file: ' + path)
  const absolute = realpathSync(resolve(root, path)), rel = relative(root, absolute)
  if (!rel || (rel === '..' || rel.startsWith('..' + sep)) || isAbsolute(rel)) throw Error('Path escapes repository: ' + path)
  return absolute
}
export function layout(paths) {
  const nuxt = paths.some(p => /^nuxt\.config\.(ts|js|mjs|mts|cjs|cts)$/.test(p))
  const src = paths.filter(p => p.startsWith('src/'))
  return { nuxt, parallelSourceFiles: src, status: src.length ? 'review-required' : 'pass-structural-only' }
}
export function measure(entries, read) {
  if (!Array.isArray(entries) || !entries.length) throw Error('Empty composition selection')
  const used = new Map()
  const counts = new Map()
  for (const entry of entries) {
    const { path, range, match } = entry
    if (range !== undefined && match !== undefined) throw Error('Select range or match, not both')
    const lines = read(path).split(/\r?\n/)
    let numbers
    if (range !== undefined) {
      if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isSafeInteger) || range[0] < 1 || range[1] < range[0] || range[1] > lines.length) throw Error('Invalid line range: ' + path)
      numbers = Array.from({length: range[1] - range[0] + 1}, (_, i) => range[0] + i)
    } else if (match !== undefined) {
      if (typeof match !== 'string' || !match.trim()) throw Error('Invalid match: ' + path)
      numbers = lines.flatMap((line, i) => line.includes(match) ? [i + 1] : [])
      if (numbers.length !== 1) throw Error('Expected exactly one matching line: ' + path)
    } else numbers = lines.map((_, i) => i + 1)
    const previous = used.get(path) ?? new Set()
    for (const n of numbers) {
      if (previous.has(n)) throw Error('Overlapping selections: ' + path + ':' + n)
      previous.add(n)
      if (lines[n - 1].trim()) counts.set(path, (counts.get(path) ?? 0) + 1)
    }
    used.set(path, previous)
  }
  const files = [...used.keys()].map(path => ({path, lines: counts.get(path) ?? 0}))
  const total = files.reduce((sum, file) => sum + file.lines, 0)
  if (!total) throw Error('No nonblank composition lines selected')
  return {total, files}
}
const compositionCeiling = 50
export function classifyComposition(total, complete) {
  if (total > compositionCeiling) return 'over-ceiling-selected-lines'
  return complete === true ? 'within-ceiling-declared-selection' : 'incomplete-selection'
}
function formatTable(headers, rows, rightAligned = []) {
  const strings = [headers, ...rows].map(row => row.map(String))
  const widths = headers.map((_, i) => Math.max(...strings.map(row => row[i].length)))
  const format = row => row.map((cell, i) => rightAligned.includes(i) ? cell.padStart(widths[i]) : cell.padEnd(widths[i])).join(' | ').trimEnd()
  return [format(strings[0]), widths.map(width => '-'.repeat(width)).join('-|-'), ...strings.slice(1).map(format)].join('\n')
}
export function formatCompositionSummary(groups) {
  const above = groups.filter(group => group.total > compositionCeiling).length
  const at = groups.filter(group => group.total === compositionCeiling).length
  const below = groups.length - above - at
  const incomplete = groups.filter(group => !group.complete).length
  const failed = groups.some(group => group.status !== 'within-ceiling-declared-selection')
  return [
    'Application host integration (selected nonblank source lines)',
    formatTable(['ARTEFACT-NAME', 'SCORE-VALUE', 'TARGET-VALUE'], groups.map(group => [group.name, group.total, compositionCeiling]), [1, 2]),
    '',
    formatTable(['Summary', 'Count'], [
      ['Artefacts assessed', groups.length],
      ['Above ceiling', above],
      ['At ceiling', at],
      ['Below ceiling', below],
      ['Incomplete selections', incomplete],
    ], [1]),
    '',
    'Declared composition conformance: ' + (failed ? 'NOT ESTABLISHED' : 'WITHIN CEILING'),
    'Selected counts are not proof of complete attribution or operational conformance.',
  ].join('\n')
}
export function dependencyOnly(before, after) {
  const keys = ['dependencies', 'devDependencies', 'optionalDependencies']
  const strip = obj => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)))
  if (!isDeepStrictEqual(strip(before), strip(after))) return false
  let changed = false
  for (const key of keys) {
    const a = before[key] ?? {}, b = after[key] ?? {}
    if (!isDeepStrictEqual(Object.keys(a).sort(), Object.keys(b).sort())) return false
    if (!isDeepStrictEqual(a, b)) changed = true
  }
  return changed
}
function upgrade(root, baseline, candidate) {
  if (!baseline || !candidate || baseline.startsWith('-') || candidate.startsWith('-')) throw Error('Supply two commit references')
  const a = git(root, 'rev-parse', '--verify', baseline + '^{commit}').trim()
  const b = git(root, 'rev-parse', '--verify', candidate + '^{commit}').trim()
  const files = git(root, 'diff', '--no-renames', '--name-only', '-z', a, b, '--').split('\0').filter(Boolean)
  const unexpected = files.filter(p => p !== 'package.json' && p !== 'pnpm-lock.yaml')
  const manifest = files.includes('package.json') && dependencyOnly(JSON.parse(git(root, 'show', a + ':package.json')), JSON.parse(git(root, 'show', b + ':package.json')))
  // Lockfile-only resolution changes are permitted, but an empty diff is not evidence.
  const passed = files.includes('pnpm-lock.yaml') && !unexpected.length && (!files.includes('package.json') || manifest)
  return {baseline: a, candidate: b, files, unexpected, status: passed ? 'pass-source-diff-only' : 'fail-source-diff', limitations: 'Does not prove resolved provider identity, contract compatibility, migrations or runtime acceptance.'}
}
export function main(args, cwd = process.cwd(), { silentOnSuccess = false } = {}) {
  const [mode, ...rest] = args
  const root = realpathSync(git(cwd, 'rev-parse', '--show-toplevel').trim())
  const files = tracked(root)
  const read = path => readFileSync(inside(root, path, files), 'utf8')
  let result, fail = false, table = false
  if (mode === 'layout' && !rest.length) {
    result = layout([...files]); fail = result.status === 'review-required'
  } else if (mode === 'composition' && rest.length >= 1 && rest.length <= 3 && rest.slice(1).every(flag => ['--report', '--table'].includes(flag)) && new Set(rest.slice(1)).size === rest.length - 1) {
    table = rest.includes('--table')
    const manifest = JSON.parse(read(rest[0]))
    if (!Array.isArray(manifest.groups) || !manifest.groups.length) throw Error('No composition groups')
    const names = new Set()
    result = manifest.groups.map(group => {
      if (typeof group.name !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._/@-]{0,127}$/.test(group.name) || names.has(group.name) || typeof group.complete !== 'boolean') throw Error('Invalid or duplicate composition group')
      names.add(group.name)
      const evidence = measure(group.entries, read), status = classifyComposition(evidence.total, group.complete)
      if (status !== 'within-ceiling-declared-selection') fail = true
      return {name: group.name, complete: group.complete, status, ...evidence}
    })
    // A reporting run is deliberately not a conformance gate.
    if (rest.includes('--report')) fail = false
  } else if (mode === 'upgrade' && rest.length === 2) {
    result = upgrade(root, ...rest); fail = result.status !== 'pass-source-diff-only'
  } else if (mode === 'inventory' && rest.length === 1 && rest[0].trim()) {
    const marker = rest[0]
    result = [...files].filter(p => /^(app|server|shared|scripts|modules|plugins|middleware|pages|components)\//.test(p) || p === 'nuxt.config.ts' || p === 'package.json')
      .filter(p => /\.(?:[cm]?[jt]sx?|vue|css|json)$/.test(p) && !p.endsWith('architecture-composition.json') && !p.endsWith('check-architecture.mjs'))
      .flatMap(path => {
        const lines = read(path).split(/\r?\n/), matches = lines.flatMap((l, i) => l.includes(marker) ? [i + 1] : [])
        return matches.length ? [{path, matches, nonblank: lines.filter(l => l.trim()).length}] : []
      })
    // Literal matches are discovery hints, not coverage or attribution proof.
  } else throw Error('Usage: development-tools architecture layout | composition <tracked JSON> [--report] [--table] | inventory <literal marker> | upgrade <baseline> <candidate>')
  if (!silentOnSuccess || fail) console.log(table ? formatCompositionSummary(result) : JSON.stringify({mode, result}, null, 2))
  return fail ? 1 : 0
}
