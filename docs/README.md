# Shared repository resources

These resources prepare Nuxt Layers artefact repositories. The [governing architecture](https://github.com/nuxt-layers/architecture) owns standards, decisions, contribution procedures and declaration schemas. Development Tools owns the [version catalogue](../toolchain-catalogue.json) and synchronisation under [ADR-0013](https://github.com/nuxt-layers/architecture/blob/master/docs/decisions/ADR-0013-development-toolchain-baseline.md). Artefact owners own their public contracts, declarations and acceptance evidence.

## Provisioning

Copy applicable files from the latest accepted revision and record justified exceptions in a focused consumer PR. Review existing files before replacement; preserve local requirements and security controls. Never automatically overwrite local changes. Where a shared file is also operational in Development Tools, its root file is the common source, not a separate template.

| Source | Consumer destination | Scope | Applicability |
|---|---|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | CONTRIBUTING.md | Universal | Participating repositories |
| [SECURITY.md](SECURITY.md) | SECURITY.md | Universal | Repositories with GitHub private vulnerability reporting enabled |
| [AGENTS.template.md](AGENTS.template.md) | AGENTS.md | Universal | Common instructions with necessary owner-specific additions |
| [CLAUDE.template.md](CLAUDE.template.md) | CLAUDE.md | Universal | Repositories worked on with Claude Code, which reads only `CLAUDE.md`; it holds a heading and imports `AGENTS.md`, nothing else |
| [RESOURCES.template.md](RESOURCES.template.md) | RESOURCES.md | Universal | Starting point only: add the owner's entries. It is not kept equal to the source |
| [.gitignore](../.gitignore) | .gitignore | Universal | Common exclusions; add only genuinely disposable outputs |
| [.editorconfig](../.editorconfig) | .editorconfig | Universal | Text source baseline; preserve format-sensitive exceptions |
| [.gitattributes](../.gitattributes) | .gitattributes | Universal | Git text normalisation; review existing binary and line-ending requirements |
| [.node-version](../.node-version) | .node-version | Node-based artefacts | Node-based development; maintained by toolchain sync |
| [.npmrc](../.npmrc) | .npmrc | Node-based artefacts | Applicable Node package repositories; preserve approved supply-chain controls |
| [Quality workflow template](workflows/quality.yml) | .github/workflows/quality.yml | Node-based artefacts | Only when the check script covers every applicable check |
| [Architecture licence](https://github.com/nuxt-layers/architecture/blob/master/LICENSE) | LICENSE | Repository-specific | Only where that licence and copyright notice apply |
| [Canonical architecture schemas](https://github.com/nuxt-layers/architecture/tree/master/schemas) | No automatic copy | Repository-specific | Validate against the latest accepted architecture revision |

**Scopes.** *Universal* files apply to every participating repository unchanged. *Node-based artefact* files apply to repositories with a Node.js toolchain. *Repository-specific* resources are selected per repository and never copied blindly.

**Local additions.** Keep the shared text first and unchanged. Add genuine local requirements only after it, under a clearly headed final section: `## Repository-specific requirements` in Markdown, a `# Repository-specific ...` comment block in `.gitignore`. Anything above that heading must equal the latest source.

**Provenance.** Record the source as a *Shared repository resources* row in the consumer's `RESOURCES.md`, linking the default branch without a commit or release. Shared Markdown templates refer to external documents only through `RESOURCES.md` entries (ADR-0010), so consumers need the *Architecture instructions*, *Development protocol* and applicable decision rows there.

**Updating.** To check drift, fetch the latest accepted revision and compare the shared part of each local file with it. Update only the shared part, in one focused consumer PR that also updates the `RESOURCES.md` row. Toolchain files are updated with `toolchain sync`, not by copying.

### Reproducible commands

Run from a consumer checkout, with `DT` set to a Development Tools checkout. Fetch first:

```bash
git -C "$DT" fetch origin master
```

Provision a file that the consumer does not yet have:

```bash
git -C "$DT" show "origin/master:docs/CONTRIBUTING.md" > CONTRIBUTING.md
```

Check a local file for drift against the latest source. For a file with local additions, only lines after the shared part should appear:

```bash
git -C "$DT" show "origin/master:docs/AGENTS.template.md" | diff - AGENTS.md
```

Use the *Source* column above for the path, for example `origin/master:.gitignore`. Review any existing destination before writing over it.

## Toolchain and declarations

Generate the applicable consumer toolchain.json (or supported existing legacy record), manifest values and Node pin using the [public toolchain sync command](../CONTRACT.md#commands). The root toolchain.json is Development Tools' actual local declaration, not a consumer template. Do not copy it or the whole catalogue into a consumer. Keep lockfiles genuinely generated and local; the reference application verifies framework compatibility. The .npmrc baseline does not replace approved pnpm workspace settings, dependency build allowlists, supply-chain controls or framework resolution constraints.

### Before a package manifest exists

Toolchain sync updates manifest-backed declarations. A repository preparing its public contract before implementation may have no package.json. Record toolchain.json from the latest accepted catalogue for the intended profile, with only the profile's core development dependencies, and name the catalogue without a revision. Do not add package.json, lockfiles or tools only to run sync. Run sync with explicit authorisation when the package manifest is first created; the sync result then supersedes the hand-recorded file.

Use the [architecture schema guidance](https://github.com/nuxt-layers/architecture/blob/master/schemas/README.md) for declaration applicability and validation. Do not record an architecture revision or maintain a second schema registry or invent unsupported schemas. The target owns its CONTRACT.md, README.md, CHANGELOG.md, RESOURCES.md and applicable capability/infrastructure declarations. Do not represent target functionality as implemented or released.

## Safety and verification

Never exclude required tracked distributables, lockfiles, migrations, resource directories or public contracts. Never commit secrets. The root licence applies to Development Tools, not automatically to production artefacts; preserve lawful copyright notices.

The workflow under docs/workflows is an inactive template. Review required check contexts, applicable quality and security checks, scripts and provider verification before adoption. Preserve additional required checks. No template establishes independent or integrated acceptance.
