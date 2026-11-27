/-
  HarmoniaProof.lean — Self-contained machine-checked Lean 4 verification pack
  for Andrew Josef Kadziolka's Φπε mathematical specification and Harmonia-DSL
  governance invariants.

  Model-to-system link:
    - Constants and numerical operator definitions mirror
      `phi_pi_e_math_core.py` (PHI_RATIONAL = 89/55, PI_RATIONAL = 22/7,
      EPSILON_THRESHOLD = 0.001, LAMBDA_CONSTANT = 137/3,
      DELTA_CONSTANT = (137/3)^2 = 18769/9, FINE_STRUCTURE_ALPHA = 1/137)
      and `RI1_LANGUAGE_Φπε_PROOFS_2026-08-03.pdf` Definition 3.1.
    - Canonical corridor fixture mirrors `INVARIANTS.md` §4:
      `Σ = (ψ + φ)(1 - ε) = 6.4` for `φ=5, ψ=3, ε=0.2`.
    - Categorical operator partition and Ω Theorem 3.2 refusal mirror
      `phi_pi_e_math_core.py::CATEGORICAL_OPERATORS` and
      `tests/test_math_core.py::TestCategoricalBoundaries`.
    - ζ cycle detection model mirrors
      `phi_pi_e_interpreter.py::PhiPiEInterpreterFixed._zeta_recurrence`
      and `tests/test_logic_nodes.py::TestZetaRecurrence`.
    - Governance connectives (`|`, `[]`, `->`, `=`) mirror
      `RI1_LANGUAGE_Φπε_PROOFS_2026-08-03.pdf` and `om/` enforcement semantics.

  Verification requirements:
    - Zero `sorry`, zero `native_decide`, zero custom axioms.
    - Runs standalone with `lean HarmoniaProof.lean` (pure Lean 4 core, no
      external dependencies) as well as inside `lake env lean`.
-/

namespace HarmoniaProof

/-! ## 1. Exact Positive-Denominator Rationals (`Q`) and Complex Pairs (`CQ`) -/

/-- Exact rational `num / den` with kernel-enforced positive denominator. -/
structure Q where
  num : Int
  den : Int
  hden : 0 < den

namespace Q

def zero : Q := ⟨0, 1, by decide⟩
def one : Q := ⟨1, 1, by decide⟩

def eqv (a b : Q) : Prop := a.num * b.den = b.num * a.den
def lt (a b : Q) : Prop := a.num * b.den < b.num * a.den
def le (a b : Q) : Prop := a.num * b.den ≤ b.num * a.den

instance (a b : Q) : Decidable (eqv a b) :=
  inferInstanceAs (Decidable (a.num * b.den = b.num * a.den))

instance (a b : Q) : Decidable (lt a b) :=
  inferInstanceAs (Decidable (a.num * b.den < b.num * a.den))

instance (a b : Q) : Decidable (le a b) :=
  inferInstanceAs (Decidable (a.num * b.den ≤ b.num * a.den))

def neg (a : Q) : Q := ⟨-a.num, a.den, a.hden⟩

def add (a b : Q) : Q :=
  ⟨a.num * b.den + b.num * a.den, a.den * b.den, Int.mul_pos a.hden b.hden⟩

def sub (a b : Q) : Q :=
  ⟨a.num * b.den - b.num * a.den, a.den * b.den, Int.mul_pos a.hden b.hden⟩

def mul (a b : Q) : Q :=
  ⟨a.num * b.num, a.den * b.den, Int.mul_pos a.hden b.hden⟩

def divPos (a b : Q) (hb : 0 < b.num) : Q :=
  ⟨a.num * b.den, a.den * b.num, Int.mul_pos a.hden hb⟩

theorem eqv_refl (a : Q) : eqv a a := rfl

theorem eqv_symm {a b : Q} (h : eqv a b) : eqv b a := h.symm

theorem add_pos_pos {a b : Q} (ha : 0 < a.num) (hb : 0 < b.num) : 0 < (add a b).num := by
  have h1 : 0 < a.num * b.den := Int.mul_pos ha b.hden
  have h2 : 0 < b.num * a.den := Int.mul_pos hb a.hden
  dsimp [add]
  omega

theorem add_pos_nonneg {a b : Q} (ha : 0 < a.num) (hb : 0 ≤ b.num) : 0 < (add a b).num := by
  have h1 : 0 < a.num * b.den := Int.mul_pos ha b.hden
  have h2 : 0 ≤ b.num * a.den := Int.mul_nonneg hb (Int.le_of_lt a.hden)
  dsimp [add]
  omega

theorem mul_pos_pos {a b : Q} (ha : 0 < a.num) (hb : 0 < b.num) : 0 < (mul a b).num :=
  Int.mul_pos ha hb

theorem mul_nonneg_nonneg {a b : Q} (ha : 0 ≤ a.num) (hb : 0 ≤ b.num) : 0 ≤ (mul a b).num :=
  Int.mul_nonneg ha hb

end Q

/-- Exact complex rational pair `(re, im)`. -/
structure CQ where
  re : Q
  im : Q

namespace CQ

def zero : CQ := ⟨Q.zero, Q.zero⟩

def eqv (z w : CQ) : Prop := Q.eqv z.re w.re ∧ Q.eqv z.im w.im

instance (z w : CQ) : Decidable (eqv z w) :=
  inferInstanceAs (Decidable (Q.eqv z.re w.re ∧ Q.eqv z.im w.im))

def add (z w : CQ) : CQ := ⟨Q.add z.re w.re, Q.add z.im w.im⟩
def sub (z w : CQ) : CQ := ⟨Q.sub z.re w.re, Q.sub z.im w.im⟩
def neg (z : CQ) : CQ := ⟨Q.neg z.re, Q.neg z.im⟩
def scale (s : Q) (z : CQ) : CQ := ⟨Q.mul s z.re, Q.mul s z.im⟩

def mul (z w : CQ) : CQ :=
  ⟨Q.sub (Q.mul z.re w.re) (Q.mul z.im w.im),
   Q.add (Q.mul z.re w.im) (Q.mul z.im w.re)⟩

/-- Squared Euclidean modulus `|z|² = re² + im²`. -/
def normSq (z : CQ) : Q :=
  Q.add (Q.mul z.re z.re) (Q.mul z.im z.im)

/-- `z̄w + zw̄ = 2·Re(z̄w) = 2·(z.re·w.re + z.im·w.im)`. -/
def realCoupling (z w : CQ) : Q :=
  Q.mul ⟨2, 1, by decide⟩ (Q.add (Q.mul z.re w.re) (Q.mul z.im w.im))

end CQ

/-! ## 2. Specification Constants & Canonical Corridor Fixture -/

def phiRat : Q := ⟨89, 55, by decide⟩
def piRat : Q := ⟨22, 7, by decide⟩
def epsRat : Q := ⟨1, 1000, by decide⟩
def lamRat : Q := ⟨137, 3, by decide⟩
def delRat : Q := ⟨18769, 9, by decide⟩
def alphaRat : Q := ⟨1, 137, by decide⟩

theorem delta_eq_lambda_sq : Q.eqv delRat (Q.mul lamRat lamRat) := by decide

theorem fine_structure_lambda :
    Q.eqv (Q.mul (Q.divPos Q.one lamRat (by decide)) ⟨1, 3, by decide⟩) alphaRat := by decide

theorem fine_structure_delta :
    Q.eqv (Q.divPos ⟨1, 9, by decide⟩ (Q.mul alphaRat alphaRat) (by decide)) delRat := by decide

/-- Scalar corridor `Σ = (ψ + φ)(1 - ε)` (`INVARIANTS.md` §4). -/
def sigmaCorridor (psi phi eps : Q) : Q :=
  Q.mul (Q.add psi phi) (Q.sub Q.one eps)

theorem canonical_sigma_fixture :
    Q.eqv (sigmaCorridor ⟨3, 1, by decide⟩ ⟨5, 1, by decide⟩ ⟨2, 10, by decide⟩)
          ⟨32, 5, by decide⟩ := by decide

/-! ## 3. Φ Operator Invariants & Erratum E3 -/

/-- `Φ(z,w) = (φ / (φ + d)) · (z + w)` parameterized by `d = |z - w| ≥ 0`. -/
def phiEval (z w : CQ) (d : Q) (hd : 0 ≤ d.num) : CQ :=
  let den := Q.add phiRat d
  let hden : 0 < den.num := Q.add_pos_nonneg (by decide) hd
  CQ.scale (Q.divPos phiRat den hden) (CQ.add z w)

/-- Dampening factor `φ / (φ + d)` lies strictly in `(0, 1]` for all `d ≥ 0`,
    and is strictly `< 1` whenever `d > 0`. -/
theorem phi_dampening_bounds (d : Q) (hd : 0 ≤ d.num) :
    let coeff := Q.divPos phiRat (Q.add phiRat d) (Q.add_pos_nonneg (by decide) hd)
    Q.lt Q.zero coeff ∧ Q.le coeff Q.one := by
  intro coeff
  constructor
  · dsimp [coeff, Q.lt, Q.zero, Q.divPos, Q.add, phiRat]
    rw [Int.zero_mul, Int.mul_one]
    exact Int.mul_pos (by decide) (Int.mul_pos (by decide) d.hden)
  · dsimp [coeff, Q.le, Q.one, Q.divPos, Q.add, phiRat]
    have hnn : 0 ≤ d.num * 55 := Int.mul_nonneg hd (by decide)
    have hd_pos : 0 < d.den := d.hden
    -- 89 * (55 * d.den) * 1 ≤ 1 * (55 * (89 * d.den + d.num * 55))
    have h1 : (89 : Int) * (55 * d.den) * 1 ≤ 1 * (55 * (89 * d.den + d.num * 55)) := by
      have hpos55 : 0 ≤ (55 : Int) * (d.num * 55) := Int.mul_nonneg (by decide) hnn
      calc (89 : Int) * (55 * d.den) * 1
          = 55 * (89 * d.den) := by omega
        _ ≤ 55 * (89 * d.den) + 55 * (d.num * 55) := by omega
        _ = 1 * (55 * (89 * d.den + d.num * 55)) := by
            rw [Int.one_mul, Int.mul_add]
    exact h1

/-- Strict dampening `φ / (φ + d) < 1` whenever `d > 0`. -/
theorem phi_dampening_strict (d : Q) (hd : 0 < d.num) :
    Q.lt (Q.divPos phiRat (Q.add phiRat d) (Q.add_pos_pos (by decide) hd)) Q.one := by
  dsimp [Q.lt, Q.one, Q.divPos, Q.add, phiRat]
  have hpos : 0 < d.num * 55 := Int.mul_pos hd (by decide)
  have h55 : 0 < (55 : Int) * (d.num * 55) := Int.mul_pos (by decide) hpos
  calc (89 : Int) * (55 * d.den) * 1
      = 55 * (89 * d.den) := by omega
    _ < 55 * (89 * d.den) + 55 * (d.num * 55) := by omega
    _ = 1 * (55 * (89 * d.den + d.num * 55)) := by rw [Int.one_mul, Int.mul_add]

/-- E3 Negative Control / Counterexample:
    Unconditioned `Φ Thm 4.1` ("`z ≠ w → Φ(z,w) ≠ z + w`") FAILS at `z = (1,1), w = (-1,-1)`:
    `z ≠ w` holds, yet `Φ(z, w) = (0, 0) = z + w`. -/
theorem phi_e3_counterexample (d : Q) (hd : 0 ≤ d.num) :
    let z : CQ := ⟨⟨1, 1, by decide⟩, ⟨1, 1, by decide⟩⟩
    let w : CQ := ⟨⟨-1, 1, by decide⟩, ⟨-1, 1, by decide⟩⟩
    ¬ CQ.eqv z w ∧ CQ.eqv (phiEval z w d hd) (CQ.add z w) := by
  intro z w
  constructor
  · decide
  · dsimp [CQ.eqv, phiEval, CQ.scale, CQ.add, Q.eqv, Q.mul, Q.add, Q.divPos, z, w, phiRat]
    constructor <;> omega

/-- Corrected `Φ Thm 4.1`:
    Adding hypothesis `z + w ≠ 0` restores non-fusionality universally:
    whenever `z + w ≠ 0` and `d > 0`, `Φ(z, w) ≠ z + w`. -/
theorem phi_non_fusional_corrected (z w : CQ) (d : Q) (hd : 0 < d.num)
    (hsum : ¬ CQ.eqv (CQ.add z w) CQ.zero) :
    ¬ CQ.eqv (phiEval z w d (Int.le_of_lt hd)) (CQ.add z w) := by
  intro heqv
  rcases heqv with ⟨hre, him⟩
  -- For any coordinate q with coeff * q = q and coeff < 1, q = 0.
  let s := CQ.add z w
  have zero_of_scale : ∀ (q : Q),
      Q.eqv (Q.mul (Q.divPos phiRat (Q.add phiRat d) (Q.add_pos_pos (by decide) hd)) q) q →
      Q.eqv q Q.zero := by
    intro q hq
    dsimp [Q.eqv, Q.mul, Q.divPos, Q.add, phiRat, Q.zero] at hq ⊢
    -- hq : (89 * (55 * d.den) * q.num) * q.den = q.num * ((55 * (89 * d.den + d.num * 55)) * q.den)
    -- Rewrite RHS - LHS = 55 * 55 * d.num * q.num * q.den = 0.
    have hdiff : (55 * (d.num * 55)) * (q.num * q.den) = 0 := by
      have hL : (89 * (55 * d.den) * q.num) * q.den = (55 * (89 * d.den)) * (q.num * q.den) := by
        ac_rfl
      have hR : q.num * (55 * (89 * d.den + d.num * 55) * q.den)
          = (55 * (89 * d.den) + 55 * (d.num * 55)) * (q.num * q.den) := by
        rw [Int.mul_add]
        ac_rfl
      rw [hL, hR, Int.add_mul] at hq
      omega
    have hc_pos : 0 < (55 : Int) * (d.num * 55) := Int.mul_pos (by decide) (Int.mul_pos hd (by decide))
    have hqd_pos : 0 < q.den := q.hden
    -- Since c > 0 and c * (q.num * q.den) = 0, q.num * q.den = 0, and q.den > 0 -> q.num = 0
    have hqn_qd : q.num * q.den = 0 := by
      rcases Int.mul_eq_zero.mp hdiff with hc0 | hzero
      · omega
      · exact hzero
    rcases Int.mul_eq_zero.mp hqn_qd with hqn0 | hqd0
    · simp [hqn0]
    · omega
  exact hsum ⟨zero_of_scale s.re hre, zero_of_scale s.im him⟩

/-! ## 4. π Operator Algebraic Cancellation (Erratum E4) -/

/-- Exact cancellation at the heart of the proof of `π Thm 4.2`:
    For all `az ≥ 0` and `aw > 0`, `π · (az + aw) / (1 + az / aw) = π · aw`. -/
theorem pi_proof_bound_cancellation (az aw : Q) (haz : 0 ≤ az.num) (haw : 0 < aw.num) :
    let ratio := Q.divPos az aw haw
    let denom := Q.add Q.one ratio
    have hrat : 0 ≤ ratio.num := Int.mul_nonneg haz (Int.le_of_lt aw.hden)
    have hden : 0 < denom.num := Q.add_pos_nonneg (by decide) hrat
    Q.eqv (Q.divPos (Q.mul piRat (Q.add az aw)) denom hden) (Q.mul piRat aw) := by
  intro ratio denom hrat hden
  dsimp [Q.eqv, Q.divPos, Q.mul, Q.add, Q.one, piRat, ratio, denom]
  simp only [Int.one_mul, Int.mul_one]
  have hcomm : az.den * aw.num + az.num * aw.den = az.num * aw.den + aw.num * az.den := by
    rw [Int.add_comm, Int.mul_comm aw.num az.den]
  rw [hcomm]
  ac_rfl

/-- E4 Counterexample (using rational phase approximation `(7069/10000, 7073/10000)`
    matching PDF π Ex 5.1): at `z = 1, w = -1` (`z + w = 0`), printed bound `π|z+w| = 0`,
    whereas `|π(1,-1,4)|² > 0`. -/
theorem pi_e4_printed_bound_fails :
    let z : CQ := ⟨Q.one, Q.zero⟩
    let w : CQ := ⟨⟨-1, 1, by decide⟩, Q.zero⟩
    let spiral : CQ := ⟨⟨7069, 10000, by decide⟩, ⟨7073, 10000, by decide⟩⟩
    let num := CQ.add z (CQ.mul w spiral)
    let piVal := CQ.scale (Q.divPos piRat ⟨2, 1, by decide⟩ (by decide)) num
    CQ.eqv (CQ.add z w) CQ.zero ∧ Q.lt Q.zero (CQ.normSq piVal) := by
  decide

/-! ## 5. ε Operator Regime & Exact Recurrence (Errata E1 & E2) -/

/-- E1: True increment bound `ε·d / (1 + ε·d) < 1` for all `d ≥ 0`. -/
theorem eps_increment_lt_one (d : Q) (hd : 0 ≤ d.num) :
    let ed := Q.mul epsRat d
    let denom := Q.add Q.one ed
    have hden : 0 < denom.num := Q.add_pos_nonneg (by decide) (Q.mul_nonneg_nonneg (by decide) hd)
    Q.lt (Q.divPos ed denom hden) Q.one := by
  intro ed denom hden
  dsimp [Q.lt, Q.divPos, Q.add, Q.mul, Q.one, epsRat, ed, denom]
  have hd_pos : 0 < d.den := d.hden
  have h1000d : 0 < 1000 * d.den := Int.mul_pos (by decide) hd_pos
  have hmul : 1 * d.num * (1 * (1000 * d.den)) = (1000 * d.den) * d.num := by
    simp only [Int.one_mul, Int.mul_assoc, Int.mul_comm]
  have hR : 1 * ((1000 * d.den) * (1 * (1000 * d.den) + 1 * d.num * 1))
      = (1000 * d.den) * (1000 * d.den) + (1000 * d.den) * d.num := by
    simp only [Int.one_mul, Int.mul_one, Int.mul_add]
  have hsq : 0 < (1000 * d.den) * (1000 * d.den) := Int.mul_pos h1000d h1000d
  rw [hmul, hR]
  omega

/-- E1: The PDF's printed `≤ ε` bound holds IF AND ONLY IF `d ≤ 1000/999`. -/
theorem eps_e1_regime_iff (d : Q) (hd : 0 ≤ d.num) :
    let ed := Q.mul epsRat d
    let denom := Q.add Q.one ed
    have hden : 0 < denom.num := Q.add_pos_nonneg (by decide) (Q.mul_nonneg_nonneg (by decide) hd)
    Q.le (Q.divPos ed denom hden) epsRat ↔ Q.le d ⟨1000, 999, by decide⟩ := by
  intro ed denom hden
  dsimp [Q.le, Q.divPos, Q.add, Q.mul, Q.one, epsRat, ed, denom]
  simp only [Int.one_mul, Int.mul_one]
  -- LHS: d.num * (1000 * d.den) * 1000 ≤ 1 * (1000 * d.den * (1000 * d.den + d.num))
  -- Divide out (1000 * d.den) > 0: 1000 * d.num ≤ 1000 * d.den + d.num ↔ 999 * d.num ≤ 1000 * d.den!
  have hk : 0 < 1000 * d.den := Int.mul_pos (by decide) d.hden
  have hL_eq : d.num * (1000 * d.den) * 1000 = (1000 * d.den) * (1000 * d.num) := by
    simp only [Int.mul_comm, Int.mul_left_comm]
  have hR_eq : 1000 * d.den * (1000 * d.den + d.num) = (1000 * d.den) * (1000 * d.den + d.num) := rfl
  rw [hL_eq, hR_eq]
  constructor
  · intro h
    have hsub : 0 ≤ (1000 * d.den) * ((1000 * d.den + d.num) - 1000 * d.num) := by
      rw [Int.mul_sub]; omega
    by_cases hok : d.num * 999 ≤ 1000 * d.den
    · exact hok
    · have hneg' : (1000 * d.den + d.num) - 1000 * d.num < 0 := by omega
      have hmulneg : (1000 * d.den) * ((1000 * d.den + d.num) - 1000 * d.num) < 0 :=
        Int.mul_neg_of_pos_of_neg hk hneg'
      omega
  · intro h
    have hle : 1000 * d.num ≤ 1000 * d.den + d.num := by omega
    exact Int.mul_le_mul_of_nonneg_left hle (Int.le_of_lt hk)

/-- E2: Actual distance contraction factor `(1 + ε·d - ε) / (1 + ε·d)` is strictly
    between `0` and `1` for all `d ≥ 0`. -/
theorem eps_e2_contraction_strict (d : Q) (hd : 0 ≤ d.num) :
    let ed := Q.mul epsRat d
    let num := Q.sub (Q.add Q.one ed) epsRat
    let den := Q.add Q.one ed
    have hden : 0 < den.num := Q.add_pos_nonneg (by decide) (Q.mul_nonneg_nonneg (by decide) hd)
    let factor := Q.divPos num den hden
    Q.lt Q.zero factor ∧ Q.lt factor Q.one := by
  intro ed num den hden factor
  dsimp [factor, Q.lt, Q.zero, Q.one, Q.divPos, Q.sub, Q.add, Q.mul, epsRat, ed, num, den]
  simp only [Int.one_mul, Int.mul_one]
  have hd_pos : 0 < d.den := d.hden
  constructor
  · rw [Int.zero_mul]
    have hpos1 : 0 < (1000 * d.den + d.num) * 1000 - 1000 * d.den := by
      have : 1000 * d.den < (1000 * d.den) * 1000 := by omega
      omega
    have hpos2 : 0 < 1000 * d.den := Int.mul_pos (by decide) hd_pos
    exact Int.mul_pos hpos1 hpos2
  · have hk : 0 < 1000 * d.den := Int.mul_pos (by decide) hd_pos
    have hL : ((1000 * d.den + d.num) * 1000 - 1000 * d.den) * (1000 * d.den)
        = (1000 * d.den) * ((1000 * d.den + d.num) * 1000 - 1000 * d.den) := by ac_rfl
    have hR : 1000 * d.den * 1000 * (1000 * d.den + d.num)
        = (1000 * d.den) * ((1000 * d.den + d.num) * 1000) := by ac_rfl
    rw [hL, hR]
    exact Int.mul_lt_mul_of_pos_left (by omega) hk

/-! ## 6. Λ Operator & Erratum E6 -/

/-- `x * x ≥ 0` for any `Int`. -/
theorem int_sq_nonneg (x : Int) : 0 ≤ x * x := by
  rcases Int.le_total 0 x with h | h
  · exact Int.mul_nonneg h h
  · have hpos : 0 ≤ (-x) * (-x) := Int.mul_nonneg (by omega) (by omega)
    have heq : (-x) * (-x) = x * x := by
      rw [Int.neg_mul, Int.mul_neg, Int.neg_neg]
    rw [← heq]
    exact hpos

/-- `|z|² ≥ 0` for every `z : CQ`. -/
theorem CQ.normSq_nonneg (z : CQ) : 0 ≤ (CQ.normSq z).num := by
  dsimp [CQ.normSq, Q.add, Q.mul]
  have hre : 0 ≤ z.re.num * z.re.num := int_sq_nonneg z.re.num
  have him : 0 ≤ z.im.num * z.im.num := int_sq_nonneg z.im.num
  have h1 : 0 ≤ (z.re.num * z.re.num) * (z.im.den * z.im.den) :=
    Int.mul_nonneg hre (Int.le_of_lt (Int.mul_pos z.im.hden z.im.hden))
  have h2 : 0 ≤ (z.im.num * z.im.num) * (z.re.den * z.re.den) :=
    Int.mul_nonneg him (Int.le_of_lt (Int.mul_pos z.re.hden z.re.hden))
  omega

/-- `Λ(z, w) = Λ · (z̄w + zw̄) / (Λ + |z|² + |w|²)`. -/
def lambdaEval (z w : CQ) : Q :=
  let r2 := Q.add (CQ.normSq z) (CQ.normSq w)
  have hr2 : 0 ≤ r2.num := by
    dsimp [r2, Q.add]
    have h1 := Int.mul_nonneg (CQ.normSq_nonneg z) (Int.le_of_lt (CQ.normSq w).hden)
    have h2 := Int.mul_nonneg (CQ.normSq_nonneg w) (Int.le_of_lt (CQ.normSq z).hden)
    omega
  let den := Q.add lamRat r2
  have hden : 0 < den.num := Q.add_pos_nonneg (by decide) hr2
  Q.divPos (Q.mul lamRat (CQ.realCoupling z w)) den hden

/-- Base comparison term `|2·Re(z̄w)| / (|z|² + |w|²)` when `|z|² + |w|² > 0`. -/
def lambdaBaseRhs (z w : CQ) (hr2 : 0 < (Q.add (CQ.normSq z) (CQ.normSq w)).num) : Q :=
  let num := CQ.realCoupling z w
  let absNum : Q := ⟨if 0 ≤ num.num then num.num else -num.num, num.den, num.hden⟩
  Q.divPos absNum (Q.add (CQ.normSq z) (CQ.normSq w)) hr2

/-- E6 Counterexample 1 (orthogonal states `z = 1, w = i`):
    `z ≠ w`, `2·Re(z̄w) = 0`, and `Λ(1, i) = 0 = |2·Re(z̄w)|/(|z|²+|w|²)`,
    falsifying the strict `>` claim of `Λ Thm 4.1`. -/
theorem lambda_e6_orthogonal_counterexample :
    let z : CQ := ⟨Q.one, Q.zero⟩
    let w : CQ := ⟨Q.zero, Q.one⟩
    ¬ CQ.eqv z w ∧
    Q.eqv (lambdaEval z w) Q.zero ∧
    Q.eqv (lambdaBaseRhs z w (by decide)) Q.zero ∧
    ¬ Q.lt (lambdaBaseRhs z w (by decide)) (lambdaEval z w) := by
  decide

/-- E6 Counterexample 2 (small-norm pair `z = 1/2, w = 1/2`, so `|z|² + |w|² = 1/2 ≤ 137/134`):
    Here `2·Re(z̄w) = 1/2 > 0` and `z` is non-orthogonal, yet `Λ(z,w) = 137/277 < 1 = RHS`. -/
theorem lambda_e6_small_modulus_counterexample :
    let z : CQ := ⟨⟨1, 2, by decide⟩, Q.zero⟩
    let w : CQ := ⟨⟨1, 2, by decide⟩, Q.zero⟩
    Q.lt (lambdaEval z w) (lambdaBaseRhs z w (by decide)) := by
  decide

/-- E6 Exact Threshold Theorem:
    For any positive `r2 = |z|² + |w|² > 0`, the amplification factor satisfies
    `Λ / (Λ + r2) > 1 / r2 ↔ r2 > 137 / 134`. -/
theorem lambda_e6_threshold_iff (r2 : Q) (hr2 : 0 < r2.num) :
    let denom := Q.add lamRat r2
    have hden : 0 < denom.num := Q.add_pos_nonneg (by decide) (Int.le_of_lt hr2)
    Q.lt (Q.divPos Q.one r2 hr2) (Q.divPos lamRat denom hden) ↔
    Q.lt ⟨137, 134, by decide⟩ r2 := by
  intro denom hden
  dsimp [Q.lt, Q.divPos, Q.add, Q.one, lamRat, denom]
  simp only [Int.one_mul]
  have hk : 0 < 3 * r2.den := Int.mul_pos (by decide) r2.hden
  have hL : r2.den * (3 * (137 * r2.den + r2.num * 3))
      = (3 * r2.den) * (137 * r2.den + r2.num * 3) := by ac_rfl
  have hR : 137 * (3 * r2.den) * r2.num
      = (3 * r2.den) * (137 * r2.num) := by ac_rfl
  rw [hL, hR]
  constructor
  · intro h
    have hsub : 0 < (3 * r2.den) * (137 * r2.num - (137 * r2.den + r2.num * 3)) := by
      rw [Int.mul_sub]; omega
    by_cases hlt : 137 * r2.den < r2.num * 134
    · exact hlt
    · have hle' : 137 * r2.num - (137 * r2.den + r2.num * 3) ≤ 0 := by omega
      have : (3 * r2.den) * (137 * r2.num - (137 * r2.den + r2.num * 3)) ≤ 0 :=
        Int.mul_nonpos_of_nonneg_of_nonpos (Int.le_of_lt hk) hle'
      omega
  · intro h
    have hlt : 137 * r2.den + r2.num * 3 < 137 * r2.num := by omega
    exact Int.mul_lt_mul_of_pos_left hlt hk

/-! ## 7. Δ Operator Cancellation & Universal Amplification (Erratum E7) -/

/-- `Δ(z,w) = Δ · (z·w) / (Δ + Λ·d)` from Definition 3.1 (`Δ = Λ²`). -/
def deltaEval (z w : CQ) (d : Q) (hd : 0 ≤ d.num) : CQ :=
  let ld := Q.mul lamRat d
  have hld : 0 ≤ ld.num := Q.mul_nonneg_nonneg (by decide) hd
  let den := Q.add delRat ld
  have hden : 0 < den.num := Q.add_pos_nonneg (by decide) hld
  CQ.scale (Q.divPos delRat den hden) (CQ.mul z w)

/-- Simplified form `137 · (z·w) / (137 + 3·d)` after cancelling `Λ = 137/3`. -/
def deltaSimple (z w : CQ) (d : Q) (hd : 0 ≤ d.num) : CQ :=
  let den := Q.add ⟨137, 1, by decide⟩ (Q.mul ⟨3, 1, by decide⟩ d)
  have hden : 0 < den.num := Q.add_pos_nonneg (by decide) (Q.mul_nonneg_nonneg (by decide) hd)
  CQ.scale (Q.divPos ⟨137, 1, by decide⟩ den hden) (CQ.mul z w)

/-- E7 Exact Algebraic Cancellation:
    For ALL `z, w : CQ` and ALL `d ≥ 0`, `Δ(z, w) = 137·z·w / (137 + 3·d)`. -/
theorem delta_e7_simplifies_exact (z w : CQ) (d : Q) (hd : 0 ≤ d.num) :
    CQ.eqv (deltaEval z w d hd) (deltaSimple z w d hd) := by
  have hscalar : Q.eqv
      (Q.divPos delRat (Q.add delRat (Q.mul lamRat d))
        (Q.add_pos_nonneg (by decide) (Q.mul_nonneg_nonneg (by decide) hd)))
      (Q.divPos ⟨137, 1, by decide⟩ (Q.add ⟨137, 1, by decide⟩ (Q.mul ⟨3, 1, by decide⟩ d))
        (Q.add_pos_nonneg (by decide) (Q.mul_nonneg_nonneg (by decide) hd))) := by
    dsimp [Q.eqv, Q.divPos, Q.add, Q.mul, delRat, lamRat]
    simp only [Int.one_mul, Int.mul_one]
    have h1 : (18769 : Int) = 137 * 137 := by decide
    rw [h1, Int.mul_add, Int.mul_add, Int.mul_add]
    have ht1 : 137 * 137 * (9 * (3 * d.den)) * (137 * d.den)
        = 137 * d.den * (9 * (137 * 137 * (3 * d.den))) := by ac_rfl
    have ht2 : 137 * 137 * (9 * (3 * d.den)) * (3 * d.num)
        = 137 * d.den * (9 * (137 * d.num * 9)) := by
      have h9 : (9 : Int) = 3 * 3 := by decide
      rw [h9]
      ac_rfl
    rw [ht1, ht2]
  have scale_eqv : ∀ a b c : Q, Q.eqv a b → Q.eqv (Q.mul a c) (Q.mul b c) := by
    intro a b c h
    dsimp [Q.eqv, Q.mul] at h ⊢
    have hL : (a.num * c.num) * (b.den * c.den) = (a.num * b.den) * (c.num * c.den) := by ac_rfl
    have hR : (b.num * c.num) * (a.den * c.den) = (b.num * a.den) * (c.num * c.den) := by ac_rfl
    rw [hL, hR, h]
  dsimp [CQ.eqv, deltaEval, deltaSimple, CQ.scale]
  exact ⟨scale_eqv _ _ _ hscalar, scale_eqv _ _ _ hscalar⟩

/-- E7 Universal Amplification Inequality:
    For ALL `d > 0` (regardless of whether `|z|, |w| < √Λ`),
    `137 / (137 + 3·d) > 1 / (1 + d)`. -/
theorem delta_e7_universal_amplification (d : Q) (hd : 0 < d.num) :
    let lhs := Q.divPos Q.one (Q.add Q.one d) (Q.add_pos_pos (by decide) hd)
    let denR := Q.add ⟨137, 1, by decide⟩ (Q.mul ⟨3, 1, by decide⟩ d)
    let rhs := Q.divPos ⟨137, 1, by decide⟩ denR
      (Q.add_pos_pos (by decide) (Q.mul_pos_pos (by decide) hd))
    Q.lt lhs rhs := by
  intro lhs denR rhs
  dsimp [lhs, rhs, denR, Q.lt, Q.divPos, Q.add, Q.mul, Q.one]
  simp only [Int.one_mul, Int.mul_one]
  have hd_pos : 0 < d.den := d.hden
  have hL : d.den * (137 * d.den + 3 * d.num)
      = 137 * (d.den * d.den) + 3 * (d.den * d.num) := by
    have ht1 : d.den * (137 * d.den) = 137 * (d.den * d.den) := by ac_rfl
    have ht2 : d.den * (3 * d.num) = 3 * (d.den * d.num) := by ac_rfl
    rw [Int.mul_add, ht1, ht2]
  have hR : 137 * d.den * (d.den + d.num)
      = 137 * (d.den * d.den) + 137 * (d.den * d.num) := by
    have ht1 : 137 * d.den * d.den = 137 * (d.den * d.den) := by ac_rfl
    have ht2 : 137 * d.den * d.num = 137 * (d.den * d.num) := by ac_rfl
    rw [Int.mul_add, ht1, ht2]
  have hdn : 0 < d.den * d.num := Int.mul_pos hd_pos hd
  rw [hL, hR]
  omega

/-- E7 Negative Control: outside the PDF's claimed `|z|, |w| < √Λ` regime
    (e.g., `z = 10, w = 20`, so `|z|, |w| > √(137/3) ≈ 6.76` and `d = 10`),
    amplification `137 / (137 + 3·10) > 1 / (1 + 10)` STILL holds strictly! -/
theorem delta_e7_holds_outside_sqrt_lambda :
    let d : Q := ⟨10, 1, by decide⟩
    let lhs := Q.divPos Q.one (Q.add Q.one d) (by decide)
    let rhs := Q.divPos ⟨137, 1, by decide⟩ (Q.add ⟨137, 1, by decide⟩ (Q.mul ⟨3, 1, by decide⟩ d)) (by decide)
    Q.lt lhs rhs := by
  decide

/-! ## 8. Ω Categorical Boundary Invariant (Ω Thm 3.2) & Operator Partition -/

inductive Operator where
  | Phi | Pi | Eps | Lam | Del | Psi
  | Omega | Xi | Gamma | SigmaCat | Zeta | OmegaSmall | Tau | Rho | DeltaSmall | Theta | DepthN | Chi
  deriving DecidableEq, Repr

def isNumerical : Operator → Bool
  | .Phi | .Pi | .Eps | .Lam | .Del | .Psi => true
  | _ => false

def isCategorical (op : Operator) : Bool := !(isNumerical op)

/-- Error codes matching `om/` (`1000001` = CategoricalBoundaryError, `1000002` = PiZeroWError). -/
inductive EvalResult where
  | value (out : CQ)
  | refused (code : Nat)

/-- Minimal deterministic dispatch semantics for boundary proofs. -/
def evalBoundary (op : Operator) (z w : CQ) : EvalResult :=
  if isCategorical op then .refused 1000001
  else match op with
    | .Pi => if w.re.num = 0 ∧ w.im.num = 0 then .refused 1000002 else .value z
    | _ => .value z

theorem partition_complete_and_disjoint (op : Operator) :
    (isNumerical op = true ∧ isCategorical op = false) ∨
    (isNumerical op = false ∧ isCategorical op = true) := by
  cases op <;> simp [isNumerical, isCategorical]

/-- Ω Theorem 3.2: `Ω` ALWAYS refuses numerical evaluation with code `1000001`. -/
theorem omega_always_refuses (z w : CQ) :
    evalBoundary .Omega z w = .refused 1000001 := rfl

theorem all_categoricals_refuse (op : Operator) (z w : CQ) (h : isCategorical op = true) :
    evalBoundary op z w = .refused 1000001 := by
  simp [evalBoundary, h]

/-- `π` Theorem 3.2: `π(z, 0)` ALWAYS refuses with code `1000002`. -/
theorem pi_zero_w_refuses (z : CQ) :
    evalBoundary .Pi z CQ.zero = .refused 1000002 := by
  simp [evalBoundary, isCategorical, isNumerical, CQ.zero, Q.zero]

/-! ## 9. ζ Cycle Detection Invariant (`phi_pi_e_interpreter.py::_zeta_recurrence`) -/

/-- Rounded register signature `(round(re, 1e-6), round(im, 1e-6))` as `Int × Int`. -/
abbrev Sig := Int × Int

def zetaLookupRev : List Sig → Sig → Nat → Nat
  | [], _, _ => 0
  | h :: t, sig, back => if h == sig then back else zetaLookupRev t sig (back + 1)

def zetaStep (hist : List Sig) (sig : Sig) : Nat × List Sig :=
  (zetaLookupRev hist.reverse sig 1, hist ++ [sig])

def flatCounterDetects (hist : List Sig) (sig : Sig) : Bool :=
  match hist.getLast? with
  | some prev => prev == sig
  | none => false

theorem zetaLookupRev_pos_of_mem (l : List Sig) (sig : Sig) (back : Nat)
    (hback : 1 ≤ back) (hmem : sig ∈ l) :
    back ≤ zetaLookupRev l sig back ∧ zetaLookupRev l sig back < back + l.length := by
  induction l generalizing back with
  | nil => simp at hmem
  | cons x xs ih =>
    dsimp [zetaLookupRev]
    by_cases hxs : x = sig
    · subst hxs
      simp
    · have hbeq : (x == sig) = false := beq_false_of_ne hxs
      rw [hbeq]
      simp only [Bool.false_eq_true, ↓reduceIte]
      have hmem' : sig ∈ xs := by
        rcases List.mem_cons.mp hmem with rfl | h2
        · exact absurd rfl hxs
        · exact h2
      have hrec := ih (back + 1) (by omega) hmem'
      omega

theorem zetaLookupRev_zero_of_not_mem (l : List Sig) (sig : Sig) (back : Nat)
    (hnot : sig ∉ l) :
    zetaLookupRev l sig back = 0 := by
  induction l generalizing back with
  | nil => rfl
  | cons x xs ih =>
    dsimp [zetaLookupRev]
    have hne : x ≠ sig := fun h => hnot (by simp [h])
    have hbeq : (x == sig) = false := beq_false_of_ne hne
    rw [hbeq]
    simp only [Bool.false_eq_true, ↓reduceIte]
    exact ih (back + 1) (fun h => hnot (by simp [h]))

/-- `ζ` returns `0` iff the signature has never appeared in history;
    otherwise it returns exact lookback depth `1 ≤ d ≤ hist.length`. -/
theorem zeta_first_sight_zero (hist : List Sig) (sig : Sig) (hnot : sig ∉ hist) :
    (zetaStep hist sig).1 = 0 := by
  dsimp [zetaStep]
  exact zetaLookupRev_zero_of_not_mem hist.reverse sig 1 (by simpa [List.mem_reverse] using hnot)

theorem zeta_detects_recurrence (hist : List Sig) (sig : Sig) (hmem : sig ∈ hist) :
    1 ≤ (zetaStep hist sig).1 ∧ (zetaStep hist sig).1 ≤ hist.length := by
  dsimp [zetaStep]
  have hrev : sig ∈ hist.reverse := by simpa [List.mem_reverse] using hmem
  have h := zetaLookupRev_pos_of_mem hist.reverse sig 1 (by omega) hrev
  rw [List.length_reverse] at h
  omega

theorem zeta_detects_iff_mem (hist : List Sig) (sig : Sig) :
    0 < (zetaStep hist sig).1 ↔ sig ∈ hist := by
  constructor
  · intro hpos
    cases Decidable.em (sig ∈ hist) with
    | inl hmem => exact hmem
    | inr hnot =>
      have h0 := zeta_first_sight_zero hist sig hnot
      omega
  · intro hmem
    have h := zeta_detects_recurrence hist sig hmem
    omega

/-- Concrete falsifier matching `TestZetaRecurrence::test_falsifier_flat_counting_would_miss_it`:
    In a 3-cycle `[(1,0), (2,0), (3,0)]` returning to `(1,0)`, a flat consecutive-equality
    counter misses the loop (`false`), while `ζ` detects exact cycle distance `3`. -/
theorem zeta_detects_period3_flat_misses :
    let hist : List Sig := [(1, 0), (2, 0), (3, 0)]
    let next : Sig := (1, 0)
    (zetaStep hist next).1 = 3 ∧ flatCounterDetects hist next = false := by
  decide

/-! ## 10. Governance Connectives (`|`, `[]`, `->`, `=`) & Negative Controls -/

/-- `|` Orthogonality: disjoint sector IDs never share a memory cell. -/
def sectorDisjoint (a b : List Nat) : Bool :=
  a.all (fun x => !b.contains x)

theorem orthogonal_sectors_no_overlap (a b : List Nat) (h : sectorDisjoint a b = true) :
    ∀ x, x ∈ a → x ∉ b := by
  intro x hxa hxb
  dsimp [sectorDisjoint] at h
  rw [List.all_eq_true] at h
  have hx := h x hxa
  simp at hx
  exact absurd hxb hx

/-- `[]` Bounded Loop Ceiling: admitted recursion step never exceeds `maxDepth`. -/
def admitLoopStep (depth maxDepth : Nat) : Option Nat :=
  if depth < maxDepth then some (depth + 1) else none

theorem loop_step_preserves_ceiling (depth maxDepth next : Nat)
    (h : admitLoopStep depth maxDepth = some next) :
    next ≤ maxDepth := by
  dsimp [admitLoopStep] at h
  split at h
  · injection h with hnext
    omega
  · cases h

/-- `->` Non-Cyclic Progression: strict rank ordering forbids self-cycles of any positive length. -/
inductive RankedReach (rank : Nat → Nat) : Nat → Nat → Prop where
  | step {a b : Nat} (h : rank a < rank b) : RankedReach rank a b
  | trans {a b c : Nat} (h1 : RankedReach rank a b) (h2 : RankedReach rank b c) : RankedReach rank a c

theorem ranked_reach_strict (rank : Nat → Nat) {a b : Nat} (h : RankedReach rank a b) :
    rank a < rank b := by
  induction h with
  | step hlt => exact hlt
  | trans _ _ ih1 ih2 => omega

theorem arrow_flow_acyclic (rank : Nat → Nat) (x : Nat) :
    ¬ RankedReach rank x x := by
  intro h
  have hlt := ranked_reach_strict rank h
  omega

/-- `=` Stabilization Lock: once `locked = true`, overrides (`Delta`, `Xi`, `Pi`) are blocked
    and the state remains locked and invariant. -/
structure LockState where
  val : Q
  locked : Bool

def applyPostLock (s : LockState) (op : Operator) (newVal : Q) : EvalResult × LockState :=
  if s.locked then
    match op with
    | .Del | .Xi | .Pi => (.refused 1000003, s)
    | _ => (.value ⟨s.val, Q.zero⟩, s)
  else
    (.value ⟨newVal, Q.zero⟩, { val := newVal, locked := (op == .Phi) })

theorem lock_blocks_overrides (s : LockState) (op : Operator) (newVal : Q)
    (hlock : s.locked = true) (hov : op = .Del ∨ op = .Xi ∨ op = .Pi) :
    (applyPostLock s op newVal).1 = .refused 1000003 ∧
    (applyPostLock s op newVal).2 = s := by
  rcases hov with rfl | rfl | rfl <;> simp [applyPostLock, hlock]

/-! ### Negative Controls (verifying none of our safety theorems are vacuous) -/

/-- Negative control 1: A broken evaluator returning numeric `0` for `Ω`
    violates `omega_always_refuses`. -/
def brokenEvalOmegaZero (op : Operator) (z _w : CQ) : EvalResult :=
  match op with
  | .Omega => .value CQ.zero
  | _ => .value z

theorem negative_control_broken_omega_fails :
    ∃ z w, brokenEvalOmegaZero .Omega z w ≠ .refused 1000001 := by
  refine ⟨CQ.zero, CQ.zero, ?_⟩
  intro h
  cases h

/-- Negative control 2: A deliberately buggy `ζ` that uses consecutive equality misses
    a period-2 alternating cycle `[a, b, a]`. -/
theorem negative_control_flat_misses_oscillation :
    let hist : List Sig := [(10, 0), (20, 0)]
    let next : Sig := (10, 0)
    flatCounterDetects hist next = false ∧ (zetaStep hist next).1 = 2 := by
  decide

end HarmoniaProof

/-! ## Axiom Audits (every theorem must depend only on `[]` or a subset of `[propext, Classical.choice, Quot.sound]`) -/

#print axioms HarmoniaProof.delta_eq_lambda_sq
#print axioms HarmoniaProof.fine_structure_lambda
#print axioms HarmoniaProof.fine_structure_delta
#print axioms HarmoniaProof.canonical_sigma_fixture
#print axioms HarmoniaProof.phi_dampening_bounds
#print axioms HarmoniaProof.phi_dampening_strict
#print axioms HarmoniaProof.phi_e3_counterexample
#print axioms HarmoniaProof.phi_non_fusional_corrected
#print axioms HarmoniaProof.pi_proof_bound_cancellation
#print axioms HarmoniaProof.pi_e4_printed_bound_fails
#print axioms HarmoniaProof.eps_increment_lt_one
#print axioms HarmoniaProof.eps_e1_regime_iff
#print axioms HarmoniaProof.eps_e2_contraction_strict
#print axioms HarmoniaProof.lambda_e6_orthogonal_counterexample
#print axioms HarmoniaProof.lambda_e6_small_modulus_counterexample
#print axioms HarmoniaProof.lambda_e6_threshold_iff
#print axioms HarmoniaProof.delta_e7_simplifies_exact
#print axioms HarmoniaProof.delta_e7_universal_amplification
#print axioms HarmoniaProof.delta_e7_holds_outside_sqrt_lambda
#print axioms HarmoniaProof.partition_complete_and_disjoint
#print axioms HarmoniaProof.omega_always_refuses
#print axioms HarmoniaProof.all_categoricals_refuse
#print axioms HarmoniaProof.pi_zero_w_refuses
#print axioms HarmoniaProof.zeta_first_sight_zero
#print axioms HarmoniaProof.zeta_detects_recurrence
#print axioms HarmoniaProof.zeta_detects_iff_mem
#print axioms HarmoniaProof.zeta_detects_period3_flat_misses
#print axioms HarmoniaProof.orthogonal_sectors_no_overlap
#print axioms HarmoniaProof.loop_step_preserves_ceiling
#print axioms HarmoniaProof.arrow_flow_acyclic
#print axioms HarmoniaProof.lock_blocks_overrides
#print axioms HarmoniaProof.negative_control_broken_omega_fails
#print axioms HarmoniaProof.negative_control_flat_misses_oscillation

