# IDEL Structure 1.0

IDEL Structure is the native, typed authoring language for IDEL World and
OpenExecution profiles. This directory is the release-candidate language
contract corresponding to IDEL World Developer Specification 0.2.

## Source and compiled forms

- `.idel` is UTF-8 human-authored source.
- `.idelc` is the resolved canonical object encoded as deterministic CBOR.
- `.idelb` is an immutable distribution containing source, canonical objects,
  and declared artifacts.

Only `.idelc` defines semantic equality. Comments, whitespace, source field
order, and aliases do not change the canonical digest.

## Required processing pipeline

1. Parse the `@idel` header and source into a lossless syntax tree.
2. Resolve registered commands, schemas, local modules, and locked packages.
3. Type-check assignments, constructors, references, enums, and nested commands.
4. Apply defaults and authorized overlays in defined precedence order.
5. Resolve stable references without retrieving secret values.
6. Normalize typed values.
7. Encode the resolved object as deterministic CBOR.
8. Bind locks, signatures, grants, policy decisions, and evidence to its SHA-256
   digest.

## Native-authority rule

YAML, `.env`, Java properties, TOML, INI, ambient process variables, implicit
interpolation, shell expansion, and executable expressions are not IDEL
Structure. Explicit migration or bootstrap adapters must be typed, auditable,
policy-enabled, and may not silently become the source of authority.

Boundary protocols may continue to exchange JSON, CBOR, OCI, SPDX, CycloneDX,
OSV, and other registered formats.

## Native naming

- commands and enums are lowercase dotted identifiers;
- fields and nested field paths use lowercase `snake_case`;
- constructors and native identifiers are lowercase;
- labels and external values are quoted strings and preserve the case required
  by the external ecosystem; and
- native filenames use lowercase names such as `package.idel`.

For example, `define.package.manifest`, `required_approvals`,
`trust.l1.portable`, and `bytes("512mib")` are native identifiers. A Git commit,
Maven coordinate, URL, package scope, or other external identity inside a
string is not case-normalized.

## Universal resource model

IDEL Structure governs package managers, source repositories, container
registries, databases, services, local artifacts, secrets, and evidence through
one typed identity/integrity/authority model. Adapters preserve each ecosystem's
native resolution rules. npm and Maven, for example, share governance and lock
contracts without pretending their dependency semantics are identical.

The release-candidate grammar is in [`grammar.ebnf`](grammar.ebnf). Package and
lock profiles are exercised by the immutable conformance vectors under
`conformance/`.
