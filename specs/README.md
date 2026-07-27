# OpenExecution standards index

The files in this repository are release-candidate inputs to the public
OpenExecution change process.

| Standard | Current artifact |
| --- | --- |
| IDEL Structure | `specs/idel-structure/README.md` |
| IDEL Package | `schemas/package.schema.idel` |
| IDEL Lock | `schemas/lock.schema.idel` |
| IDEL Repository | `schemas/repository.schema.idel` |
| IDEL Registry API discovery | `schemas/idel-registry-discovery-v1.schema.json` |
| IDEL Registry package version | `schemas/idel-package-version-v1.schema.json` |
| IDEL Registry version listing | `schemas/idel-package-versions-v1.schema.json` |
| IDEL Registry root metadata | `schemas/idel-registry-root-v1.schema.json` |
| IDEL Registry event | `schemas/idel-registry-event-v1.schema.json` |
| IDEL Evidence | `schemas/idel-evidence-v1.schema.json` |
| IDEL Container configuration | `schemas/idel-container-config-v1.schema.json` |

## Canonicalization profile

IDEL source is parsed, resolved, type-checked, and normalized before being
encoded as deterministic CBOR in a canonical `.idelc` object. The `.idelc`
bytes—not source formatting—are the semantic hash and signature input.

JSON endpoints use their explicitly versioned JSON media types. When a JSON
boundary object needs a digest, object keys are sorted by their UTF-8 encoding,
array order is preserved, and non-finite or undefined values are rejected.

Native IDEL implementations MUST NOT treat YAML, `.env`, properties, TOML, INI,
or ambient process variables as configuration authority. Migration tools may
read supported external formats only to produce reviewable `.idel` drafts.

## Coordinate profile

The canonical package coordinate is:

```text
idel://<registry>/@<namespace>/<name>@<semver>#sha256:<digest>
```

Public package names are scoped. Namespace and package segments contain only
lowercase ASCII letters, digits, and hyphens, with 1–64 characters per segment.

## Extension policy

Implementations may add namespaced extension objects. An extension must not
weaken validation, authority, integrity, evidence, or permission requirements
defined by a standard profile.
