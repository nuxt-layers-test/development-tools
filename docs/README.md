# Shared repository baselines

These reusable files support preparation of Nuxt Layers artefact repositories. They are development resources, not architectural authority or evidence that an artefact has been implemented or accepted.

The [architecture repository](https://github.com/nuxt-layers/architecture) owns the governing standards, decisions, contribution protocol and declaration schemas. Development Tools owns the [canonical toolchain catalogue](../toolchain-catalogue.json) under ADR-0013. Artefact owners retain responsibility for their actual public contracts, declarations, local configuration and acceptance evidence.

## Provisioning

Select an accepted immutable revision of this repository and copy the applicable files to the owning repository in a focused pull request. Record the source revision and applicable exceptions in that PR. Do not use symlinks, live remote configuration or automatic overwrites of local changes. Review differences against the existing files and preserve required repository-specific behaviour. Changes to the shared source are adopted through reviewed consumer PRs, not automatically propagated. Use the existing documented toolchain synchronisation command for version updates; it does not install packages or generate lockfiles.

| Source in this directory | Destination | Applicability |
|---|---|---|
| CONTRIBUTING.md | CONTRIBUTING.md | Participating artefact repositories; canonical protocol link, not a duplicate protocol |
| AGENTS.md | AGENTS.md | Common instructions; append only necessary owner-specific guidance |
| .gitignore | .gitignore | Common baseline; add owner-specific disposable outputs only |
| .node-version | .node-version | Node-based development; verify against the accepted catalogue |
| .npmrc | .npmrc | Applicable Node package repositories; retain approved package-manager security settings |
| .editorconfig | .editorconfig | Text source baseline; preserve format-sensitive or approved exceptions |
| .gitattributes | .gitattributes | Text normalisation baseline; review existing binary and line-ending requirements |
| LICENSE | LICENSE | Only where the approved Nuxt Layers MIT licence and copyright notice apply |
| toolchain.json | toolchain.json | Minimal TypeScript profile example; use the supported sync command to select the actual profile and applicable dependencies |
| workflows/quality.yml | .github/workflows/quality.yml | Only for Node/pnpm repositories whose check script covers every applicable quality check |
| schemas/ | No automatic copy | Reference snapshots for schema validation; architecture remains authoritative |

Do not copy a toolchain profile into a repository that does not match it. See the [Development Tools contract](../CONTRACT.md) for the supported toolchain sync and verification commands. Keep local declarations, package manifests and genuine generated lockfiles consistent; do not force development versions into supported runtime ranges. The .npmrc baseline does not replace applicable pnpm workspace configuration, dependency build allowlists, supply-chain controls or approved framework-managed overrides.

Never ignore a required tracked distributable, lockfile, migration, resource directory or public contract. Do not include secrets in templates or local tracked files. Review any existing licence and copyright notices before adopting the licence template; test-organisation repositories may have a different copyright notice.

The workflow template is not an active workflow in this directory. Review the target's protected-branch check contexts, required scripts and all applicable checks before adoption. Preserve any additional security, package, integration and real-provider checks. No workflow template establishes independent or integrated acceptance.

The target repository owns its specific CONTRACT.md, README.md, CHANGELOG.md, RESOURCES.md and capability/infrastructure declarations as applicable. Do not represent an approved target interface as an implemented or released interface. Use the governing document hierarchy for disputes.

## Source records

- Governing architecture reference: [e5701d5d543cc8c5f43916796ef3c94936ed9579](https://github.com/nuxt-layers/architecture/tree/e5701d5d543cc8c5f43916796ef3c94936ed9579).
- Toolchain catalogue reference used for the initial templates: [f3ed5a75f0a65b1fb752e3a69c5e8e8c665a9d3f9f65f749da26242753a8632a](https://github.com/nuxt-layers-test/development-tools/blob/f3ed5a75f0a65b1fb752e3a69c5e8e8c665a9d3f9f65f749da26242753a8632a/toolchain-catalogue.json).
- The schema snapshots and production licence are copied from the architecture reference above. Review source changes before refreshing them.
