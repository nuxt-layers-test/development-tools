# Development Tools

Shared development-only verification tooling for Nuxt Layers, owned by nuxt-layers-test. No Nuxt, Vue, Nitro or external package dependencies.

> AI-driven development follows the [governing development protocol](https://github.com/nuxt-layers/architecture/blob/master/CONTRIBUTING.md).

See [CONTRACT.md](CONTRACT.md) for the supported CLI, manifest, exit codes and limitations.

## Development

```powershell
fnm use 26.14.0
pnpm install --frozen-lockfile
pnpm check
```

The package owns its verifier regression tests and packed-consumer smoke test. Consumers own their actual conformance and operational tests. Tests use temporary Git repositories and no actual application data.

## Consumption

Following acceptance, add this package as a devDependency and call its binary from package scripts. Keep existing checks until their replacement is verified against the same consumer baseline. Use architecture check for strict acceptance and architecture report for explicit debt reporting. Do not treat a report as conformance or copy a demonstration selection into production evidence. A pure standalone library can use architecture layout and relevant independent consumer checks without inventing a composition operation.

The initial implementation consolidates architecture summary candidate artefact-template PR #4 and the accepted application-test-template toolchain synchronisation, retaining the canonical toolchain source and local snapshot semantics. The offline verifier covers complete applicable snapshots; verify actual consumer compatibility before replacing local variants. Existing template PRs and other consumers are not automatically migrated by creating this repository.
