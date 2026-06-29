# Adapters

This directory contains public OpenExecution adapter metadata and adapter source
folders.

`metadata.json` is the canonical machine-readable index consumed by IDEL.

## Adapter Index

| Id | Package | Platforms | Description |
| --- | --- | --- | --- |
| `linux-nftables` | `@openexecution/adapter-linux-nftables` | linux | Linux nftables backend for firewall and network IDEL commands. |
| `linux-iptables` | `@openexecution/adapter-linux-iptables` | linux | Linux iptables/ip6tables backend for firewall IDEL commands. |
| `windows-firewall` | `@openexecution/adapter-windows-firewall` | windows | Windows Defender Firewall backend through PowerShell networking cmdlets. |
| `macos-pf` | `@openexecution/adapter-macos-pf` | macos | macOS pfctl backend for firewall IDEL commands. |
| `unix-pf` | `@openexecution/adapter-unix-pf` | unix-bsd, openbsd, freebsd, netbsd | BSD/Unix pfctl backend for firewall IDEL commands. |
| `android-shell` | `@openexecution/adapter-android-shell` | android | Android rooted-shell backend for iptables/nft network operations. |
