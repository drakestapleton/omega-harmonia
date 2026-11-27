# Pure Seeded OM-2 Harmonia Math & Governance Receipt

## 1. Compiler Pins & Target Artifacts

| Component | Platform / Target | Exact Path | Size (bytes) | SHA-256 |
|---|---|---|---|---|
| MacBook compiler (`omc-macos`) | macOS Apple Silicon (`target a64macos` + `om2`) | `~/.local/bin/omc` (`~/workspace/omega-mv-macos/seed/out/omc-macos`) | — | `68a590c37dfb1ec37a183f0032e02db1570db299266f574f65556edfc70feb9c` |
| Spark compiler (`omc`) | DGX Spark Linux AArch64 (`om2`) | `spark:~/canon/omega-mv/seed/out/omc` | — | `28fca13d44054e26f78c33d1753fd5c005d08e9144d95985c90bd75b60885072` |
| Compiled Mach-O binary | macOS `arm64` Mach-O (ad-hoc `codesign -s - -f`) | `bin/harmonia-om-macos` | 166,064 | `412eca9446affb0a24b98d7140eceb7c82349b0b3ee9e32ab86fb9ca27866395` |
| Compiled static ELF binary | Linux `aarch64` static ELF (zero libc, zero section header) | `bin/harmonia-om-linux` | 117,956 | `64e13f6d5554aa78f822572806cd79eb469f6e86453fe729b71790eebabacb29` |
| Pure OM-2 sources | Shared target-agnostic OM-2 core | `om/{sha256,fmath,f64codec,harmonia_ops,harmonia_main}.om` | — | See `docs/evidence/SHA256SUMS.txt` |
| Zero-dep Python bridge | Native OM-2 + `phi_pi_e_math_core.py` fallback | `bridge/harmonia_omega_bridge.py` | — | `ce8fb7300b0ea13130a943aafa2955ad5db489074c618c31b7e818d688f08a7d` |

Re-build command (`scripts/build.sh`):
```sh
bash scripts/build.sh all
```
`scripts/build.sh` prepends `target a64macos\nom2\n` for MacBook and `om2\n` (after pinning `spark:~/canon/omega-mv/seed/out/omc` SHA-256) for DGX Spark from the identical shared pure-OM-2 source body.

## 2. 3-Way Cross-Platform Parity (MacBook Mach-O ↔ Spark Linux ELF ↔ `phi_pi_e_math_core.py`)

Verified by `python3 scripts/verify_parity.py` (full machine-readable receipt saved in `docs/evidence/parity_run.json`, SHA-256 `1cc4d7bf13af427361ff637f94e3b46e5e52851f57ba832d1fde37434807ea8e`):

- **36/36 complex operator cases** (6 sample pairs × 6 operators `Phi`, `Pi(n=4)`, `Eps`, `Lam`, `Del`, `Psi`):
  - **MacBook Mach-O vs Spark Linux ELF:** `0.0` bit difference (`real_bits` and `imag_bits` IEEE-754 patterns and 64-hex FIPS 180-4 SHA-256 execution receipts identical across all 36 cases).
  - **OM-2 vs `phi_pi_e_math_core.py`:** maximum complex error `1.7763568394002505e-15` (≤ 1e-12 threshold met with >500× margin).
- **Canonical 6.4 corridor fixture** (`--corridor 5.0 3.0 0.2`):
  - Output: `sigma = 6.4` (`0x401999999999999a`) on MacBook Mach-O, Spark ELF, Spark `execpure` sandbox, and Python.
  - Identical SHA-256 receipt across all runs: `97c48381699ba4df417041a3c98ee82df3646ba6d59d9d6d546ee4db52340797`.
  - Preimage: `HARMONIA-OM2-RECEIPT-V1|op=Sigma|in=5.0,3.0,0.2|out=6.4|status=0`.

Selected sample parity rows (`z = 3+4i, w = 1-2i`):

| Operator | `|OM2 - Py|` | `mac_bits` == `spark_bits` | Identical Execution Receipt SHA-256 |
|---|---|---|---|
| `Phi` | `0.0` | `0x3fea13db896c36f4` | `547d2b915d645e78323b904dedd53a629c0a923d9bd38fc70ad86a6925c4d459` |
| `Pi (n=4)` | `4.440892098500626e-16` | `0x4013e52db749b489` | `90d954c6f9d689ce103e4f9e4df28463ac1a8dd782770121d28dc92681901c75` |
| `Eps` | `0.0` | `0x4007fbee039be486` | `7cd91f8f5db420a7987f608820f4a840518d00abadce0d9193a875e520257d8e` |
| `Lam` | `0.0` | `0xc01824168e18cf82` | `f3bf89d023e0aaf64e1e671a974d3f1a2b15f41779917a8be34d7ff5a3bb8091` |
| `Del` | `0.0` | `0x402352e2e835ff17` | `0574755a8b8918276482a2fcc03f38c0ab1b0f8be96b357378343fc097f1f993` |
| `Psi` | `0.0` | `0xc04469ffcdcfa80d` | `7bbbb748ee42b977cacdd2004a0a3a20fd91dd46c998b13dd9d007828eee71db` |

## 3. Fail-Closed Governance, Refusal & Tamper Controls

All 21 governance/refusal cases and 1-bit tamper controls produced **identical exit codes, status codes, preimages, and SHA-256 digests** across MacBook Mach-O, Spark ELF, and Spark `execpure` sandbox:

| Control | Invocation | Exit Code | Status | SHA-256 Receipt |
|---|---|---|---|---|
| `Ω` Thm 3.2 boundary | `--op Omega 1 1 2 -1` | `11` | `1000001` | `912143234893f556b9cc9991f1e1ab27da42fe88899f01d786e30d542cf5c91c` |
| `π(z, 0)` singularity | `--op Pi 1 1 0 0 4` | `12` | `1000002` | `af7f1db84f77b4a6c11f0d33a0d7f764627ba6e029cd5a3440b3df571590575a` |
| `π(n < 1)` invalid depth | `--op Pi 1 1 2 0 0` | `13` | `1000003` | `5b26d5ea490d415c7d0a825dbd032536e5c538c67ce5fa256ae7a75258d35df9` |
| `\|` disjoint pass | `--guard pipe 1 2` | `0` | `0` | `7b3ed0cab306e92381273e1ebfd016c8f3a6b77bf2f42ddb65941708738702bb` |
| `\|` overlap refusal | `--guard pipe 3 2` | `14` | `1000011` | `949554a91b63114c99e9490caf4a63b6c51d38d2b7851f17c63e11432ee3dc7b` |
| `[]` ceiling pass | `--guard bracket 4 10` | `0` | `0` | `b7f087a910a759623666b270ea7d94d4afa41dc1d55d6bbbe420253c79e88a47` |
| `[]` ceiling refusal | `--guard bracket 11 10` | `15` | `1000012` | `3a92056614c3158400abe23d493ed2f355b90a84243aa95972d6ee30d5fbf8ba` |
| `->` acyclic pass | `--guard arrow 1 2 3 4` | `0` | `0` | `47ed1e01159bb6090cfc07efbd41d9f24b42a4af3ca8fa6065b2ffdfb1412e17` |
| `->` cycle refusal | `--guard arrow 1 2 3 1` | `16` | `1000013` | `8b5e2f19b853abd1f134d2ecfda3debd5086ab00d3ca55feddeafa37419c4636` |
| `=` lock pass | `--guard eq 6.4 6.4 1` | `0` | `0` | `ee5f3e2ff76537395688b68c846669ed3cecbf6dbb395d0180f5c0ee526681ab` |
| `=` lock mutation refusal | `--guard eq 6.4 7.0 1` | `17` | `1000014` | `da2e78817528f44d6e9a91608c7e14251df0ed22c7585fd0aa2ac49e71db4d2d` |
| 1-bit receipt tamper | `--verify-receipt <pre> <hex^1>` | `18` | `1000015` | Refused fail-closed on both MacBook and Spark |

## 4. Spark `execpure` Kernel Sandbox & Bridge Fallback Verification

- **Spark `execpure` positive execution** (`scripts/spark_execpure_harness.om` launching `~/harmonia-om-linux` under Landlock ABI-3 + seccomp-BPF stdio-only + 7 `prlimit64` caps):
  `echo "corridor 5.0 3.0 0.2" | ~/harmonia-execpure-harness ~/harmonia-om-linux` -> exit `0`, `sigma=6.4`, SHA-256 `97c48381699ba4df417041a3c98ee82df3646ba6d59d9d6d546ee4db52340797`.
- **Spark `execpure` negative control** (`~/harmonia-execpure-harness /bin/true`):
  Printed `EXEPURE_HARMONIA_REFUSED` and exited `13` (`EACCES`).
- **External CWD fallback control** (`cd /tmp && HARMONIA_OMEGA_BIN=/nonexistent`):
  `bridge/harmonia_omega_bridge.py` cleanly fell back to `phi_pi_e_math_core.py` (`backend = "python-fallback"`), matching `harmonic_equilibrium(3+4j, 1-2j)` with `0.0` error.
