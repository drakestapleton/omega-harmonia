## E3 — Φ operator, Theorem 4.1 (Non-Fusional Property) and Theorem 4.2 equality condition

**PDF states:** Theorem 4.1: "For `z, w ∈ ℂ` with `z ≠ w`, we have `Φ(z,w) ≠ z + w`." Theorem 4.2: "`|Φ(z,w)| ≤ |z + w|` with equality if and only if `z = w`."

**Status: requires hypothesis `z + w ≠ 0` (i.e. `w ≠ −z`).** For any nonzero
`z ∈ ℂ` and `w = −z`, we have `z ≠ w` (`|z − w| = 2|z| > 0`), yet:

    Φ(z, −z) = φ·(z + (−z)) / (φ + 2|z|) = 0 = z + w

For example, at `z = 1 + i`, `w = −1 − i`, `z ≠ w` holds while
`Φ(z, w) = 0 = z + w`. Correspondingly, Theorem 4.2's equality condition
`|Φ(z, w)| = |z + w|` holds if and only if `z = w` **or** `z + w = 0`.
`phi_pi_e_math_core.harmonic_equilibrium` implements Definition 3.1 directly
and requires no code change.

**Correction pinned by:** `TestPhiProperties::test_non_fusional_requires_nonzero_sum`.

## E4 — π operator, Theorem 4.2 (Spiral Coherence), printed bound

**PDF states:** "`|π(z,w)| ≤ π·|z + w|`".

**Status: printed statement is a typo for the bound derived in its own proof.**
When `z = −w ≠ 0`, `z + w = 0` so the printed right-hand side is `0`, whereas
`|π(z, −z, n)| = π·|z|·|1 − e^{iπ/n}| / 2 > 0` for every `n ≥ 1`. At
`z = 1, w = −1, n = 4`:

    π·|1 + (−1)| = 0  <  (11/7)·√(2 − √2) ≈ 1.202719  (|π(1, −1, 4)|)

(or `≈ 1.203178` when `π = 22/7` is also used in the phase exponent).
The PDF's own proof of Theorem 4.2 derives the true universal bound via the
triangle inequality and `1 + |z|/|w|`:

    |π(z, w)| ≤ π·(|z| + |w|) / (1 + |z|/|w|) = π·|w|   for all w ≠ 0

`TestPiProperties::test_spiral_coherence_bound` already tests `PI_RATIONAL * abs(w)`.

**Correction pinned by:** `TestPiProperties::test_spiral_coherence_bound` and
`TestPiProperties::test_printed_sum_bound_counterexample`.

## E5 — π operator, Theorem 4.3 growth claim & Example 5.1 phase constant

**PDF states:** Theorem 4.3 proof: "Since each `|π^k(z,w)|` grows as `π^k`
through spiral expansion, we have `D_n ~ n·log(π) → ∞` as `n → ∞`."
Example 5.1 (`z = 2 + 3i, w = 1 + i, n = 4`): "`e^{iπ/4} ≈ 0.7069 + 0.7073i`",
"`π(z,w) ≈ 1.7705 + 3.9085i`", "`|π(z,w)| ≈ 4.2908`".

**Status: proof scaling step contradicts Theorem 4.2; Example 5.1 uses `22/7` in the exponent.**

1. **Theorem 4.3 proof:** By Theorem 4.2's proof bound, `|π^k(z,w)| ≤ π·|w|`
   uniformly for every `k ≥ 1` (not exponential growth `π^k`). Starting from
   `z_0 = 2 + 3i, w = 1 + i`, all iterates stay strictly bounded by
   `(22/7)·√2 ≈ 4.444671` (`|π^{100}(z_0, w)| ≈ 4.444670`). The theorem's
   **conclusion** (`D_n → ∞` for `w ≠ 0` when iterates remain nonzero) still
   holds because `e^{iπ/k} → 1` drives `π^k(z,w) → (22/7)·w`, so
   `log(1 + |π^{k−1}(z,w)|/|w|) → log(1 + 22/7) = log(29/7) ≈ 1.421386` and
   `D_n` diverges linearly (`D_{100} ≈ 141.2435` vs `100·log(22/7) ≈ 114.5132`).
2. **Example 5.1 phase constant:** Evaluating `e^{i·(22/7)/4}` produces
   `0.706883 + 0.707330i` (`≈ 0.7069 + 0.7073i`), `π(z,w) ≈ 1.770472 + 3.908495i`
   (`≈ 1.7705 + 3.9085i`), and `|π(z,w)| ≈ 4.290793` (`≈ 4.2908`). Meanwhile,
   `phi_pi_e_math_core.transcendent_continuity` uses `cmath.exp(1j * math.pi / n)`
   (`0.707107 + 0.707107i`, giving `1.770868 + 3.908495i`, modulus `4.290957`,
   phase difference `≈ 3.161 × 10⁻⁴`). Per the specification precedence rule,
   `phi_pi_e_math_core.py` (`math.pi` in `cmath.exp`, `PI_RATIONAL = 22/7` as the
   outer multiplier) is authoritative.

**Correction pinned by:** `TestPiProperties::test_iterates_stay_bounded_by_pi_w`
and `TestPdfWorkedExamples::test_pi_spiral_phase_example`.

## E6 — Λ operator, Theorem 4.1 (Structural Crystallization inequality)

**PDF states:** "For `z ≠ w` with `arg(z) ≠ arg(w)`, `Λ(z,w)` exhibits enhanced
real coupling `|Λ(z,w)| > |2·Re(z̄w)| / (|z|² + |w|²)`."

**Status: requires non-orthogonality (`Re(z̄w) ≠ 0`) and `|z|² + |w|² > 137/134`.**
1. For any orthogonal pair (`Re(z̄w) = 0`, e.g., `z = 1, w = i`, where `z ≠ w`
   and `arg(z) ≠ arg(w)`), both sides equal `0`, falsifying `0 > 0`.
2. Whenever `Re(z̄w) ≠ 0`, dividing out `|2·Re(z̄w)| > 0` reduces the inequality
   to `Λ / (Λ + r²) > 1 / r²` with `r² = |z|² + |w|²` and `Λ = 137/3`, which
   holds **if and only if**:

       |z|² + |w|² > Λ / (Λ − 1) = 137 / 134 ≈ 1.022388

   For example, `z = 0.5, w = 0.5·e^{iπ/6}` (`|z|² + |w|² = 0.5 ≤ 137/134`) gives
   `|Λ(z,w)| ≈ 0.428323 < 0.866025 ≈ |2·Re(z̄w)| / (|z|² + |w|²)`.

**Correction pinned by:** `TestLambdaProperties::test_crystallization_requires_nonorthogonal_and_norm_threshold`.

## E7 — Δ operator, Definition 3.1 simplification & Theorem 4.2 domain

**PDF states:** Definition 3.1: "`Δ(z,w) = Δ·(z·w)/(Δ + Λ|z − w|)`" with
`Δ = Λ²`, `Λ = 137/3`. Theorem 4.2: "For symbolic states in the consciousness
regime `|z|, |w| < √Λ`, the fusion exhibits amplification `|Δ(z,w)| > |z·w|/(1 + |z − w|)`."

**Status: `Λ` cancels cleanly in Definition 3.1, and Theorem 4.2 holds without the `√Λ` bound.**
1. Substituting `Δ = Λ²` and dividing numerator and denominator by `Λ = 137/3 > 0`:

       Δ(z,w) = (137/3)·z·w / (137/3 + |z − w|) = 137·z·w / (137 + 3·|z − w|)

2. Because `137 / (137 + 3·d) > 1 / (1 + d) ⇔ 134·d > 0` for `d = |z − w| > 0`,
   the amplification inequality `|Δ(z,w)| > |z·w| / (1 + |z − w|)` holds for
   **all** nonzero `z, w ∈ ℂ` with `z ≠ w`, not only `|z|, |w| < √Λ ≈ 6.757712`.
   For instance, at `z = 10, w = 20` (outside `√Λ`),
   `|Δ(10, 20)| ≈ 164.071856 > 18.181818 = |z·w| / (1 + |z − w|)`.

**Correction pinned by:** `TestDeltaProperties::test_simplified_exact_form` and
`TestDeltaProperties::test_fusion_amplification_universal`.

---

### Pinning Test Specifications for `tests/test_math_core.py` (PR 2)

```python
# In TestPhiProperties:
def test_non_fusional_requires_nonzero_sum(self):
    """E3: Φ(z, -z) = 0 = z + w even when z != w; non-fusionality holds iff z + w != 0 (and z != w)."""
    for z in (1 + 1j, 3 + 4j, -2 + 0.5j):
        w = -z
        assert z != w
        assert harmonic_equilibrium(z, w) == 0
        assert harmonic_equilibrium(z, w) == z + w
    for z, w in SAMPLES:
        if z != w and z + w != 0:
            assert harmonic_equilibrium(z, w) != z + w

# In TestPiProperties:
def test_printed_sum_bound_counterexample(self):
    """E4: Printed Thm 4.2 bound |π(z,w)| <= π|z+w| fails at z = -w; true bound π|w| holds."""
    z, w = 1 + 0j, -1 + 0j
    val = transcendent_continuity(z, w, n=4)
    assert PI_RATIONAL * abs(z + w) == 0.0
    assert abs(val) > 1.2
    assert abs(val) <= PI_RATIONAL * abs(w) + 1e-12

def test_iterates_stay_bounded_by_pi_w(self):
    """E5: |π^k(z,w)| never grows as π^k; every iterate obeys |π^k(z,w)| <= π|w|."""
    z, w = 2 + 3j, 1 + 1j
    trail = pi_iterate(z, w, steps=50)
    bound = PI_RATIONAL * abs(w)
    assert all(abs(pt) <= bound + 1e-12 for pt in trail)

# In TestLambdaProperties:
def test_crystallization_requires_nonorthogonal_and_norm_threshold(self):
    """E6: Λ Thm 4.1 fails for orthogonal pairs (Re(z̄w)=0) and for |z|²+|w|² <= 137/134."""
    # Orthogonal counterexample: z != w and arg(z) != arg(w), yet both sides are 0
    z_orth, w_orth = 1 + 0j, 0 + 1j
    assert structural_illumination(z_orth, w_orth) == 0
    # Small-modulus counterexample: |z|² + |w|² = 0.5 <= 137/134
    z_sm, w_sm = 0.5 + 0j, 0.5 * cmath.exp(1j * math.pi / 6)
    rhs_sm = abs(2 * (z_sm.conjugate() * w_sm).real) / (abs(z_sm) ** 2 + abs(w_sm) ** 2)
    assert abs(structural_illumination(z_sm, w_sm)) < rhs_sm
    # Threshold regime: |z|² + |w|² > 137/134 and Re(z̄w) != 0
    for z, w in SAMPLES:
        r2 = abs(z) ** 2 + abs(w) ** 2
        coupling = abs(2 * (z.conjugate() * w).real)
        if coupling > 0 and r2 > 137 / 134:
            assert abs(structural_illumination(z, w)) > coupling / r2

# In TestDeltaProperties:
def test_simplified_exact_form(self):
    """E7: Δ(z,w) = (137/3)·z·w / (137/3 + |z-w|) = 137·z·w / (137 + 3|z-w|)."""
    for z, w in SAMPLES:
        expected = (137 * z * w) / (137 + 3 * abs(z - w))
        assert abs(fusion_transformation(z, w) - expected) < 1e-12

def test_fusion_amplification_universal(self):
    """E7: |Δ(z,w)| > |z·w|/(1+|z-w|) holds for all z,w != 0 with z != w, even outside |z|,|w| < sqrt(Λ)."""
    pairs = SAMPLES + [(10 + 0j, 20 + 0j), (12 - 5j, -8 + 9j)]
    for z, w in pairs:
        if z != 0 and w != 0 and z != w:
            assert abs(fusion_transformation(z, w)) > abs(z * w) / (1 + abs(z - w))
```
