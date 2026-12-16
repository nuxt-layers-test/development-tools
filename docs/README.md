# Shared repository resources

These resources prepare Nuxt Layers artefact repositories. The [governing architecture](https://github.com/nuxt-layers/architecture) owns standards, decisions, contribution procedures and declaration schemas. Development Tools owns the [version catalogue](../toolchain-catalogue.json) and synchronisation under [ADR-0013](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0013-development-toolchain-baseline.md). Artefact owners own their public contracts, declarations and acceptance evidence.

## Provisioning

Select an accepted immutable revision, copy applicable files locally and record the source revision and justified exceptions in a focused consumer PR. Review existing files before replacement; preserve local requirements and security controls. Never automatically overwrite local changes. Where a shared file is also operational in Development Tools, its root file is the common source, not a separate template.

| Source | Consumer destination | Applicability |
|---|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | CONTRIBUTING.md | Participating repositories |
| [AGENTS.template.md](AGENTS.template.md) | AGENTS.md | Common instructions with necessary owner-specific additions |
| [.gitignore](../.gitignore) | .gitignore | Common exclusions; add only genuinely disposable outputs |
| [.node-version](../.node-version) | .node-version | Node-based development; also maintained by toolchain sync |
| [.npmrc](../.npmrc) | .npmrc | Applicable Node package repositories; preserve approved supply-chain controls |
| [.editorconfig](../.editorconfig) | .editorconfig | Text source baseline; preserve format-sensitive exceptions |
| [.gitattributes](../.gitattributes) | .gitattributes | Git text normalisation; review existing binary and line-ending requirements |
| [Architecture licence](https://github.com/nuxt-layers/architecture/blob/master/LICENSE) | LICENSE | Only where that licence and copyright notice apply |
| [Quality workflow template](workflows/quality.yml) | .github/workflows/quality.yml | Only when the check script covers every applicable check |
| [Canonical architecture schemas](https://github.com/nuxt-layers/architecture/tree/master/schemas) | No automatic copy | Validate against the selected accepted architecture revision |

## Toolchain and declarations

Generate the applicable consumer toolchain.json (or supported existing legacy record), manifest values and Node pin using the [public toolchain sync command](../CONTRACT.md#commands). The root toolchain.json is Development Tools' actual local declaration, not a consumer template. Do not copy it or the whole catalogue into a consumer. Keep lockfiles genuinely generated and local; the reference application verifies framework compatibility. The .npmrc baseline does not replace approved pnpm workspace settings, dependency build allowlists, supply-chain controls or framework resolution constraints.

### Before a package manifest exists

Toolchain sync updates manifest-backed declarations. A repository preparing its public contract before implementation may have no package.json. Record toolchain.json from the catalogue at a selected immutable revision for the intended profile, with only the profile's core development dependencies, and record the source revision. Do not add package.json, lockfiles or tools only to run sync. Run sync with explicit authorisation when the package manifest is first created; the sync result then supersedes the hand-recorded file.

Use the [architecture schema guidance](https://github.com/nuxt-layers/architecture/blob/master/schemas/README.md) for declaration applicability and validation. Record the selected architecture revision; do not maintain a second schema registry or invent unsupported schemas. The target owns its CONTRACT.md, README.md, CHANGELOG.md, RESOURCES.md and applicable capability/infrastructure declarations. Do not represent target functionality as implemented or released.

## Safety and verification

Never exclude required tracked distributables, lockfiles, migrations, resource directories or public contracts. Never commit secrets. The root licence applies to Development Tools, not automatically to production artefacts; preserve lawful copyright notices.

The workflow under docs/workflows is an inactive template. Review required check contexts, applicable quality and security checks, scripts and provider verification before adoption. Preserve additional required checks. No template establishes independent or integrated acceptance.
