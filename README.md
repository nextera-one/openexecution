# OpenExecution Adapter Store

## Current maintenance scope

This catalog is an IDEL runtime feature. Maintain the machine-readable adapter metadata and documented scaffolds consumed by the runtime.

It is no longer developed or promoted as a separate platform. New adapter implementations need a concrete integration workflow; metadata and scaffolds must not be presented as working production connectors.

Public adapter catalog for OpenExecution IDEL.

Website: **https://idel.openat.nextera.one/adapters/**. The current six
adapter folders contain documented scaffolds, not downloadable executable
implementations. Declared package names, entry files, versions, and command
coverage describe the intended adapters.

The IDEL runtime reads `adapters/metadata.json` as the adapter store index. Each
adapter has a stable id, package name, short summary, description, platform list,
command coverage, and capability requirements.

Raw metadata URL:

```text
https://raw.githubusercontent.com/nextera-one/openexecution/main/adapters/metadata.json
```

Hosted metadata endpoint (same JSON bytes):

```text
https://idel.openat.nextera.one/adapters/metadata.json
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

## Website development

```sh
npm run site:test
npm run site:build
```

No dependency installation is needed (Node.js 22+ and Git). Output is
`build/website`, mounted under `/adapters/` by the runtime website. See
[build and provenance instructions](website/README.md). No adapter commands
are executed by the website build or tests.

## License

MIT. See [LICENSE](LICENSE).
