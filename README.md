# Harmonia-DSL × Pure Omega

**Pure Seeded-OM-2 Execution Core, Wolfram & Lean 4 Verification Pack, and Interactive Local Playground for Harmonia-DSL / RI1 (`ΛΩΞΨ`).**

---

## Custodial Attribution

This repository builds upon and respectfully honors **[Andrew Josef Kadziolka](https://github.com/Andrewkadz/HARMONIA-DSL)** as **Custodial Architect** of **Harmonia-DSL** and **Recursive Intelligence One (RI1 · ΛΩΞΨ)**.

- All upstream invariants in `INVARIANTS.md` (including the canonical `Φ 5.0 / Ψ 3.0 / ε 0.2 / Σ -> 6.4` corridor, `Φπε.py` boot, and `PhiPiEInterpreter` compatibility) are preserved untouched.
- `Ω` (Qualia Gateway) remains strictly non-numerical and fails closed per **Theorem 3.2** (refusal code `1000001`), never returning a coerced scalar or complex value.
- Computational realizations of Tier-2 structural logic nodes (`Σ/Σ!`, `ζ`, `Ξ`, `Γ`, `Τ`) follow `LOGIC_NODES_DESIGN.md`'s honesty boundary: they fulfill architectural roles over `@register` and `#scalar` slots and are never conflated with derivations from the core proofs.

---

## Quick Start — Live Local Playground

Zero frameworks, zero `node_modules`, strict `script-src 'self'`, light + dark theme toggle, responsive mobile (`390px`) & desktop layout:

```bash
# Start the local playground (defaults to http://127.0.0.1:18640/, falls back to an ephemeral port if busy)
node playground/server.mjs
```

Open **`http://127.0.0.1:18640/`** in your browser. Every preset executes the native Apple Silicon Mach-O binary (`bin/harmonia-om-macos`) via `POST /api/eval` and displays raw `stdout`, 7-digit Harmonia status/refusal codes, live parity vs Python `phi_pi_e_math_core.py`, and FIPS 180-4 SHA-256 execution receipts:

1. **Canonical Hello World (`Σ = 6.4` Corridor):** `Φ 5.0 / Ψ 3.0 / ε 0.2 / Σ → 6.4` with interactive parameter sliders.
2. **Complex Plane Operators (`Φ, π, ε, Λ, Δ, Ψ`) + 2D Complex Orbit Canvas:** Click-to-set `z` / `w` canvas plotting native outputs and iterative trajectories (`πᵏ`, `εᵏ`, `Φᵏ`).
3. **Tier-2 Logic Nodes (`Σ/Σ!, ζ, Ξ, Γ, Τ`):** Interactive trace walkthroughs for superposition collapse, cycle detection, coalition composition, monotone lineage, and phase lock.
4. **Governance Guards & Fail-Closed `Ω` Boundary:** Live native refusal checks for `Ω` Theorem 3.2 (`1000001`), `π(z, 0)` singularity (`1000002`), disjoint sectors (`|`), depth ceiling (`[]`), acyclic progression (`->`), lock seal (`=`), and native `--verify-receipt` 1-bit tamper rejection (`1000015`).

---

## Upstream PRs (`Andrewkadz/HARMONIA-DSL`)

Single-concern upstream contributions prepared cleanly against `Andrewkadz/HARMONIA-DSL`:

| PR | Branch | Scope | Verification | Link |
|---|---|---|---|---|
| **PR 1** | `ci/add-pytest-workflow` | GitHub Actions `pytest` workflow (Python 3.11 & 3.12) | `343 passed` | [PR #37](https://github.com/Andrewkadz/HARMONIA-DSL/pull/37) |
| **PR 2** | `docs/errata-e3-e7-and-symbol-coverage` | Errata E3–E7 addendum, pinning tests in `tests/test_math_core.py`, honest `SYMBOL_COVERAGE.md` update | `350 passed` | [PR #39](https://github.com/Andrewkadz/HARMONIA-DSL/pull/39) |
| **PR 3** | `feat/bridge-step4-pi-delta-converge` | `BRIDGE_DESIGN.md` Step 4 ratification, `π` & `Δ` register dispatch, opt-in additive `ε`-convergence loop (preserving 10-pass `[..]`) | `363 passed` (20 new tests) | [PR #38](https://github.com/Andrewkadz/HARMONIA-DSL/pull/38) |
| **PR 4** | `feat/omega-translation-bridge` | Optional zero-dep `harmonia_omega_bridge.py` + `tests/test_omega_bridge.py` + `docs/OMEGA_BRIDGE.md` | `351 passed` (`HARMONIA_REQUIRE_OMEGA=1`); `350 passed, 1 skipped` fallback | [PR #40](https://github.com/Andrewkadz/HARMONIA-DSL/pull/40) |

---

## Wolfram & Lean 4 Verification Pack (`proof/`)

| Artifact | Purpose & Scope | SHA-256 |
|---|---|---|
| [`proof/wolfram-receipts.md`](proof/wolfram-receipts.md) | Raw `WolframLanguageEvaluator` & `WolframAlpha` MCP queries/outputs covering constants, `Σ = 32/5 = 6.4`, all 6 numerical operators, PDF §5 examples, and Errata E1–E7 counterexamples/simplifications | `d1ac10e1e79240e95ab81d58df062c9df7cd31cef2fa9be6c41f2810b3055614` |
| [`proof/HarmoniaProof.lean`](proof/HarmoniaProof.lean) | Self-contained pure `Init` Lean 4 formal proof (33 theorems: exact rational/complex invariants for E1–E7, `Σ=6.4`, `Ω` refusal `1000001`, `π(z,0)` refusal `1000002`, `ζ` cycle detection, governance `\|`/`[]`/`->`/`=`, negative controls) | `4263aae330a7b3dfcbedf0fd7fcae4db18a40f690bfe484f54c1cc0fb6c9f97b` |
| [`proof/lean-receipt.md`](proof/lean-receipt.md) | DGX Spark verification log across standalone `lean` (`v4.36.0`, exit `0`) and `lake env lean` (`v4.35.0`, exit `0`); all 33 `#print axioms` are subsets of `[propext, Classical.choice, Quot.sound]`, zero `sorryAx`, zero `native_decide` | `787d27ad23e35d6e7b3817573375faaea9175d45166f367da01884c0b02d7e36` |
| [`proof/ERRATA_ADDENDUM.md`](proof/ERRATA_ADDENDUM.md) | Respectful E3–E7 addendum + pinning test specs formatted for `theory/PHI_PI_E_ERRATA.md` | `71f96fb3d3f44ec4de8c53f9ccfbf6802184fac5f1fb6b417f50cf501fb38491` |

---

## Hardware & Pure Seeded-OM-2 Execution Receipts (`docs/evidence/`)

Built from shared pure OM-2 sources (`om/sha256.om`, `om/fmath.om`, `om/f64codec.om`, `om/harmonia_ops.om`, `om/harmonia_main.om`) via `scripts/build.sh`:

| Artifact | Target / Platform | Size | SHA-256 |
|---|---|---|---|
| `bin/harmonia-om-macos` | Apple Silicon `arm64` Mach-O (ad-hoc signed) | `166,064 B` | `412eca9446affb0a24b98d7140eceb7c82349b0b3ee9e32ab86fb9ca27866395` |
| `bin/harmonia-om-linux` | DGX Spark `aarch64` static ELF (zero libc) | `117,956 B` | `64e13f6d5554aa78f822572806cd79eb469f6e86453fe729b71790eebabacb29` |
| `bridge/harmonia_omega_bridge.py` | Zero-dep Python bridge + fallback | — | `ce8fb7300b0ea13130a943aafa2955ad5db489074c618c31b7e818d688f08a7d` |

Verified hardware, parity, and adversarial security checks (recorded in [`docs/evidence/RECEIPT.md`](docs/evidence/RECEIPT.md), [`docs/evidence/SECURITY-QA-RECEIPT.md`](docs/evidence/SECURITY-QA-RECEIPT.md), and [`docs/evidence/SHA256SUMS.txt`](docs/evidence/SHA256SUMS.txt)):

- **36/36 complex operator cases** (`Phi`, `Pi(n=4)`, `Eps`, `Lam`, `Del`, `Psi` × 6 pairs): `0.0` IEEE-754 bit difference between MacBook Mach-O and DGX Spark Linux ELF, identical 64-hex FIPS 180-4 SHA-256 receipts, max complex error `1.7763568394002505e-15` vs `phi_pi_e_math_core.py`.
- **Canonical 6.4 corridor fixture** (`--corridor 5.0 3.0 0.2`): `sigma = 6.4` (`0x401999999999999a`), SHA-256 receipt `97c48381699ba4df417041a3c98ee82df3646ba6d59d9d6d546ee4db52340797` across MacBook Mach-O, Spark ELF, Spark `execpure` sandbox (Landlock ABI-3 + seccomp-BPF stdio-only + 7 `prlimit64` caps), and Python.
- **21/21 governance, refusal & 1-bit tamper controls:** Identical exit/status codes (`1000001`–`1000015`) and SHA-256 receipts across MacBook, Spark ELF, and `execpure`, plus `EXEPURE_HARMONIA_REFUSED` negative control (`EACCES`) and `shasum -a 256 -c` `16/16 OK`.
- **63/63 CWE/CVE adversarial security audit (`scripts/security_audit.py`):** Malformed/truncated/17 KiB payloads, >256-arg cycles (`1000099`), NUL/bad-UTF-8 smuggling, XSS escaping, IEEE-754 finite overflow (`1000004`, `rc=19`), `4096`-byte ReDoS, 1-bit LSB/MSB tamper (`1000015`), and `0` cookies / `0` guest telemetry bytes on `http://127.0.0.1:18640/`.

---

## Repository Layout

- [`om/`](om/) — Pure seeded OM-2 Harmonia math operators, f64 codec, SHA-256 receipt engine, and CLI entrypoint
- [`bridge/`](bridge/) — Zero-dependency Python translation module (`harmonia_omega_bridge.py`)
- [`scripts/`](scripts/) — Cross-target build script (`build.sh`), parity verifier (`verify_parity.py`), Spark `execpure` harness
- [`proof/`](proof/) — Wolfram receipts, Lean 4 formal verification (`HarmoniaProof.lean`), E3–E7 errata addendum
- [`playground/`](playground/) — Zero-dependency local web server (`server.mjs`) and interactive UI (`index.html`, `style.css`, `app.js`)
- [`docs/evidence/`](docs/evidence/) — Hardware execution receipts (`RECEIPT.md`), `parity_run.json`, and `SHA256SUMS.txt`
