# Architecture schema references

These are unmodified reference snapshots of the architecture-owned Draft 2020-12 schemas at [e5701d5d543cc8c5f43916796ef3c94936ed9579](https://github.com/nuxt-layers/architecture/tree/e5701d5d543cc8c5f43916796ef3c94936ed9579/schemas).

- [artefact.schema.json](artefact.schema.json): common artefact descriptor, including supported profiles.
- [infrastructure-requirements.schema.json](infrastructure-requirements.schema.json): provider-neutral requirements for applicable infrastructure-dependent artefacts.

The [canonical schema guidance](https://github.com/nuxt-layers/architecture/blob/master/schemas/README.md) governs applicability, validation and compatibility. Do not treat this directory as an independent schema registry, invent a capability or toolchain schema, migrate descriptor profiles, or require infrastructure declarations for artefacts that have no applicable requirement. Refresh snapshots from an accepted architecture revision and record provenance before using them as the current baseline. Local schema validation is not proof of semantic or functional conformance.
