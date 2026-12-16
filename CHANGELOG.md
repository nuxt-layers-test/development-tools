# Changelog

## Unreleased

- Shared `CONTRIBUTING.md` and `AGENTS.md` templates refer to external documents through `RESOURCES.md` entries (ADR-0010); add a `CLAUDE.md` template that imports `AGENTS.md`; classify shared resources by scope and define local additions, provenance and updating.
- Document recording toolchain.json before a package manifest exists, for repositories preparing a public contract ahead of implementation.
- Consolidate common repository resources and remove redundant schema, licence and toolchain templates.
- Align Node-only source placement with ADR-0009 while preserving public package import subpaths.
- Correct structural layout checks, JSON CLI output, composition selection overlap handling and toolchain argument validation.
- Require complete toolchain profile records during synchronisation and validate packed package identity more precisely.
