# Adapter catalog website

The static output is mounted at `https://idel.openat.nextera.one/adapters/`.
The canonical machine-readable index is `/adapters/metadata.json` and is copied
byte-for-byte from `adapters/metadata.json`. The original GitHub raw endpoint
remains compatible with existing IDEL clients.

```sh
npm run site:test
npm run site:build
```

Requires Node.js 22+ and Git; no dependency installation or network is needed.
Output: `build/website`. This directory is a subroot, not the runtime homepage.
Preview by mounting the output at `/adapters/` in the runtime website build.

The build publishes a catalog, metadata reference, history, MIT license, OPP 0.3
record, and the six source README files. It copies no adapter executables: all
six current adapter READMEs describe scaffolds. Command names and capability
requirements are shown as source declarations and are never executed.

## Composition contract

`manifest.json` identifies `nextera-one/openexecution`, its audited source
commit, the catalog website commit at build time, seven source input hashes,
and a sorted list of output paths plus SHA-256 hashes. The manifest excludes
itself from the file-hash list. `opp.json` is included and hashed.

`website/source.json` pins the original metadata and six README inputs to
commit `e47bf54cd8bad92f6df44536707e93877a6a9859`. An input change requires
reviewing and updating this provenance. The build rejects unsafe paths,
symlink inputs, an output path outside `build/website`, and unexpected metadata.

The runtime composition should pin `catalog_site_commit`, validate all source
and output manifest fields, reject symlinks or undeclared files, and copy only
the explicit artifact allowlist. This keeps a separate Git repository as the
source authority while publishing its site under the runtime hostname.

OPP record license scope is `project`: the user selected MIT for this metadata
and documentation catalog. No umbrella release version/date is inferred from
schema version, catalog update date, or individual adapter declarations.
The shared destination has been publicly verified; deployment status is published.

The runtime owns `/robots.txt`, sitemap assembly, HTTPS, and routing. This build
creates no hosting resources and changes no domain registrations or DNS.

## Appearance controls

All current pages use the shared self-hosted Openat controller: light by default, explicit dark mode, and a local reading preference. The appearance choice stays on this origin; no tracking or external request is added. Core documentation remains readable without JavaScript. Mutable stylesheet/controller links carry content hashes.
