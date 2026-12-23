# Changelog

## Unreleased

- Add a shared `SECURITY.md` for private vulnerability reporting.
- Give the `CLAUDE.md` template a level-one heading, so that repositories whose documentation check requires one accept it.
- Provision shared resources from the latest accepted revision; the resources template and provisioning guide no longer pin revisions.
- Document commands to provision shared files at a recorded revision and check local copies for drift.
- Add a `RESOURCES.md` starting template with the governing and shared-resource entries that shared files rely on.
- Shared `CONTRIBUTING.md` and `AGENTS.md` templates refer to external documents through `RESOURCES.md` entries (ADR-0010); add a `CLAUDE.md` template that imports `AGENTS.md`; classify shared resources by scope and define local additions, provenance and updating.
- Catalogue expects Playwright 1.66.0, the latest stable release.
- Catalogue expects Vite 8.4.4, the version Nuxt 4.7.1 now resolves (`@nuxt/vite-builder` requires `^8.4.0`).
- Document recording toolchain.json before a package manifest exists, for repositories preparing a public contract ahead of implementation.
- Consolidate common repository resources and remove redundant schema, licence and toolchain templates.
- Align Node-only source placement with ADR-0009 while preserving public package import subpaths.
- Correct structural layout checks, JSON CLI output, composition selection overlap handling and toolchain argument validation.
- Require complete toolchain profile records during synchronisation and validate packed package identity more precisely.
