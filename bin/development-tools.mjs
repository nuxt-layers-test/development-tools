#!/usr/bin/env node
import { main as architecture } from '../server/architecture.mjs'
import { synchronise, verifyLocal, catalogueCommand } from '../server/toolchain.mjs'
import { packageCommand } from '../server/packages.mjs'
import { dependencyCommand } from '../server/dependencies.mjs'

const help = [
  'development-tools architecture check|report [manifest] [--json]',
  'development-tools architecture layout',
  'development-tools architecture composition <manifest> [--report] [--table]',
  'development-tools architecture inventory <literal-marker>',
  'development-tools architecture upgrade <baseline> <candidate>',
  'development-tools toolchain sync [--check|--apply] [--installed] [--root PATH] [--profile PROFILE]',
  'development-tools toolchain verify [--root PATH] [--catalogue]',
  'development-tools toolchain catalogue [--check]',
  'development-tools package check [--inventory npm-pack.json]',
  'development-tools dependencies check graph.json',
].join('\n')
async function run([area, command, ...args]) {
  if (area === '--help' || area === 'help' || area === undefined) { console.log(help); return 0 }
  if (area === 'architecture') {
    if (command === 'check' || command === 'report') {
      const json = args.includes('--json')
      const paths = args.filter(arg => arg !== '--json')
      if (paths.length > 1 || args.filter(arg => arg === '--json').length > 1 || paths.some(arg => arg.startsWith('-'))) throw Error('Invalid architecture arguments')
      const code = architecture(['layout'], process.cwd(), { silentOnSuccess: true })
      if (code) return code
      return architecture(['composition', paths[0] ?? 'scripts/architecture-composition.json', ...(command === 'report' ? ['--report'] : []), ...(json ? [] : ['--table'])])
    }
    return architecture([command, ...args])
  }
  if (area === 'toolchain' && command === 'sync') return synchronise(args)
  if (area === 'toolchain' && command === 'verify') return verifyLocal(args)
  if (area === 'toolchain' && command === 'catalogue') return catalogueCommand(args)
  if (area === 'package' && command === 'check') return packageCommand(args)
  if (area === 'dependencies' && command === 'check') return dependencyCommand(args)
  throw Error('Unknown command\n' + help)
}
try { process.exitCode = await run(process.argv.slice(2)) }
catch (error) { console.error('Development tools: ' + error.message); process.exitCode = 1 }
