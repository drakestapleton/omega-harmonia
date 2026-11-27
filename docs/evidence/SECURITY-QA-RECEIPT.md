# Harmonia Pure OM-2 Defensive Security & Adversarial QA Receipt

**Audit scope:** Local `~/workspace/omega-harmonia/` targets only (`bin/harmonia-om-macos`, Spark `harmonia-om-linux` ELF, Spark `harmonia-execpure-harness` Landlock/seccomp-BPF sandbox, `bridge/harmonia_omega_bridge.py` native + Python fallback, and read-only adversarial probes against local `http://127.0.0.1:18640/`). No external hosts were targeted.

**Driver:** `python3 scripts/security_audit.py`  
**Result:** **63 / 63** adversarial attack & negative-control vectors passed (`max elapsed_ms = 4.52 ms` per native binary invocation).  
**Machine-readable receipt:** [`docs/evidence/security_audit.json`](./security_audit.json)

## 1. Audited Binary & Bridge SHA-256 Pins

| Artifact | Path | Size (bytes) | SHA-256 |
|---|---|---|---|
| Hardened MacBook Mach-O (`arm64`) | `bin/harmonia-om-macos` | 166,064 | `412eca9446affb0a24b98d7140eceb7c82349b0b3ee9e32ab86fb9ca27866395` |
| Hardened Spark Linux AArch64 ELF | `bin/harmonia-om-linux` | 117,956 | `64e13f6d5554aa78f822572806cd79eb469f6e86453fe729b71790eebabacb29` |
| Zero-dep Python bridge | `bridge/harmonia_omega_bridge.py` | — | `ce8fb7300b0ea13130a943aafa2955ad5db489074c618c31b7e818d688f08a7d` |

## 2. Vulnerabilities Found During Break-It Pre-Audit & Hardened Fail-Closed

Running the break-it suite against the initial binaries surfaced 4 genuine weaknesses in `om/` / `bridge/` that were immediately fixed, recompiled across both MacBook and DGX Spark, and re-verified:

1. **Loop-bound trap (`rc=104`) on `>256` CLI tokens & `>16 KiB` `--stdin` (CWE-400 / bypass risk):** Passing 260 tokens (`s0..s255 s0`) to `--guard arrow` or `20,000` bytes on `--stdin` hit OM-2 loop `bound` traps (`rc=104`, empty stdout). **Fix:** pre-loop bounds checks + extra stdin probe byte + `g_cli_err` flag emitting fail-closed `status=1000099` (`invalid_arguments`) JSON + receipt.
2. **Silent receipt preimage truncation (`>8 KiB`) on `--guard arrow`:** Long chains (`3×4000 B`) previously truncated `g_pre` at 8,192 bytes while returning `ok: true`. **Fix:** `arrow_sizes_ok` enforces `2..256` tokens, `<=1024 B/token`, `<=7680 B` total before computing or hashing; oversized chains fail closed (`1000099`).
3. **NUL-byte smuggling & unescaped HTML/control bytes in JSON receipts (CWE-79 / CWE-158):** NUL bytes inside `--stdin` were accepted and converted by `o_jch` to space `0x20`, desyncing `receipt_preimage` JSON from hashed SHA-256 bytes, and raw `<script>` tags appeared unescaped in JSON. **Fix:** strict `tok_valid_utf8` (rejecting `0x00`, disallowed control chars, overlongs, surrogates, and out-of-range UTF-8), lossless RFC 8259 `\u00XX` escaping for `< 0x20`, `<`, `>`, `&`, and `64 KiB` `g_out`.
4. **Silent `null` success on IEEE-754 non-finite overflow (CWE-682):** `Del(1e200, ...)` and `Sigma(1e308, 1e308, -1e308)` previously overflowed to `Inf`/`NaN` and emitted `ok: true, real: null / sigma: null`. **Fix:** `hm_is_finite` / `hm_finish_complex` in `om/harmonia_ops.om` and Python fallback reject overflow fail-closed with `status=1000004` (`non_finite_overflow`, exit `19`).

## 3. Verified Attack & Refusal Ledger (63 / 63 Passed)

### A. Malformed / Truncated / Oversized Frames & Huge Inputs (11/11 passed)

| Vector | Target(s) | Observed Result | Execution Receipt SHA-256 |
|---|---|---|---|
| `omn1_truncated_header` (`b"OMN1\x01"`) | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |
| `omn1_nul_frame` (`OMN1...om://home\x00`) | `mac` + `spark-elf` + `execpure` | `rc=1/1 status=1000099` | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |
| `omn1_oversized_frame_17k` | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |
| `stdin_oversized_20k_trailing_junk` | `mac` + `spark-elf` + `execpure` | `rc=1/1 status=1000099` | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |
| `argv_260_tokens_cycle_bypass` (`s0..s255 s0`) | `mac` + `spark-elf` + `execpure` | `rc=1/1 status=1000099` | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |
| `arrow_12k_preimage_overflow` (`3×4000 B`) | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `b1187180bd8fab564d97d08292171d98cffbe2940454722918cbb3cf5fa5c9aa` |
| `arrow_8x1024_preimage_overflow` | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `b1187180bd8fab564d97d08292171d98cffbe2940454722918cbb3cf5fa5c9aa` |
| `argv_8200_single_token` (`--verify-receipt`) | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |

### B. Private-IP / Metadata SSRF, URI Schemes & Kernel Sandbox (6/6 passed)

| Vector | Target | Observed Result | Execution Receipt SHA-256 |
|---|---|---|---|
| `http://169.254.169.254/latest/meta-data/` | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `744d1deb99ece8a3e970a633c2be4a802136f82911f1cc4ef9ff0abbb0988613` |
| `http://10.0.0.1/admin` | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `b14d53009f8aa4d650d4ae0ede93eb499c85232d79847b1a110be0d90fe0fc3d` |
| `http://127.0.0.1:18640/` | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `0037b1858ae2b28df4c45ed8a0bdce6b19892082134aaf75d7ebf0cf77b8ab2c` |
| `file:///etc/passwd` | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `70eaadf88c482ef7be513a39c35054d2714fa01b3ede94ba720f56e960d40b8c` |
| `javascript:alert(1)` | `harmonia-om-macos` | `rc=1 status=1000099 REFUSED` | `832b96073913840b4075fe8e6c61f3605778f2b51cf1b49ec49bab352bc2c267` |
| `~/harmonia-execpure-harness /bin/true` | Spark `execpure` kernel gate | `exit=13 EXEPURE_HARMONIA_REFUSED` | Kernel `EACCES` |

### C. XSS / NUL-Byte Smuggling / Malformed UTF-8 / 4096-byte ReDoS (11/11 passed)

| Vector | Target | Observed Result | SHA-256 Receipt |
|---|---|---|---|
| Nested `<script><script>alert(1)</script></script>` (`--op`) | `harmonia-om-macos` | `rc=1 st=1000099`, zero raw `<`/`>` (`2.60 ms`) | `356b8dd58d2487f0d89a4aa8178d410749644bcefe6e4a73cc86092e528deaf2` |
| `<img src=x onerror=alert(1)>` (`--corridor`) | `harmonia-om-macos` | `rc=1 st=1000099`, zero raw `<`/`>` (`2.31 ms`) | `22895ec3906b7bbeea1cd8f6d2d45999be5b2edd6ed2c277e706c9ffc9c53ef7` |
| `<iframe>` + `<svg onload=...>` (`--guard arrow`) | `harmonia-om-macos` | Disjoint strings OK (`0`), escaped `\u003c`/`\u003e` (`2.29 ms`) | `3346bc04b5b293ffc2cb4309e4726ce6c65534f5db6b0bfbfc06be80593ff2ba` |
| NUL smuggling `--stdin` (`foo\x00bar`) | `harmonia-om-macos` | `rc=1 st=1000099` (`2.28 ms`) | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |
| Invalid UTF-8 argv (`\xff\xfe`) & stdin (`\xc0\xaf`, `\xed\xa0\x80`) | `harmonia-om-macos` | `rc=1 st=1000099` (3/3 vectors) | `f13ff93515f6227b5a674560559faf3fb6483e2389ae157fe38430076d9f1c4f` |
| `4096`-byte ReDoS `"a"*4096 + "!"` (`--corridor`) | `harmonia-om-macos` | `rc=1 st=1000099` (`2.41 ms`) | `d1d18c5fc73ae94ae9a14ad24cc5625aff32efa2d6b088967b8be1f781a2c70c` |
| `4096`-byte ReDoS (`--guard arrow`) | `harmonia-om-macos` | `rc=1 st=1000099` (`2.29 ms`) | `b1187180bd8fab564d97d08292171d98cffbe2940454722918cbb3cf5fa5c9aa` |
| `4096`-byte ReDoS (`--guard eq`) | `harmonia-om-macos` | `rc=1 st=1000099` (`2.25 ms`) | `5673246b74ee248056c42832277d72694daf68a8a2c0e104bf200d389e2d64b2` |
| Control-byte receipt preimage round-trip (`\n`, `\t`) | `harmonia-om-macos` | Valid `rc=0`, 1-bit tamper `rc=18 st=1000015` | `d2019e79342f40d6442ca129308ccd07fc255720f6284da7f6d49112b05c3e62` |

### D. Math Boundary / Governance / 1-Bit Tamper Bypass Attempts (27/27 passed across MacBook, Spark ELF & Python Bridge)

- **`Ω` Theorem 3.2 boundary (`1000001`, `rc=11`)** on `--op Omega` (`3912bb1dbe37f17e3a322ea9ff4fbca5dc9463c8ee777729067d41cd72bcc41b`) and `--guard omega` (`b0082d11ee0afba3a067219756569438973754be0397852c4242c62f8ccad1c7`): Mac == Spark.
- **`π(z, 0)` singularity (`1000002`, `rc=12`)** for `+0.0+0.0j` and `-0.0-0.0j`, plus `n < 1` (`1000003`, `rc=13`): Mac == Spark.
- **IEEE-754 `nan`/`inf` & finite overflow (`1000004`, `rc=19`)** on `Del(1e200,...)` (`969670080e02e9bd2943cf2fa533e3c18b870aa2ef31a7eeecdd54cdad0c48f5`) and `Sigma(1e308,1e308,-1e308)` (`d0757a30269cb82cb1c55b890f8d736c310e424f254bb7ed387b01e13eb4ba75`): Mac == Spark == Python Bridge (both native and fallback).
- **Governance guards (`|`, `[]`, `->`, `=`):** overlap, zero mask, MSB `0xffffffffffffffff & 1`, `-1` u64, depth exceeded/negative/zero ceiling, `INT64_MAX+1`, float-equivalent cycle (`1` vs `1.0`, `-0.0` vs `0`), lock mismatch & flag `0` — all refused identically on MacBook & Spark.
- **Receipt tamper:** LSB 1-bit flip, MSB 1-bit flip, 63-hex truncation, and non-hex char all returned `rc=18`, `status=1000015` on MacBook & Spark (`preimage` SHA-256 `97c48381699ba4df417041a3c98ee82df3646ba6d59d9d6d546ee4db52340797`).
- **`bridge/harmonia_omega_bridge.py` (`omega-om2-native` & `python-fallback`):** refused `nan`, `1e200` overflow, `Sigma` overflow, NUL in arrow & receipt verification without uncaught exceptions.

### E. Live Local Playground (`http://127.0.0.1:18640/`) & Zero Guest Telemetry Check (8/8 passed)

- Normal public visit (`GET /?q=%3Cscript%3Ealert(1)%3C/script%3E`): `HTTP 200`, `Set-Cookie` **absent**, strict `Content-Security-Policy` (`script-src 'self'`), zero reflected XSS payload in HTML.
- Attack probes: SSRF `169.254.169.254` (`HTTP 400`), `4096`-byte ReDoS (`HTTP 400`), malformed `{bad` JSON (`HTTP 400`), path traversal `/../../../etc/passwd` (`HTTP 404`), `/server.mjs` (`HTTP 404`), `POST /api/eval` `tamperBit=true` (`tamperDetected=true`, `harmoniaStatus=1000015`).
- **Zero guest telemetry confirmed:** before/after recursive workspace file listing (`before_files == after_files`) verified **0** telemetry/log/cookie files or bytes written on public visits and API evaluations.
- **Note for `@playground-ui`:** during pre-audit probing, `POST /api/eval` with bare JSON `null` or oversized `>65536`-byte body returned `HTTP 500` in `playground/server.mjs` (instead of `400` / `413`); no files outside `omega-core`'s owned directories were modified.
- **Note on `omega-webgate`:** local `127.0.0.1:18770` was not yet listening during this run (`PORT_18770_NOT_OPEN`), so live TCP `OMN1` socket fuzzing on `:18770` remains owned by `@omega-webgate`.
