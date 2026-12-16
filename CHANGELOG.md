# Changelog

## Unreleased

- Catalogue expects Vite 8.4.4, the version Nuxt 4.7.1 now resolves (`@nuxt/vite-builder` requires `^8.4.0`).

- Consolidate common repository resources and remove redundant schema, licence and toolchain templates.
- Align Node-only source placement with ADR-0009 while preserving public package import subpaths.
- Correct structural layout checks, JSON CLI output, composition selection overlap handling and toolchain argument validation.
- Require complete toolchain profile records during synchronisation and validate packed package identity more precisely.
