# OpenExecution

OpenExecution is the vendor-neutral standards and conformance home for
intent-driven software execution. Product implementations such as IDEL World,
IDEL Key, NexRun, and dobase consume these contracts; they do not redefine them.

This repository contains:

- versioned protocol specifications and compatibility rules;
- IDEL Structure schemas and canonical examples;
- generated JSON Schemas for API and migration boundaries;
- normative registries such as media types;
- black-box conformance vectors; and
- the public adapter catalog.

The initial machine-readable release candidate covers IDEL Structure, Package,
Lock, Registry discovery/metadata/events, Evidence, and Container configuration
contracts. Native IDEL configuration is authored as `.idel`; JSON, CBOR, OCI,
SPDX, CycloneDX, and OSV remain supported at protocol and artifact boundaries.

## Standards boundary

OpenExecution defines portable meaning. Product repositories own hosting,
branding, billing, operational policy, and implementation-specific extensions.
Experimental product fields must use an explicit extension namespace and cannot
silently become normative.

See [`specs/README.md`](specs/README.md) for the standards index and
[`conformance/README.md`](conformance/README.md) for vector conventions.

## Adapter Store

The IDEL runtime reads `adapters/metadata.json` as the adapter store index. Each
adapter has a stable id, package name, short summary, description, platform list,
command coverage, and capability requirements.

Raw metadata URL:

```text
https://raw.githubusercontent.com/nextera-one/openexecution/main/adapters/metadata.json
```

## Current Adapters

| Adapter | Description |
| --- | --- |
| `linux-nftables` | Linux nftables backend for firewall and network IDEL commands. |
| `linux-iptables` | Linux iptables/ip6tables backend for firewall IDEL commands. |
| `windows-firewall` | Windows Defender Firewall backend through PowerShell networking cmdlets. |
| `macos-pf` | macOS pfctl backend for firewall IDEL commands. |
| `unix-pf` | BSD/Unix pfctl backend for firewall IDEL commands. |
| `android-shell` | Android rooted-shell backend for iptables/nft network operations. |

## Change policy

Published identifiers, media types, and conformance vector IDs are never
recycled. Backward-compatible fields may be added within a major version, but
the meaning of an existing field cannot change. Breaking changes require a new
major version and migration guidance.
