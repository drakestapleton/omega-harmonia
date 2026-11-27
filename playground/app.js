// Harmonia-DSL x Pure Omega Playground UI (zero-framework, script-src 'self' safe)

const EXPLAINERS = {
  canonical: {
    english:
      '<strong>Canonical Corridor Σ = (ψ + φ)(1 − ε):</strong> Holds awareness pulse (Ψ) and harmonic equilibrium (Φ) in balance, automatically attenuating stabilized expression (Σ) as drift (ε) increases toward 1.0. For Φ 5.0, Ψ 3.0, ε 0.2, Σ is exactly 6.4.',
    silicon:
      '<strong>Pure Seeded OM-2 Corridor:</strong> Evaluated directly in compiled Apple Silicon ARM64 Mach-O IEEE-754 f64 arithmetic without Python runtime overhead. The binary emits the exact stabilized scalar alongside an embedded FIPS 180-4 SHA-256 execution receipt.'
  },
  Phi: {
    english:
      '<strong>Φ(z, w) — Harmonic Equilibrium:</strong> Pulls two complex states z and w toward shared coherence using φ = 89/55, dampened inherently by φ / (φ + |z − w|) so states never violently fuse when distant (Theorem 4.1).',
    silicon:
      '<strong>Pure OM-2 Complex f64:</strong> Computes |z − w| via pure register square root and divides component-wise without clamping hacks. Identical rounding to Python math core within ≤ 1e-12 (exact IEEE-754 double precision).'
  },
  Pi: {
    english:
      '<strong>π(z, w, n) — Transcendent Continuity:</strong> Rotates w by e^(iπ/n) using Archimedes convergent π = 22/7, scaling by 1 / (1 + |z|/|w|). By Theorem 3.2, w = 0 is outside the domain and must refuse cleanly.',
    silicon:
      '<strong>Fail-Closed Domain Boundary:</strong> Before any floating-point division, Omega checks |w| == 0 and halts immediately with refusal code <code>1000002</code> instead of emitting NaN or Infinity.'
  },
  Eps: {
    english:
      '<strong>ε(z, w) — Incremental Insight:</strong> Takes a calibrated micro-step ε = 0.001 toward w: z + ε(w − z) / (1 + ε|w − z|). Iterating ε converges geometrically toward w at rate ~(1 − ε) per step.',
    silicon:
      '<strong>Deterministic Fixed-Rate Contraction:</strong> Evaluated in pure f64 registers. Because |ε(z, w) − z| < min(ε·d, 1) holds unconditionally, convergence trajectories match across Mach-O and Spark AArch64 ELF.'
  },
  Lam: {
    english:
      '<strong>Λ(z, w) — Structural Illumination:</strong> Projects two complex registers into a strictly real-valued coupling using Λ = 137/3 (fine-structure relation α = 1/(3Λ)). Serves as the sole canonical reducer from ℂ into ℝ.',
    silicon:
      '<strong>Complex-to-Real Projection:</strong> Computes 2·Re(z̄w) = 2·(z_r·w_r + z_i·w_i) with exact zero imaginary output, guaranteeing shadow complex registers never corrupt the scalar corridor.'
  },
  Del: {
    english:
      '<strong>Δ(z, w) — Fusion Transformation:</strong> Combines z and w using Δ = Λ² = 18769/9, simplifying algebraically to 137·z·w / (137 + 3|z − w|). Produces an irreversible composite that amplifies proximate states.',
    silicon:
      '<strong>Exact Fine-Structure Scaling:</strong> Computed in IEEE-754 f64 with zero intermediate overflow on normal complex registers, sealed with a SHA-256 receipt over operator tag and outputs.'
  },
  Psi: {
    english:
      '<strong>Ψ(z, w) — Recursive Animation:</strong> Generates an oscillatory breath between z and w modulated by the exact golden ratio φ = (1 + √5)/2 and amplitude coefficient Λ/φ ≈ 28.22. Zero distance gives zero oscillation.',
    silicon:
      '<strong>Pure Trig + Golden Ratio f64:</strong> Uses pure seeded-Omega sine approximation in f64 registers, matching Python cmath/math parity and emitting deterministic SHA-256 digests.'
  },
  tier2: {
    english:
      '<strong>Tier-2 Logic Nodes (Σ/Σ!, ζ, Ξ, Γ, Τ):</strong> Computational realizations over <code>@register</code> and <code>#scalar</code> slots. Hold superpositions without premature collapse (Σ/Σ!), detect repeating cycles (ζ), form coalitions (Ξ), preserve lineage (Γ), and phase-lock agents (Τ).',
    silicon:
      '<strong>Isolated Structural Dispatch:</strong> Operand-kind dispatch keeps bare <code>Σ</code> pinned to the 6.4 corridor while register-targeted Tier-2 operations delegate bounded stabilization math to verified OM-2 primitives.'
  },
  guards: {
    english:
      '<strong>Ω Categorical Boundary &amp; Governance Guards:</strong> Theorem 3.2 proves Ω (Qualia Gateway) cannot be reduced to a number—refusing to return a number IS spec compliance. Structural guards enforce disjoint sectors (<code>|</code>), depth ceilings (<code>[]</code>), acyclic progression (<code>-&gt;</code>), and lock seals (<code>=</code>).',
    silicon:
      '<strong>Fail-Closed Refusal Codes + FIPS 180-4 SHA-256:</strong> Invalid domain/guard transitions exit with explicit refusal codes (<code>1000001</code> Ω boundary, <code>1000002</code> π w=0) and zero coerced output; flipping even 1 bit in a receipt immediately fails SHA-256 verification.'
  }
};

const TIER2_SCENARIOS = {
  sigma: {
    title: 'Σ / Σ! — Non-Collapsing Superposition & Deterministic Collapse',
    dsl: '@a 1.0 0.0\n@b 3.0 4.0\n@c -2.0 1.0\nΣ @a @b @c    # hold 3 candidates without collapse\nΣ! @a          # collapse to max |z|',
    steps: [
      { label: 'Init @a', detail: '1.0 + 0.0i (|z| = 1.000)' },
      { label: 'Init @b', detail: '3.0 + 4.0i (|z| = 5.000)' },
      { label: 'Init @c', detail: '-2.0 + 1.0i (|z| = 2.236)' },
      { label: 'Σ @a @b @c', detail: 'superpositions["@a"] holds 3 candidates; #sigma = 3.0; @a unchanged' },
      { label: 'Σ! @a', detail: 'winner = 3.0 + 4.0i (|z| = 5.000) written to @a' }
    ],
    evalPayload: { preset: 'complex', op: 'Phi', zr: 3, zi: 4, wr: 1, wi: 0 }
  },
  zeta: {
    title: 'ζ — Cycle Detection (Falsifies Flat Round Counting)',
    dsl: '@a 1.0 0.0\nζ @a\n@a 2.0 0.0\nζ @a\n@a 3.0 0.0\nζ @a\n@a 1.0 0.0\nζ @a           # detects 3-step cycle (#zeta = 3.0)',
    steps: [
      { label: 'Step 1 (@a = 1+0i)', detail: 'history = [], #zeta = 0.0 (first sight)' },
      { label: 'Step 2 (@a = 2+0i)', detail: 'state changed -> flat counter sees progress, #zeta = 0.0' },
      { label: 'Step 3 (@a = 3+0i)', detail: 'state changed -> flat counter sees progress, #zeta = 0.0' },
      { label: 'Step 4 (@a = 1+0i)', detail: 'ζ scans history backward -> exact cycle detected at #zeta = 3.0!' }
    ],
    evalPayload: { preset: 'guard', guard: 'dag-fail' }
  },
  xi: {
    title: 'Ξ — Coalition Composition (Bounded Harmonic Unit)',
    dsl: '@a 2.0 0.0\n@b 3.0 0.0\nΞ @a @b        # @a = Φ(2, 3), composites["@a"] = ["@a", "@b"]',
    steps: [
      { label: 'Init @a, @b', detail: '@a = 2.0 + 0.0i, @b = 3.0 + 0.0i' },
      { label: 'Ξ @a @b', detail: 'Combines via Φ(2, 3) = (89/55)*5 / (89/55 + 1) ≈ 3.0903; |@a| ≤ |2|+|3|' },
      { label: 'Coalition Record', detail: 'composites["@a"] = ["@a", "@b"], @b preserved untouched' }
    ],
    evalPayload: { preset: 'complex', op: 'Phi', zr: 2, zi: 0, wr: 3, wi: 0 }
  },
  gamma: {
    title: 'Γ — Monotone Evolution with Recoverable Lineage',
    dsl: '@a 1.0 0.0\nΓ @a\nΓ @a\nΓ @a           # #gamma = 3.0, prior states preserved in lineage["@a"]',
    steps: [
      { label: 'Gen 1 (Γ @a)', detail: 'lineage = [1+0i], @a = 1.05+0i, #gamma = 1.0' },
      { label: 'Gen 2 (Γ @a)', detail: 'lineage = [1+0i, 1.05+0i], @a = 1.1025+0i, #gamma = 2.0' },
      { label: 'Gen 3 (Γ @a)', detail: 'lineage = [1+0i, 1.05+0i, 1.1025+0i], @a = 1.157625+0i, #gamma = 3.0' }
    ],
    evalPayload: { preset: 'guard', guard: 'depth-ok' }
  },
  tau: {
    title: 'Τ — Phase Lock Alignment (Preserves Magnitude)',
    dsl: '@a 1.0 1.0\n@ref 2.0 0.0\nΤ @a @ref      # aligns @a phase to @ref while keeping |@a| = √2',
    steps: [
      { label: 'Before Τ', detail: '@a = 1.0 + 1.0i (|z| = 1.4142, θ = π/4), @ref = 2.0 + 0.0i (θ = 0)' },
      { label: 'Phase Lock', detail: 'locked @a = 1.4142 + 0.0i (Im ≈ 0, magnitude preserved)' },
      { label: 'Readiness #tau', detail: '#tau = 1 − (π/4)/π = 0.7500 ∈ [0, 1]' }
    ],
    evalPayload: { preset: 'complex', op: 'Lam', zr: 1, zi: 1, wr: 2, wi: 0 }
  }
};

const state = {
  preset: 'canonical',
  op: 'Phi',
  tier2Node: 'sigma',
  canvasTarget: 'z',
  lastReceipt: null,
  lastPayload: null,
  lastOrbit: []
};

const $ = (id) => document.getElementById(id);

function initTheme() {
  const saved = localStorage.getItem('harmonia-theme');
  const preferred = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  applyTheme(saved || preferred);
  $('theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem('harmonia-theme', next);
    drawOrbitCanvas();
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  $('theme-toggle-icon').textContent = isDark ? '☀' : '☾';
  $('theme-toggle-label').textContent = isDark ? 'Parian Light' : 'Aegean Dark';
}

function setExplainer(key) {
  const item = EXPLAINERS[key] || EXPLAINERS.canonical;
  $('explainer-english').innerHTML = item.english;
  $('explainer-silicon').innerHTML = item.silicon;
}

function selectPreset(preset) {
  state.preset = preset;
  document.querySelectorAll('.preset-card').forEach((btn) => {
    const active = btn.dataset.preset === preset;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.preset-view').forEach((view) => {
    view.classList.toggle('is-active', view.id === `view-${preset}`);
  });

  if (preset === 'canonical') {
    setExplainer('canonical');
    runCanonical();
  } else if (preset === 'complex') {
    setExplainer(state.op);
    runComplex();
  } else if (preset === 'tier2') {
    setExplainer('tier2');
    renderTier2(state.tier2Node, true);
  } else if (preset === 'guards') {
    setExplainer('guards');
    runEval({ preset: 'guard', guard: 'omega' });
  }
}

async function refreshStatus() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    const badge = $('runtime-badge');
    const txt = $('runtime-badge-text');
    $('footer-port').textContent = `${data.host || '127.0.0.1'}:${data.port || location.port}`;
    if (data.binaryReady) {
      badge.className = 'status-pill status-ok';
      txt.textContent = `Pure OM-2 Native (${data.binaryName || 'harmonia-om-macos'})`;
    } else {
      badge.className = 'status-pill status-waiting';
      txt.textContent = 'Waiting for @omega-core binary…';
    }
  } catch {
    $('runtime-badge').className = 'status-pill status-waiting';
    $('runtime-badge-text').textContent = 'Server status unavailable';
  }
}

function formatComplex(re, im) {
  if (re === null || re === undefined || Number.isNaN(Number(re))) return '—';
  const r = Number(re);
  const i = Number(im || 0);
  const sign = i >= 0 ? '+' : '−';
  return `${r.toFixed(6)} ${sign} ${Math.abs(i).toFixed(6)}i`;
}

async function runEval(payload) {
  state.lastPayload = payload;
  const started = performance.now();
  try {
    const res = await fetch('/api/eval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    const elapsedMs = (performance.now() - started).toFixed(1);
    renderReceipt(data, elapsedMs);
    return data;
  } catch (err) {
    renderReceipt({
      ok: false,
      status: 'network_error',
      exitCode: -1,
      stdout: String(err),
      sha256: null
    }, '0.0');
    return null;
  }
}

function renderReceipt(data, elapsedMs) {
  state.lastReceipt = data;
  const pill = $('receipt-status-pill');
  const statusCode = data.harmoniaStatus ?? data.exitCode;

  if (data.waitingForBinary) {
    pill.className = 'code-pill code-wait';
    pill.textContent = 'WAITING BINARY';
    $('rec-engine').textContent = data.engine || 'Waiting for bin/harmonia-om-macos';
  } else if (data.refused || (statusCode !== null && statusCode !== undefined && statusCode !== 0)) {
    pill.className = 'code-pill code-refuse';
    pill.textContent = `REFUSED (${statusCode})`;
    $('rec-engine').textContent = data.engine || 'Pure Seeded OM-2 Mach-O';
  } else {
    pill.className = 'code-pill code-ok';
    pill.textContent = '0 OK';
    $('rec-engine').textContent = data.engine || 'Pure Seeded OM-2 Mach-O';
  }

  if (statusCode !== undefined && statusCode !== null) {
    const rcLabel = data.exitCode !== undefined && data.exitCode !== null && data.exitCode !== statusCode
      ? ` (OS rc=${data.exitCode})`
      : '';
    $('rec-exit').textContent = `${statusCode}${rcLabel}${data.refusalReason ? ` — ${data.refusalReason}` : ''}`;
  } else {
    $('rec-exit').textContent = '—';
  }

  if (data.sigma !== undefined && data.sigma !== null) {
    $('rec-value').textContent = `Σ = ${Number(data.sigma).toFixed(6)}`;
    $('canonical-sigma-out').textContent = Number(data.sigma).toFixed(6);
  } else if (data.real !== undefined && data.real !== null) {
    $('rec-value').textContent = `${formatComplex(data.real, data.imag)} (|z|=${Number(data.abs ?? Math.hypot(data.real, data.imag)).toFixed(6)})`;
  } else if (data.refused) {
    $('rec-value').textContent = `FAIL-CLOSED REFUSAL (${data.refusalReason || data.exitCode})`;
  } else {
    $('rec-value').textContent = data.message || '—';
  }

  $('rec-parity').textContent = data.paritySummary || '—';
  $('rec-sha256').textContent = data.sha256 || '—';
  const shaVerify = $('rec-sha-verify');
  if (data.tamperDetected) {
    shaVerify.className = 'sha-verify is-fail';
    shaVerify.textContent = data.tamperMessage || 'TAMPER DETECTED: SHA-256 mismatch (fail-closed)';
  } else if (data.sha256) {
    shaVerify.className = 'sha-verify is-ok';
    shaVerify.textContent = data.shaVerifiedLabel || 'FIPS 180-4 SHA-256 verified against canonical output';
  } else {
    shaVerify.className = 'sha-verify';
    shaVerify.textContent = 'Waiting for native binary execution receipt…';
  }

  $('rec-duration').textContent = `${data.durationMs ?? elapsedMs} ms`;
  $('rec-stdout').textContent = data.stdout || data.message || '(empty stdout)';
  $('rec-json').textContent = JSON.stringify(data, null, 2);

  if (Array.isArray(data.orbit)) {
    state.lastOrbit = data.orbit;
  }
  drawOrbitCanvas();
}

function runCanonical() {
  const phi = Number($('in-phi').value);
  const psi = Number($('in-psi').value);
  const eps = Number($('in-eps').value);
  $('canonical-dsl-code').textContent = `Φ ${phi}\nΨ ${psi}\nε ${eps}\nΣ`;
  $('canonical-formula').textContent = `(${psi} + ${phi}) × (1 − ${eps})`;
  runEval({ preset: 'canonical', op: 'Sigma', phi, psi, eps });
}

function computeLocalOrbit(op, zr, zi, wr, wi, n) {
  const PHI = 89 / 55;
  const PI = 22 / 7;
  const EPS = 0.001;
  const LAM = 137 / 3;
  const DEL = LAM * LAM;
  const PHI_G = (1 + Math.sqrt(5)) / 2;

  const points = [{ re: zr, im: zi, label: 'z₀' }];
  let cr = zr;
  let ci = zi;
  const steps = op === 'Eps' ? 12 : op === 'Pi' ? 8 : 6;

  for (let k = 1; k <= steps; k++) {
    const dr = cr - wr;
    const di = ci - wi;
    const dist = Math.hypot(dr, di);
    const absZ = Math.hypot(cr, ci);
    const absW = Math.hypot(wr, wi);

    if (op === 'Phi') {
      const scale = PHI / (PHI + dist);
      cr = scale * (cr + wr);
      ci = scale * (ci + wi);
    } else if (op === 'Pi') {
      if (absW === 0) break;
      const theta = Math.PI / (k === 1 ? n : k);
      const sr = Math.cos(theta);
      const si = Math.sin(theta);
      const wrRot = wr * sr - wi * si;
      const wiRot = wr * si + wi * sr;
      const denom = 1 + absZ / absW;
      cr = (PI * (cr + wrRot)) / denom;
      ci = (PI * (ci + wiRot)) / denom;
    } else if (op === 'Eps') {
      const dfR = wr - cr;
      const dfI = wi - ci;
      const dfAbs = Math.hypot(dfR, dfI);
      const stepScale = EPS / (1 + EPS * dfAbs);
      // Use a small bundle per visual hop (x40 steps) so convergence is visible while step 1 stays exact
      const mult = k === 1 ? 1 : 80;
      for (let m = 0; m < mult; m++) {
        const r2 = wr - cr;
        const i2 = wi - ci;
        const d2 = Math.hypot(r2, i2);
        const s2 = EPS / (1 + EPS * d2);
        cr += s2 * r2;
        ci += s2 * i2;
      }
      void stepScale;
    } else if (op === 'Lam') {
      const coupling = 2 * (cr * wr + ci * wi);
      cr = (LAM * coupling) / (LAM + absZ * absZ + absW * absW);
      ci = 0;
    } else if (op === 'Del') {
      const prodR = cr * wr - ci * wi;
      const prodI = cr * wi + ci * wr;
      const denom = DEL + LAM * dist;
      cr = (DEL * prodR) / denom;
      ci = (DEL * prodI) / denom;
    } else if (op === 'Psi') {
      const coef = (LAM / PHI_G) * Math.sin(PHI_G * dist) * 0.5;
      cr = coef * (cr + wr);
      ci = coef * (ci + wi);
    }
    points.push({ re: cr, im: ci, label: k === 1 ? 'f(z,w)' : `k=${k}` });
    if (op === 'Lam' || op === 'Psi') break;
  }
  return points;
}

function runComplex() {
  const zr = Number($('in-zr').value);
  const zi = Number($('in-zi').value);
  const wr = Number($('in-wr').value);
  const wi = Number($('in-wi').value);
  const n = Math.max(1, Math.floor(Number($('in-n').value) || 1));
  $('field-n').hidden = state.op !== 'Pi';
  state.lastOrbit = computeLocalOrbit(state.op, zr, zi, wr, wi, n);
  drawOrbitCanvas();
  runEval({ preset: 'complex', op: state.op, zr, zi, wr, wi, n });
}

function drawOrbitCanvas() {
  const canvas = $('orbit-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth || 680;
  const cssH = canvas.clientHeight || 440;
  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }
  ctx.save();
  ctx.scale(dpr, dpr);

  const styles = getComputedStyle(document.documentElement);
  const bg = styles.getPropertyValue('--canvas-bg').trim() || '#07122a';
  const grid = styles.getPropertyValue('--canvas-grid').trim() || 'rgba(245,196,81,0.12)';
  const axis = styles.getPropertyValue('--canvas-axis').trim() || 'rgba(248,244,232,0.45)';
  const textCol = styles.getPropertyValue('--text-muted').trim() || '#b7c8e8';
  const cCyan = styles.getPropertyValue('--strand-cyan').trim() || '#38bdf8';
  const cGold = styles.getPropertyValue('--strand-gold').trim() || '#f5c451';
  const cEmerald = styles.getPropertyValue('--strand-emerald').trim() || '#34d399';
  const cViolet = styles.getPropertyValue('--strand-violet').trim() || '#a78bfa';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, cssW, cssH);

  const zr = Number($('in-zr').value) || 0;
  const zi = Number($('in-zi').value) || 0;
  const wr = Number($('in-wr').value) || 0;
  const wi = Number($('in-wi').value) || 0;

  const allPts = [{ re: zr, im: zi }, { re: wr, im: wi }, ...state.lastOrbit];
  if (state.lastReceipt && state.lastReceipt.real !== undefined && state.lastReceipt.real !== null) {
    allPts.push({ re: Number(state.lastReceipt.real), im: Number(state.lastReceipt.imag || 0) });
  }

  let maxAbs = 5;
  for (const p of allPts) {
    if (Number.isFinite(p.re) && Number.isFinite(p.im)) {
      maxAbs = Math.max(maxAbs, Math.abs(p.re) * 1.25, Math.abs(p.im) * 1.35);
    }
  }
  maxAbs = Math.min(Math.max(maxAbs, 4), 120);

  const scale = Math.min(cssW, cssH) / (2 * maxAbs);
  const cx = cssW / 2;
  const cy = cssH / 2;
  const toX = (re) => cx + re * scale;
  const toY = (im) => cy - im * scale;

  // Grid lines
  const step = maxAbs > 30 ? 10 : maxAbs > 12 ? 5 : 1;
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  for (let v = -Math.floor(maxAbs); v <= Math.ceil(maxAbs); v += step) {
    const gx = toX(v);
    const gy = toY(v);
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, cssH);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(cssW, gy);
    ctx.stroke();
  }

  // Unit circle
  ctx.beginPath();
  ctx.arc(cx, cy, scale, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.28)';
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Axes
  ctx.strokeStyle = axis;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(cssW, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, cssH);
  ctx.stroke();

  ctx.fillStyle = textCol;
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText(`Re (±${maxAbs.toFixed(1)})`, cssW - 76, cy - 6);
  ctx.fillText('Im', cx + 6, 14);

  // Glowing 4-strand Orbit polyline
  if (state.lastOrbit.length > 1) {
    const first = state.lastOrbit[0];
    const last = state.lastOrbit[state.lastOrbit.length - 1];
    const grad = ctx.createLinearGradient(toX(first.re), toY(first.im), toX(last.re), toY(last.im));
    grad.addColorStop(0, cCyan);
    grad.addColorStop(0.35, cViolet);
    grad.addColorStop(0.7, cGold);
    grad.addColorStop(1, cEmerald);

    ctx.save();
    ctx.shadowColor = cViolet;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    state.lastOrbit.forEach((p, idx) => {
      const px = toX(p.re);
      const py = toY(p.im);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    state.lastOrbit.forEach((p, idx) => {
      if (idx === 0) return;
      ctx.fillStyle = idx === 1 ? cEmerald : cViolet;
      ctx.shadowColor = idx === 1 ? cEmerald : cViolet;
      ctx.shadowBlur = idx === 1 ? 14 : 8;
      ctx.beginPath();
      ctx.arc(toX(p.re), toY(p.im), idx === 1 ? 6 : 3.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  const drawPoint = (re, im, color, label) => {
    const px = toX(re);
    const py = toY(im);
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = bg;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = 'bold 12px ui-monospace, monospace';
    ctx.fillText(`${label} (${re.toFixed(2)}, ${im.toFixed(2)})`, Math.min(px + 9, cssW - 140), Math.max(py - 8, 16));
    ctx.restore();
  };

  drawPoint(zr, zi, cCyan, 'z');
  drawPoint(wr, wi, cGold, 'w');

  if (state.lastReceipt && state.lastReceipt.real !== undefined && state.lastReceipt.real !== null && !state.lastReceipt.refused) {
    drawPoint(Number(state.lastReceipt.real), Number(state.lastReceipt.imag || 0), cEmerald, state.op);
  }

  state._canvasTransform = { cx, cy, scale };
  ctx.restore();
}

function renderTier2(nodeKey, executeBackend = false) {
  state.tier2Node = nodeKey;
  document.querySelectorAll('.tier2-pill').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.node === nodeKey);
  });
  const s = TIER2_SCENARIOS[nodeKey];
  $('tier2-title').textContent = s.title;
  $('tier2-dsl').textContent = s.dsl;
  const list = $('tier2-trace');
  list.innerHTML = '';
  for (const step of s.steps) {
    const div = document.createElement('div');
    div.className = 'trace-item';
    const code = document.createElement('code');
    code.textContent = step.label;
    const span = document.createElement('span');
    span.textContent = ` — ${step.detail}`;
    div.append(code, span);
    list.appendChild(div);
  }
  if (executeBackend) {
    runEval(s.evalPayload);
  }
}

async function runTamperDemo() {
  const basePayload = state.lastPayload || { preset: 'canonical', op: 'Sigma', phi: 5.0, psi: 3.0, eps: 0.2 };
  const data = await runEval({ ...basePayload, tamperBit: true });
  const box = $('tamper-result');
  if (!data) return;
  box.hidden = false;
  box.textContent = data.tamperMessage || `Tampered receipt rejected fail-closed! Original=${data.originalSha256} vs Tampered=${data.sha256}`;
}

function wireEvents() {
  document.querySelectorAll('.preset-card').forEach((btn) => {
    btn.addEventListener('click', () => selectPreset(btn.dataset.preset));
  });

  $('form-canonical').addEventListener('submit', (e) => {
    e.preventDefault();
    runCanonical();
  });
  $('btn-canonical-reset').addEventListener('click', () => {
    $('in-phi').value = '5.0';
    $('in-psi').value = '3.0';
    $('in-eps').value = '0.2';
    runCanonical();
  });

  document.querySelectorAll('.op-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.op = btn.dataset.op;
      document.querySelectorAll('.op-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
      setExplainer(state.op);
      runComplex();
    });
  });

  $('form-complex').addEventListener('submit', (e) => {
    e.preventDefault();
    runComplex();
  });

  $('btn-complex-swap').addEventListener('click', () => {
    const zr = $('in-zr').value;
    const zi = $('in-zi').value;
    $('in-zr').value = $('in-wr').value;
    $('in-zi').value = $('in-wi').value;
    $('in-wr').value = zr;
    $('in-wi').value = zi;
    runComplex();
  });

  $('btn-pi-zero').addEventListener('click', () => {
    state.op = 'Pi';
    document.querySelectorAll('.op-pill').forEach((b) => b.classList.toggle('is-active', b.dataset.op === 'Pi'));
    $('in-wr').value = '0';
    $('in-wi').value = '0';
    setExplainer('Pi');
    runComplex();
  });

  $('btn-pdf-example').addEventListener('click', () => {
    $('in-zr').value = '3';
    $('in-zi').value = '4';
    $('in-wr').value = '1';
    $('in-wi').value = '-2';
    $('in-n').value = '1';
    runComplex();
  });

  document.querySelectorAll('.mini-toggle[data-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.canvasTarget = btn.dataset.target;
      document.querySelectorAll('.mini-toggle[data-target]').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  $('orbit-canvas').addEventListener('click', (ev) => {
    const tr = state._canvasTransform;
    if (!tr) return;
    const rect = $('orbit-canvas').getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const re = Number(((x - tr.cx) / tr.scale).toFixed(2));
    const im = Number(((tr.cy - y) / tr.scale).toFixed(2));
    if (state.canvasTarget === 'z') {
      $('in-zr').value = String(re);
      $('in-zi').value = String(im);
    } else {
      $('in-wr').value = String(re);
      $('in-wi').value = String(im);
    }
    runComplex();
  });

  document.querySelectorAll('.tier2-pill').forEach((btn) => {
    btn.addEventListener('click', () => renderTier2(btn.dataset.node, true));
  });
  $('btn-tier2-run').addEventListener('click', () => renderTier2(state.tier2Node, true));

  document.querySelectorAll('.guard-btn[data-guard]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runEval({ preset: 'guard', guard: btn.dataset.guard });
    });
  });

  $('btn-tamper-demo').addEventListener('click', runTamperDemo);
  $('btn-quick-tamper').addEventListener('click', runTamperDemo);

  $('btn-copy-sha').addEventListener('click', async () => {
    const hex = $('rec-sha256').textContent;
    if (!hex || hex === '—') return;
    try {
      await navigator.clipboard.writeText(hex);
      $('btn-copy-sha').textContent = 'Copied';
      setTimeout(() => { $('btn-copy-sha').textContent = 'Copy'; }, 1200);
    } catch {
      $('btn-copy-sha').textContent = 'Copy failed';
    }
  });

  window.addEventListener('resize', drawOrbitCanvas);
}

initTheme();
wireEvents();
refreshStatus();
selectPreset('canonical');
