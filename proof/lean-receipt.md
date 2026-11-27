# Lean 4 Formal Verification Receipt — `HarmoniaProof.lean`

- **Verified artifact:** `proof/HarmoniaProof.lean`
- **SHA-256 (`proof/HarmoniaProof.lean`):** `4263aae330a7b3dfcbedf0fd7fcae4db18a40f690bfe484f54c1cc0fb6c9f97b`
- **Host:** DGX Spark (`aarch64-unknown-linux-gnu`), pinned to CPU cores `0,1` (`taskset -c 0,1 nice -n 10`)
- **Axiom / tactic audit:** Zero `sorry` (`sorryAx`), zero `native_decide` (`Lean.ofReduceBool` / `Lean.trustCompiler`), zero `axiom` declarations, zero `unsafe`, zero `@[implemented_by]`, zero `@[extern]`. Every `#print axioms` output is a subset of `[propext, Classical.choice, Quot.sound]`.

---

## 1. Model-to-System Link

Per `lean-verify` discipline, these theorems prove properties of the explicit formal model in `proof/HarmoniaProof.lean`, linked to the upstream repository (`/tmp/harmonia-inspect`) as follows:

| Model Definition / Theorem | Upstream Source & Pin |
|---|---|
| `phiRat`, `piRat`, `epsRat`, `lamRat`, `delRat`, `alphaRat` | `phi_pi_e_math_core.py` lines 33–39 (`89/55`, `22/7`, `0.001`, `137/3`, `(137/3)^2`, `1/137`) |
| `sigmaCorridor`, `canonical_sigma_fixture` | `INVARIANTS.md` §4 (`(ψ + φ)(1 - ε) = 6.4` for `φ=5, ψ=3, ε=0.2`) |
| `phiEval`, `phi_e3_counterexample`, `phi_non_fusional_corrected` | `phi_pi_e_math_core.py::harmonic_equilibrium`, `RI1_LANGUAGE_Φπε_PROOFS_2026-08-03.pdf` Φ Def 3.1 / Thm 4.1–4.2 (E3) |
| `pi_proof_bound_cancellation`, `pi_e4_printed_bound_fails` | `phi_pi_e_math_core.py::transcendent_continuity`, PDF π Thm 4.2 / Ex 5.1 (E4–E5) |
| `eps_increment_lt_one`, `eps_e1_regime_iff`, `eps_e2_contraction_strict` | `phi_pi_e_math_core.py::incremental_insight`, `PHI_PI_E_ERRATA.md` E1–E2 |
| `lambdaEval`, `lambda_e6_orthogonal_counterexample`, `lambda_e6_small_modulus_counterexample`, `lambda_e6_threshold_iff` | `phi_pi_e_math_core.py::structural_illumination`, PDF Λ Thm 4.1 (E6) |
| `deltaEval`, `deltaSimple`, `delta_e7_simplifies_exact`, `delta_e7_universal_amplification`, `delta_e7_holds_outside_sqrt_lambda` | `phi_pi_e_math_core.py::fusion_transformation`, PDF Δ Def 3.1 / Thm 4.2 (E7) |
| `Operator`, `isNumerical`, `isCategorical`, `evalBoundary`, `omega_always_refuses`, `pi_zero_w_refuses` | `phi_pi_e_math_core.py::CATEGORICAL_OPERATORS`, `tests/test_math_core.py::TestCategoricalBoundaries` (Ω Thm 3.2, refusal code `1000001`; π `w=0` refusal code `1000002`) |
| `zetaStep`, `flatCounterDetects`, `zeta_first_sight_zero`, `zeta_detects_recurrence`, `zeta_detects_iff_mem`, `zeta_detects_period3_flat_misses` | `phi_pi_e_interpreter.py::_zeta_recurrence`, `tests/test_logic_nodes.py::TestZetaRecurrence` |
| `sectorDisjoint`, `admitLoopStep`, `RankedReach`, `LockState` | Harmonia governance connectives `\|`, `[]`, `->`, `=` (`RI1_LANGUAGE_Φπε_PROOFS_2026-08-03.pdf`) |
| `negative_control_broken_omega_fails`, `negative_control_flat_misses_oscillation` | Non-vacuity negative controls |

---

## 2. Verification Run 1 — Standalone `lean` (`Lean v4.36.0`)

**Command:**
```bash
PATH=$HOME/.elan/bin:$PATH taskset -c 0,1 nice -n 10 lean --version && \
PATH=$HOME/.elan/bin:$PATH taskset -c 0,1 nice -n 10 lean /tmp/HarmoniaProof.lean
```

**Exact verbatim output (exit code `0`):**
```text
Lean (version 4.36.0, aarch64-unknown-linux-gnu, commit 611c117bfaf7b7ae1cfcf246ce6fba31e8f509e9, Release)
=== STANDALONE: lean /tmp/HarmoniaProof.lean ===
'HarmoniaProof.delta_eq_lambda_sq' depends on axioms: [propext]
'HarmoniaProof.fine_structure_lambda' depends on axioms: [propext]
'HarmoniaProof.fine_structure_delta' depends on axioms: [propext]
'HarmoniaProof.canonical_sigma_fixture' depends on axioms: [propext]
'HarmoniaProof.phi_dampening_bounds' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.phi_dampening_strict' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.phi_e3_counterexample' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.phi_non_fusional_corrected' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.pi_proof_bound_cancellation' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.pi_e4_printed_bound_fails' depends on axioms: [propext]
'HarmoniaProof.eps_increment_lt_one' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.eps_e1_regime_iff' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.eps_e2_contraction_strict' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lambda_e6_orthogonal_counterexample' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lambda_e6_small_modulus_counterexample' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lambda_e6_threshold_iff' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.delta_e7_simplifies_exact' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.delta_e7_universal_amplification' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.delta_e7_holds_outside_sqrt_lambda' depends on axioms: [propext]
'HarmoniaProof.partition_complete_and_disjoint' depends on axioms: [propext]
'HarmoniaProof.omega_always_refuses' depends on axioms: [propext]
'HarmoniaProof.all_categoricals_refuse' depends on axioms: [propext]
'HarmoniaProof.pi_zero_w_refuses' depends on axioms: [propext]
'HarmoniaProof.zeta_first_sight_zero' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.zeta_detects_recurrence' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.zeta_detects_iff_mem' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.zeta_detects_period3_flat_misses' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.orthogonal_sectors_no_overlap' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.loop_step_preserves_ceiling' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.arrow_flow_acyclic' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lock_blocks_overrides' depends on axioms: [propext]
'HarmoniaProof.negative_control_broken_omega_fails' depends on axioms: [propext]
'HarmoniaProof.negative_control_flat_misses_oscillation' depends on axioms: [propext, Classical.choice, Quot.sound]
STANDALONE_EXIT=0
```

---

## 3. Verification Run 2 — Pinned Project `lake env lean` (`leanprover/lean4:v4.35.0`)

**Command:**
```bash
cd ~/workspace/lean-verify && cat lean-toolchain && \
PATH=$HOME/.elan/bin:$PATH taskset -c 0,1 nice -n 10 lake env lean /tmp/HarmoniaProof.lean
```

**Exact verbatim output (exit code `0`):**
```text
leanprover/lean4:v4.35.0
'HarmoniaProof.delta_eq_lambda_sq' depends on axioms: [propext]
'HarmoniaProof.fine_structure_lambda' depends on axioms: [propext]
'HarmoniaProof.fine_structure_delta' depends on axioms: [propext]
'HarmoniaProof.canonical_sigma_fixture' depends on axioms: [propext]
'HarmoniaProof.phi_dampening_bounds' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.phi_dampening_strict' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.phi_e3_counterexample' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.phi_non_fusional_corrected' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.pi_proof_bound_cancellation' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.pi_e4_printed_bound_fails' depends on axioms: [propext]
'HarmoniaProof.eps_increment_lt_one' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.eps_e1_regime_iff' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.eps_e2_contraction_strict' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lambda_e6_orthogonal_counterexample' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lambda_e6_small_modulus_counterexample' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lambda_e6_threshold_iff' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.delta_e7_simplifies_exact' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.delta_e7_universal_amplification' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.delta_e7_holds_outside_sqrt_lambda' depends on axioms: [propext]
'HarmoniaProof.partition_complete_and_disjoint' depends on axioms: [propext]
'HarmoniaProof.omega_always_refuses' depends on axioms: [propext]
'HarmoniaProof.all_categoricals_refuse' depends on axioms: [propext]
'HarmoniaProof.pi_zero_w_refuses' depends on axioms: [propext]
'HarmoniaProof.zeta_first_sight_zero' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.zeta_detects_recurrence' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.zeta_detects_iff_mem' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.zeta_detects_period3_flat_misses' depends on axioms: [propext, Classical.choice, Quot.sound]
'HarmoniaProof.orthogonal_sectors_no_overlap' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.loop_step_preserves_ceiling' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.arrow_flow_acyclic' depends on axioms: [propext, Quot.sound]
'HarmoniaProof.lock_blocks_overrides' depends on axioms: [propext]
'HarmoniaProof.negative_control_broken_omega_fails' depends on axioms: [propext]
'HarmoniaProof.negative_control_flat_misses_oscillation' depends on axioms: [propext, Classical.choice, Quot.sound]
LAKE_EXIT=0
```

## 4. Verdict

`PROVED (33/33 theorems; axioms ⊆ [propext, Classical.choice, Quot.sound]; zero sorryAx, zero native_decide)`
Verified identically on both Lean `v4.36.0` (standalone) and `leanprover/lean4:v4.35.0` (`lake env lean`).
