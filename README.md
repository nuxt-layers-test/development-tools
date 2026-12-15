# Development Tools

Shared development-only verification tooling for Nuxt Layers, owned by nuxt-layers-test. No Nuxt, Vue, Nitro or external package dependencies.

> AI-driven development follows the [governing development protocol](https://github.com/nuxt-layers/architecture/blob/master/CONTRIBUTING.md).

See [CONTRACT.md](CONTRACT.md) for the supported CLI, manifest, exit codes and limitations, [shared repository resources](https://github.com/nuxt-layers-test/development-tools/tree/master/docs) for artefact preparation, and [CHANGELOG.md](CHANGELOG.md) for package changes.

## Development

```powershell
fnm use
pnpm install --frozen-lockfile
pnpm check
```

The package owns its verifier regression tests and packed-consumer smoke test. Consumers own their actual conformance and operational tests. Tests use temporary Git repositories and no actual application data.

## Consumption

Following acceptance, add this package as a devDependency and call its binary from package scripts. Keep existing checks until their replacement is verified against the same consumer baseline. Use architecture check for strict acceptance and architecture report for explicit debt reporting. Do not treat a report as conformance or copy a demonstration selection into production evidence. A pure standalone library can use architecture layout and relevant independent consumer checks without inventing a composition operation.

The canonical shared catalogue is `toolchain-catalogue.json`. The reference application template validates actual framework compatibility; all consumers retain their own generated lockfiles and applicable snapshots. Common browser, HTTP/security, public package and declared dependency graph helpers are documented in the contract. They do not add a browser or framework dependency to headless consumers.
