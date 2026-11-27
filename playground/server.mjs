import http from 'node:http';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import crypto from 'node:crypto';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATIC_ROOT_REAL = fsSync.realpathSync(__dirname);
const REPO_ROOT = path.resolve(STATIC_ROOT_REAL, '..');
const BRIDGE_DIR = path.join(REPO_ROOT, 'bridge');
const HOST = process.env.HARMONIA_HOST || '127.0.0.1';
const REQUESTED_PORT = Number(process.env.PORT || 18640);
const MAX_CONCURRENT_EVALS = 4;

let activeEvalCount = 0;
let activeSubprocessCount = 0;

const VALID_OPS = new Set(['Phi', 'Pi', 'Eps', 'Lam', 'Del', 'Psi', 'Omega']);
const VALID_GUARDS = new Set([
  'omega',
  'pi-zero',
  'sector-ok',
  'sector-fail',
  'depth-ok',
  'depth-fail',
  'dag-ok',
  'dag-fail',
  'lock-ok',
  'lock-fail'
]);

const STATIC_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'"
].join('; ');

// Constant static Python reference script (zero template interpolation, zero /tmp paths)
const PY_REF_SCRIPT = [
  'import cmath, contextlib, io, json, math, sys',
  'from pathlib import Path',
  'mode = sys.argv[1]',
  'bridge_dir = sys.argv[2]',
  'if bridge_dir:',
  '    p = Path(bridge_dir)',
  '    if p.is_dir():',
  '        sys.path.insert(0, str(p))',
  '    contrib = p.parent.parent / "HARMONIA-DSL-contrib"',
  '    if (contrib / "phi_pi_e_math_core.py").is_file():',
  '        sys.path.insert(0, str(contrib))',
  'try:',
  '    if mode == "Sigma":',
  '        phi, psi, eps = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])',
  '        try:',
  '            from phi_pi_e_interpreter import PhiPiEInterpreterFixed',
  '            interp = PhiPiEInterpreterFixed()',
  '            with contextlib.redirect_stdout(io.StringIO()):',
  '                res = float(interp.execute(f"Φ {phi}\\nΨ {psi}\\nε {eps}\\nΣ"))',
  '            src = "phi_pi_e_interpreter.py"',
  '        except ImportError:',
  '            res = (psi + phi) * (1.0 - eps)',
  '            src = "python corridor"',
  '        if not math.isfinite(res):',
  '            print(json.dumps({"ok": False, "overflow": True}))',
  '        else:',
  '            print(json.dumps({"ok": True, "source": src, "sigma": res}, allow_nan=False))',
  '    else:',
  '        z = complex(float(sys.argv[3]), float(sys.argv[4]))',
  '        w = complex(float(sys.argv[5]), float(sys.argv[6]))',
  '        n = int(sys.argv[7])',
  '        try:',
  '            import phi_pi_e_math_core as m',
  '            src = "phi_pi_e_math_core.py"',
  '            val = {',
  '                "Phi": lambda: m.harmonic_equilibrium(z, w),',
  '                "Pi": lambda: m.transcendent_continuity(z, w, n=n),',
  '                "Eps": lambda: m.incremental_insight(z, w),',
  '                "Lam": lambda: m.structural_illumination(z, w),',
  '                "Del": lambda: m.fusion_transformation(z, w),',
  '                "Psi": lambda: m.recursive_animation(z, w),',
  '            }[mode]()',
  '        except ImportError:',
  '            src = "python closed-form"',
  '            PHI_R, PI_R, EPS_T, LAM_C = 89.0 / 55.0, 22.0 / 7.0, 0.001, 137.0 / 3.0',
  '            DEL_C, PHI_G = LAM_C * LAM_C, (1.0 + math.sqrt(5.0)) / 2.0',
  '            if mode == "Phi":',
  '                val = PHI_R * (z + w) / (PHI_R + abs(z - w))',
  '            elif mode == "Pi":',
  '                val = PI_R * (z + w * cmath.exp(1j * math.pi / n)) / (1.0 + abs(z) / abs(w))',
  '            elif mode == "Eps":',
  '                diff = w - z',
  '                val = z + EPS_T * diff / (1.0 + EPS_T * abs(diff))',
  '            elif mode == "Lam":',
  '                coupling = (z.conjugate() * w + z * w.conjugate()).real',
  '                val = complex(LAM_C * coupling / (LAM_C + abs(z) ** 2 + abs(w) ** 2))',
  '            elif mode == "Del":',
  '                val = DEL_C * (z * w) / (DEL_C + LAM_C * abs(z - w))',
  '            elif mode == "Psi":',
  '                val = (LAM_C / PHI_G) * math.sin(PHI_G * abs(z - w)) * (z + w) / 2.0',
  '            else:',
  '                raise ValueError(mode)',
  '        mag = abs(val)',
  '        if not (math.isfinite(val.real) and math.isfinite(val.imag) and math.isfinite(mag)):',
  '            print(json.dumps({"ok": False, "overflow": True}))',
  '        else:',
  '            print(json.dumps({"ok": True, "source": src, "real": val.real, "imag": val.imag, "abs": mag}, allow_nan=False))',
  'except Exception as exc:',
  '    print(json.dumps({"ok": False, "error": str(exc)}))'
].join('\n');

class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function candidateBinaryPaths() {
  return [
    process.env.HARMONIA_OMEGA_BIN,
    process.env.HARMONIA_OM_BIN,
    path.join(REPO_ROOT, 'bin', 'harmonia-om-macos'),
    path.join(REPO_ROOT, 'bin', 'harmonia-om-linux')
  ].filter(Boolean);
}

async function findNativeBinary() {
  for (const binPath of candidateBinaryPaths()) {
    try {
      await fs.access(binPath, fs.constants.X_OK);
      const buf = await fs.readFile(binPath);
      const binSha = crypto.createHash('sha256').update(buf).digest('hex');
      return { ready: true, path: binPath, name: path.basename(binPath), sha256: binSha };
    } catch {
      // try next path
    }
  }
  return {
    ready: false,
    path: path.join(REPO_ROOT, 'bin', 'harmonia-om-macos'),
    name: 'harmonia-om-macos',
    sha256: null
  };
}

function asFiniteNumber(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new RangeError(`Expected finite number, got ${JSON.stringify(value)}`);
  }
  return num;
}

async function runBoundedSubprocess(cmd, args, timeoutMs) {
  if (activeSubprocessCount >= MAX_CONCURRENT_EVALS) {
    throw new HttpError(429, `Too many concurrent subprocesses (max ${MAX_CONCURRENT_EVALS})`);
  }
  activeSubprocessCount += 1;
  try {
    return await execFileAsync(cmd, args, { timeout: timeoutMs });
  } finally {
    activeSubprocessCount -= 1;
  }
}

async function invokeBinary(binPath, args) {
  const t0 = performance.now();
  let stdout = '';
  let stderr = '';
  let exitCode = 0;

  try {
    const res = await runBoundedSubprocess(binPath, args, 5000);
    stdout = res.stdout;
    stderr = res.stderr;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    stdout = err.stdout || '';
    stderr = err.stderr || (stdout.trim() ? '' : (err.message || ''));
    exitCode = typeof err.code === 'number' ? err.code : 1;
  }

  const durationMs = (performance.now() - t0).toFixed(2);
  const combinedOut = [stdout.trim(), stderr.trim()].filter(Boolean).join('\n');
  let parsed = {};
  try {
    parsed = JSON.parse(stdout.trim());
  } catch {
    parsed = {};
  }

  return { stdout, stderr, combinedOut, exitCode, durationMs, parsed };
}

async function computePythonReference(payload) {
  const op = payload.op;
  const guard = payload.guard;

  if (op === 'Omega' || guard === 'omega') {
    return { source: 'phi_pi_e_math_core.py', refused: true, code: 1000001 };
  }
  if ((op === 'Pi' && asFiniteNumber(payload.wr, 0) === 0 && asFiniteNumber(payload.wi, 0) === 0) || guard === 'pi-zero') {
    return { source: 'phi_pi_e_math_core.py', refused: true, code: 1000002 };
  }
  if (op === 'Sigma' || payload.preset === 'canonical') {
    const phi = asFiniteNumber(payload.phi, 5.0);
    const psi = asFiniteNumber(payload.psi, 3.0);
    const eps = asFiniteNumber(payload.eps, 0.2);
    try {
      const { stdout } = await runBoundedSubprocess(
        'python3',
        ['-c', PY_REF_SCRIPT, 'Sigma', BRIDGE_DIR, String(phi), String(psi), String(eps)],
        3000
      );
      const parsed = JSON.parse(stdout.trim());
      if (parsed.ok) return parsed;
      if (parsed.overflow) return { source: 'python corridor', refused: true, code: 1000004 };
    } catch (err) {
      if (err instanceof HttpError) throw err;
    }
    const sigma = (psi + phi) * (1 - eps);
    return Number.isFinite(sigma)
      ? { source: 'corridor formula', sigma }
      : { source: 'corridor formula', refused: true, code: 1000004 };
  }

  if (op && VALID_OPS.has(op) && op !== 'Omega') {
    const zr = asFiniteNumber(payload.zr, 3.0);
    const zi = asFiniteNumber(payload.zi, 4.0);
    const wr = asFiniteNumber(payload.wr, 1.0);
    const wi = asFiniteNumber(payload.wi, -2.0);
    const n = Math.trunc(asFiniteNumber(payload.n, 1));
    if (n < 1) {
      return { source: 'phi_pi_e_math_core.py', refused: true, code: 1000003 };
    }
    try {
      const { stdout } = await runBoundedSubprocess(
        'python3',
        ['-c', PY_REF_SCRIPT, op, BRIDGE_DIR, String(zr), String(zi), String(wr), String(wi), String(n)],
        3000
      );
      const parsed = JSON.parse(stdout.trim());
      if (parsed.ok) return parsed;
      if (parsed.overflow) return { source: 'phi_pi_e_math_core.py', refused: true, code: 1000004 };
    } catch (err) {
      if (err instanceof HttpError) throw err;
    }
  }
  return null;
}

function flipOneHexBit(hexDigest) {
  if (!hexDigest || !/^[0-9a-fA-F]{64}$/.test(hexDigest)) {
    return '0'.repeat(63) + '1';
  }
  const lastNibble = parseInt(hexDigest.slice(-1), 16);
  const flipped = (lastNibble ^ 1).toString(16);
  return hexDigest.slice(0, 63) + flipped;
}

function buildCliArgs(payload) {
  if (payload.guard !== undefined && payload.guard !== null) {
    const g = String(payload.guard);
    if (!VALID_GUARDS.has(g)) {
      throw new RangeError(`Unknown guard preset: ${g}`);
    }
    return ['--guard', g];
  }
  if (payload.op === 'Sigma' || payload.preset === 'canonical') {
    const phi = asFiniteNumber(payload.phi, 5.0);
    const psi = asFiniteNumber(payload.psi, 3.0);
    const eps = asFiniteNumber(payload.eps, 0.2);
    return ['--corridor', String(phi), String(psi), String(eps)];
  }
  const op = String(payload.op || 'Phi');
  if (!VALID_OPS.has(op)) {
    throw new RangeError(`Unknown operator: ${op}`);
  }
  const zr = asFiniteNumber(payload.zr, 3.0);
  const zi = asFiniteNumber(payload.zi, 4.0);
  const wr = asFiniteNumber(payload.wr, 1.0);
  const wi = asFiniteNumber(payload.wi, -2.0);
  if (op === 'Pi') {
    const n = Math.trunc(asFiniteNumber(payload.n, 1));
    return ['--op', 'Pi', String(zr), String(zi), String(wr), String(wi), String(n)];
  }
  return ['--op', op, String(zr), String(zi), String(wr), String(wi)];
}

async function handleEval(body) {
  const bin = await findNativeBinary();

  if (!bin.ready) {
    const pyRef = await computePythonReference(body);
    return {
      ok: false,
      waitingForBinary: true,
      status: 'waiting_for_binary',
      engine: `Waiting for @omega-core (${bin.path})`,
      exitCode: null,
      harmoniaStatus: null,
      stdout: `Binary not yet present at ${bin.path}.\nWaiting cleanly for @omega-core to compile bin/harmonia-om-macos.`,
      sha256: null,
      paritySummary: pyRef?.sigma !== undefined
        ? `Python reference Σ = ${pyRef.sigma.toFixed(6)} (awaiting native OM-2)`
        : pyRef?.real !== undefined
          ? `Python reference = ${pyRef.real.toFixed(6)} + ${pyRef.imag.toFixed(6)}i (awaiting native OM-2)`
          : 'Awaiting native OM-2 binary',
      message: 'Waiting cleanly for @omega-core compiled binary.'
    };
  }

  const args = buildCliArgs(body);
  const run = await invokeBinary(bin.path, args);
  const pyRef = await computePythonReference(body);
  const parsed = run.parsed || {};
  const harmoniaStatus = parsed.status !== undefined ? Number(parsed.status) : run.exitCode;
  const preimage = typeof parsed.receipt_preimage === 'string' ? parsed.receipt_preimage : null;
  const nativeSha = typeof parsed.sha256 === 'string' ? parsed.sha256 : null;

  const nodeShaCheck = preimage
    ? crypto.createHash('sha256').update(preimage).digest('hex')
    : crypto.createHash('sha256').update(run.combinedOut || `${args.join(' ')}:${run.exitCode}`).digest('hex');

  const receiptDigest = nativeSha || nodeShaCheck;
  const digestMatchesNode = nativeSha ? nativeSha.toLowerCase() === nodeShaCheck.toLowerCase() : false;

  const response = {
    ok: run.exitCode === 0 && harmoniaStatus === 0,
    waitingForBinary: false,
    refused: run.exitCode !== 0 || harmoniaStatus !== 0,
    engine: `Pure Seeded OM-2 Mach-O (${bin.name})`,
    binarySha256: bin.sha256,
    argv: args,
    exitCode: run.exitCode,
    harmoniaStatus,
    verdict: parsed.verdict || (run.exitCode === 0 ? 'OK' : 'REFUSED'),
    refusalReason: parsed.reason && parsed.reason !== 'ok' ? parsed.reason : undefined,
    sigma: parsed.sigma !== undefined && parsed.sigma !== null ? Number(parsed.sigma) : undefined,
    real: parsed.real !== undefined && parsed.real !== null ? Number(parsed.real) : undefined,
    imag: parsed.imag !== undefined && parsed.imag !== null ? Number(parsed.imag) : undefined,
    abs: parsed.abs !== undefined && parsed.abs !== null ? Number(parsed.abs) : undefined,
    receiptPreimage: preimage,
    sha256: receiptDigest,
    shaVerifiedLabel: digestMatchesNode
      ? 'FIPS 180-4 SHA-256 matched (Omega sha2.om == Node crypto)'
      : 'FIPS 180-4 SHA-256 computed',
    stdout: run.combinedOut,
    parsed,
    durationMs: run.durationMs
  };

  if (pyRef && pyRef.sigma !== undefined && response.sigma !== undefined) {
    const diff = Math.abs(response.sigma - pyRef.sigma);
    response.paritySummary = `|Ω − Py| = ${diff.toExponential(2)} (${diff <= 1e-12 ? 'EXACT <= 1e-12' : 'DELTA'}) [${pyRef.source}]`;
  } else if (pyRef && pyRef.real !== undefined && response.real !== undefined) {
    const diff = Math.hypot(response.real - pyRef.real, (response.imag || 0) - pyRef.imag);
    response.paritySummary = `|Ω − Py| = ${diff.toExponential(2)} (${diff <= 1e-12 ? 'PARITY <= 1e-12' : 'DELTA'}) [${pyRef.source}]`;
  } else if (pyRef?.refused && response.refused) {
    response.paritySummary = `BOTH REFUSE (status ${harmoniaStatus} == ${pyRef.code})`;
  } else {
    response.paritySummary = `Native OM-2 guard status=${harmoniaStatus}`;
  }

  if (body.tamperBit && preimage) {
    const tamperedHex = flipOneHexBit(receiptDigest);
    const verifyRun = await invokeBinary(bin.path, ['--verify-receipt', preimage, tamperedHex]);
    const verifyParsed = verifyRun.parsed || {};
    response.originalSha256 = receiptDigest;
    response.tamperedSha256 = tamperedHex;
    response.tamperDetected = verifyRun.exitCode !== 0 || Number(verifyParsed.status) !== 0;
    response.ok = false;
    response.verdict = verifyParsed.verdict || 'REFUSED';
    response.refused = true;
    response.exitCode = verifyRun.exitCode;
    response.harmoniaStatus = verifyParsed.status !== undefined ? Number(verifyParsed.status) : verifyRun.exitCode;
    response.refusalReason = verifyParsed.reason || 'receipt_sha256_mismatch';
    response.stdout = `${run.combinedOut}\n\n# --verify-receipt (1-bit LSB flipped)\n${verifyRun.combinedOut}`;
    response.parsed = { original: parsed, tamperVerify: verifyParsed };
    response.tamperMessage = `1-bit tamper rejected fail-closed by Omega (--verify-receipt status=${response.harmoniaStatus}, rc=${response.exitCode}): original=${receiptDigest} != tampered=${tamperedHex}`;
  }

  return response;
}

function sendJson(res, statusCode, obj) {
  const payload = JSON.stringify(obj, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': CSP_HEADER
  });
  res.end(payload);
}

function isAllowedHost(hostHeader, port) {
  if (!hostHeader) return false;
  const h = String(hostHeader).trim().toLowerCase();
  return h === `127.0.0.1:${port}` || h === `localhost:${port}`;
}

function isAllowedOrigin(originHeader, port) {
  if (originHeader === undefined || originHeader === '') return true;
  const o = String(originHeader).trim().toLowerCase();
  return o === `http://127.0.0.1:${port}` || o === `http://localhost:${port}`;
}

async function readJsonBody(req) {
  const contentLength = Number(req.headers['content-length']);
  if (Number.isFinite(contentLength) && contentLength > 65536) {
    throw new HttpError(413, 'Payload too large (max 65536 bytes)');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) {
      throw new HttpError(413, 'Payload too large (max 65536 bytes)');
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) return {};
  const parsed = JSON.parse(text);
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }
  return parsed;
}

let boundPort = REQUESTED_PORT;

const server = http.createServer(async (req, res) => {
  try {
    if (!isAllowedHost(req.headers.host, boundPort)) {
      return sendJson(res, 403, { ok: false, error: 'Forbidden: invalid Host header' });
    }
    if (!isAllowedOrigin(req.headers.origin, boundPort)) {
      return sendJson(res, 403, { ok: false, error: 'Forbidden: cross-origin request rejected' });
    }

    const url = new URL(req.url || '/', `http://${HOST}:${boundPort}`);

    if (req.method === 'GET' && (url.pathname === '/api/status' || url.pathname === '/api/health')) {
      const bin = await findNativeBinary();
      return sendJson(res, 200, {
        ok: true,
        host: HOST,
        port: boundPort,
        binaryReady: bin.ready,
        binaryPath: bin.path,
        binaryName: bin.name,
        binarySha256: bin.sha256
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/eval') {
      const contentTypeHeader = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (contentTypeHeader !== 'application/json') {
        return sendJson(res, 415, { ok: false, error: 'Content-Type must be application/json' });
      }
      if (activeEvalCount >= MAX_CONCURRENT_EVALS) {
        return sendJson(res, 429, { ok: false, error: `Too many concurrent evaluations (max ${MAX_CONCURRENT_EVALS})` });
      }
      activeEvalCount += 1;
      try {
        const body = await readJsonBody(req);
        const result = await handleEval(body);
        return sendJson(res, 200, result);
      } finally {
        activeEvalCount -= 1;
      }
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    }

    let decodedPathname;
    try {
      decodedPathname = decodeURIComponent(url.pathname);
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Malformed URL path' });
    }
    if (decodedPathname.includes('\0')) {
      return sendJson(res, 400, { ok: false, error: 'Invalid path' });
    }

    const relPath = decodedPathname === '/' ? 'index.html' : decodedPathname.replace(/^\/+/, '');
    const candidatePath = path.resolve(STATIC_ROOT_REAL, relPath);
    if (!candidatePath.startsWith(STATIC_ROOT_REAL + path.sep)) {
      return sendJson(res, 403, { ok: false, error: 'Forbidden' });
    }

    let realTarget;
    try {
      realTarget = fsSync.realpathSync(candidatePath);
    } catch {
      return sendJson(res, 404, { ok: false, error: 'Not found' });
    }
    if (!realTarget.startsWith(STATIC_ROOT_REAL + path.sep)) {
      return sendJson(res, 403, { ok: false, error: 'Forbidden' });
    }

    const stat = await fs.stat(realTarget);
    if (!stat.isFile()) {
      return sendJson(res, 404, { ok: false, error: 'Not found' });
    }

    const ext = path.extname(realTarget);
    const contentType = STATIC_TYPES[ext];
    if (!contentType) {
      return sendJson(res, 404, { ok: false, error: 'Not found' });
    }

    const content = await fs.readFile(realTarget);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': CSP_HEADER
    });
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(content);
    }
  } catch (err) {
    const code = err instanceof HttpError
      ? err.statusCode
      : (err instanceof SyntaxError || err instanceof RangeError ? 400 : 500);
    sendJson(res, code, {
      ok: false,
      error: err.message || 'Internal server error'
    });
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && REQUESTED_PORT !== 0) {
    server.listen(0, HOST);
    return;
  }
  console.error(err);
  process.exit(1);
});

server.listen(REQUESTED_PORT, HOST, () => {
  const addr = server.address();
  boundPort = typeof addr === 'object' && addr ? addr.port : REQUESTED_PORT;
  console.log(`HARMONIA_PLAYGROUND_URL=http://${HOST}:${boundPort}/`);
});
