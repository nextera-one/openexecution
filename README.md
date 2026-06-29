# OpenExecution Adapter Store

Public adapter catalog for OpenExecution IDEL.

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
