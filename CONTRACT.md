# Development Tools contract

Development-only Node.js CLI. No application capability, Nuxt contribution, persistent service, external data store or runtime dependency. Git must be available on PATH. Supports Node 22 and later; the canonical shared development toolchain is selected in this repository under ADR-0013. The named helper exports below are public; all other implementation paths are private.

## Install

After owner acceptance, install as a development dependency:

Replace the placeholder with the exact accepted commit SHA:

`pnpm add -D github:nuxt-layers-test/development-tools#<accepted-commit-sha>`

Commit the generated lockfile. During candidate verification only, use the exact proposed commit. Verify the packaged CLI with the selected Node and pnpm; no build or lifecycle installation script is required.

## Commands

| Command (prefix development-tools) | Behaviour |
|---|---|
| architecture layout | Inspect tracked paths in a participating software repository for prohibited root src/ trees, including headless packages; nonzero for review required. Does not prove directory placement completeness. |
| architecture check [manifest] [--json] | Layout then strict composition; default scripts/architecture-composition.json; table by default, single JSON result with --json. |
| architecture report [manifest] [--json] | Layout then reporting-only composition; layout and malformed input still fail. |
| architecture composition manifest [--report] [--table] | Detailed JSON by default; table optionally; strict nonzero for incomplete or over-ceiling selection. |
| architecture inventory marker | Literal discovery in tracked source paths, not proof of ownership. |
| architecture upgrade baseline candidate | Commit comparison: dependency-value-only changes with changed lockfile, no other files. |
| toolchain sync [--check or --apply] [--installed] [--root PATH] [--profile PROFILE] | Fetch canonical accepted master revision and baseline; read-only check by default; explicit apply updates applicable declarations and snapshot only. |
| toolchain verify [--root PATH] [--catalogue] | Offline check of applicable recorded versions, current Node/pnpm and installed dependency resolution; not online canonical freshness. |

Composition manifest is a tracked JSON file with groups containing name, complete (boolean) and entries (nonempty array of objects with path, optional one-based inclusive range or unique literal match). Count nonblank physical lines; count shared declarations in each applicable group. Reject missing, overlapping, invalid or untracked selections. An example:

```json
{"groups":[{"name":"sample","complete":false,"entries":[{"path":"host.ts"}]}]}
```

The ceiling is 50 for applicable compositions under ADR-0012. A complete selection is an owner-reviewed assertion, not discovered automatically; record attribution and justified exclusions in the owning acceptance evidence. No artificial composition for a stateless library. Table counts below, at, above and incomplete separately. JSON retains per-file evidence. The CLI reports 0 for successful applicable checks (or a valid reporting-only composition), 1 for failed checks or invalid input. Reports are not acceptance.

Upgrade checks compare committed trees only; run on an isolated consumer dependency update with lockfile regeneration. No proof of resolved provider identity, public compatibility, security, migration or runtime behaviour. Perform independent acceptance separately.

Toolchain sync obtains toolchain-catalogue.json from accepted Development Tools master at an immutable Git revision (40 or 64 hexadecimal characters). The packaged catalogue is also available offline; `toolchain verify --catalogue` checks applicable local installed versions against that packaged version selection, not latest master. Existing consumer snapshots migrate provenance when sync is explicitly applied. The source repository itself is maintained directly and may not synchronise from itself. Conflicting or repeated options are rejected before network access. The --installed option requires the baseline pnpm lifecycle environment. Supported profiles: nuxt-host, nuxt-layer-development, typescript. Apply only with explicit authorisation; never installs, regenerates lockfiles, commits, pushes or merges. Local verification supports existing complete applicable toolchain.json or toolchain-baseline.json records; incomplete records fail. Corepack CLI version is verified separately. Network failure or invalid baseline fails closed.

| Additional command | Behaviour |
|---|---|
| toolchain catalogue [--check] | Print the packaged catalogue; --check validates its own repository bootstrap declarations and active Node. |
| package check [--inventory npm-pack.json] | Check explicit local public entries and CONTRACT.md; optional actual npm pack --dry-run --json --ignore-scripts inventory verifies those entries and licence are distributed. Wildcards fail explicitly, not silently ignored. |
| dependencies check graph.json | Check supplied declared direct package/extension graph for missing internal nodes and cycles. |

## Public test helpers

Import only the documented subpaths from @nuxt-layers-test/development-tools:

- `/browser`: withBrowser(engine, options, action), withContext(browser, options, action), assertNoPageOverflow(page, tolerance=1), assertNoElementOverflow(locator, tolerance=1), activateByKeyboard(page, locator, key='Enter'), assertColourMode(page, mode), assertAccessible(page, {script, impacts}). Caller owns browser engine, pages, approved axe script, expectations and real providers. Accessibility checks selected WCAG tags and serious/critical by default; they do not establish WCAG conformance.
- `/http`: requestExpected(url, {status, timeout=15000, noStore=false, sentinels, ...fetchOptions}), assertDenied(url, options), assertNoStore(headers), assertNoDisclosure(body, sentinels). HTTP requests use a bounded timeout, no redirect following, explicit status and optional response marker checks; denial requires a caller-selected 401/403/404 and no-store by default. Caller supplies trusted target, credentials, isolation scenarios and expected results; no credential logging or universal security proof.
- `/packages`: packageTargets(manifest), verifyPackage(root, npmPackInventory?). Checks explicit exports, types, main/module and bin targets inside the package; does not execute consumer code or prove API compatibility.
- `/dependencies`: dependencyGraph({packages, scopes?, external?}). Supply real package manifests with optional explicit extensionEdges arrays, internal scopes (default @nuxt-layers/) and explicitly reviewed external names. Includes runtime, optional and peer declarations and explicit extension edges, excludes dev dependencies. Missing nodes and cycles fail; no claim of completeness, undeclared-import detection or lockfile graph verification.
- `/toolchain-catalogue.json`: shared selected development versions. No application-specific version ranges or global lockfile.

## Shared repository resources

The [resource index](https://github.com/nuxt-layers-test/development-tools/tree/master/docs) identifies reusable Git repository configuration and templates. These source resources are not package exports. Provision from the latest accepted revision without pinning it; architecture-owned schemas and licence resources remain at their authoritative source.

## Boundaries

Consumer repositories retain their own reviewed manifests, policy decisions, provider and operational acceptance tests. This package cannot certify encapsulation, dependency acyclicity, full source attribution, operational completeness or production readiness by itself. No credentials or runtime data are needed. No GUI or capability manifest is applicable to this engineering tool.
