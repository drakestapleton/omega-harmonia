#!/usr/bin/env python3
"""Defensive adversarial security & CWE/CVE stress battery for Pure OM-2 Harmonia.

Tests local targets ONLY:
  - bin/harmonia-om-macos (Mach-O ARM64)
  - ssh spark /home/drakestapleton/harmonia-om-linux (Linux AArch64 ELF)
  - ssh spark /home/drakestapleton/harmonia-execpure-harness (Landlock + seccomp-BPF)
  - bridge/harmonia_omega_bridge.py (native + Python fallback)
  - http://127.0.0.1:18640/ (local Harmonia Playground, read-only probe + 0 telemetry check)
"""

from __future__ import annotations

import hashlib
import json
import math
import os
import shlex
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "bridge"))

import harmonia_omega_bridge as bridge_mod

MAC_BIN = ROOT / "bin" / "harmonia-om-macos"
LINUX_BIN = ROOT / "bin" / "harmonia-om-linux"
SPARK_HOST = os.environ.get("SPARK_HOST", "spark")
SPARK_REMOTE_BIN = "/home/drakestapleton/harmonia-om-linux"
SPARK_EXEPURE_BIN = "/home/drakestapleton/harmonia-execpure-harness"
PG_URL = "http://127.0.0.1:18640"


def check_mac(args: list[bytes | str], stdin_bytes: bytes | None = None) -> tuple[int, dict[str, Any], str, float]:
    cmd: list[bytes | str] = [str(MAC_BIN), *args]
    t0 = time.perf_counter()
    p = subprocess.run(cmd, input=stdin_bytes, capture_output=True, check=False, timeout=5)
    ms = (time.perf_counter() - t0) * 1000.0
    raw = p.stdout.decode("utf-8", errors="strict").strip()
    data = json.loads(raw)
    assert "<script" not in raw.lower() and "<iframe" not in raw.lower() and "<svg" not in raw.lower(), f"Raw HTML tag in JSON: {raw[:200]}"
    assert hashlib.sha256(data["receipt_preimage"].encode("utf-8")).hexdigest() == data["sha256"], (
        f"Receipt preimage mismatch: {data}"
    )
    return p.returncode, data, raw, ms


def check_spark(args: list[str], stdin_bytes: bytes | None = None) -> tuple[int, dict[str, Any]]:
    quoted = " ".join(shlex.quote(a) for a in args)
    p = subprocess.run(
        ["ssh", "-o", "BatchMode=yes", SPARK_HOST, f"{SPARK_REMOTE_BIN} {quoted}"],
        input=stdin_bytes, capture_output=True, check=False, timeout=15,
    )
    raw = p.stdout.decode("utf-8", errors="strict").strip()
    data = json.loads(raw)
    assert hashlib.sha256(data["receipt_preimage"].encode("utf-8")).hexdigest() == data["sha256"]
    return p.returncode, data


def check_execpure_stdin(stdin_bytes: bytes) -> tuple[int, dict[str, Any]]:
    p = subprocess.run(
        ["ssh", "-o", "BatchMode=yes", SPARK_HOST, f"{SPARK_EXEPURE_BIN} {SPARK_REMOTE_BIN}"],
        input=stdin_bytes, capture_output=True, check=False, timeout=15,
    )
    raw = p.stdout.decode("utf-8", errors="strict").strip()
    data = json.loads(raw)
    assert hashlib.sha256(data["receipt_preimage"].encode("utf-8")).hexdigest() == data["sha256"]
    return p.returncode, data


def run_battery() -> dict[str, Any]:
    results: list[dict[str, Any]] = []

    def rec(cat: str, name: str, target: str, expected: str, observed: str, passed: bool, sha256: str = "", ms: float = 0.0):
        assert passed, f"FAILED [{cat}] {name}: expected={expected}, observed={observed}"
        results.append({
            "category": cat,
            "name": name,
            "target": target,
            "expected": expected,
            "observed": observed,
            "passed": passed,
            "sha256": sha256,
            "elapsed_ms": round(ms, 2),
        })

    # === 1. Malformed / Truncated / Oversized OMN1 Frames & Huge Inputs ===
    frame_vectors: list[tuple[str, list[bytes | str], bytes | None]] = [
        ("omn1_truncated_header", ["--stdin"], b"OMN1\x01"),
        ("omn1_nul_frame", ["--stdin"], b"OMN1\x01\x00\x00\x09om://home\x00"),
        ("omn1_oversized_frame_17k", ["--stdin"], b"OMN1\x00\x00\xff\xff" + b"A" * 17000),
        ("stdin_oversized_20k_trailing_junk", ["--stdin"], b"--corridor 5 3 0.2 " + b"x" * 20000),
        ("argv_260_tokens_cycle_bypass", ["--guard", "arrow", *[f"s{i}" for i in range(256)], "s0"], None),
        ("arrow_12k_preimage_overflow", ["--guard", "arrow", "A" * 4000, "B" * 4000, "C" * 4000], None),
        ("arrow_8x1024_preimage_overflow", ["--guard", "arrow", *[f"{chr(65+i)}" * 1024 for i in range(8)]], None),
        ("argv_8200_single_token", ["--verify-receipt", "R" * 8200, "0" * 64], None),
    ]
    for name, args, inp in frame_vectors:
        rc, d, _, ms = check_mac(args, inp)
        ok = (rc == 1 and not d["ok"] and d["verdict"] == "REFUSED" and d["status"] == 1000099)
        rec("frames_bounds", name, "harmonia-om-macos", "rc=1 status=1000099 REFUSED", f"rc={rc} status={d['status']} rsn={d['reason']}", ok, d["sha256"], ms)

    # Cross-check Spark ELF & execpure on oversized/malformed stdin frames
    for name, inp in [
        ("spark_omn1_frame", b"OMN1\x01\x00\x00\x09om://home\x00"),
        ("spark_stdin_20k", b"--corridor 5 3 0.2 " + b"x" * 20000),
        ("spark_arrow_260_cycle", ("--guard arrow " + " ".join(f"s{i}" for i in range(256)) + " s0\n").encode()),
    ]:
        rc_s, ds = check_spark(["--stdin"], inp)
        rc_x, dx = check_execpure_stdin(inp)
        ok = (rc_s == 1 and rc_x == 1 and ds["status"] == 1000099 and dx["status"] == 1000099 and ds["sha256"] == dx["sha256"])
        rec("frames_bounds", name, "spark-elf+execpure", "rc=1 status=1000099 sha_match", f"rc={rc_s}/{rc_x} st={ds['status']}", ok, ds["sha256"])

    # === 2. SSRF / URI Scheme / Kernel Sandbox Exec Refusal ===
    ssrf_targets = [
        ("ssrf_imds_169_254", "http://169.254.169.254/latest/meta-data/"),
        ("ssrf_rfc1918_10_0_0_1", "http://10.0.0.1/admin"),
        ("ssrf_loopback_127_0_0_1", "http://127.0.0.1:18640/"),
        ("ssrf_file_scheme", "file:///etc/passwd"),
        ("ssrf_javascript_scheme", "javascript:alert(1)"),
    ]
    for name, payload in ssrf_targets:
        rc, d, _, ms = check_mac(["--op", "Phi", payload, "0", "1", "0"])
        ok = (rc == 1 and not d["ok"] and d["status"] == 1000099)
        rec("ssrf_uri", name, "harmonia-om-macos", "rc=1 status=1000099 REFUSED", f"rc={rc} status={d['status']}", ok, d["sha256"], ms)

    # Spark execpure arbitrary binary escape attempt (/bin/true)
    p_esc = subprocess.run(
        ["ssh", "-o", "BatchMode=yes", SPARK_HOST, f"{SPARK_EXEPURE_BIN} /bin/true"],
        capture_output=True, text=True, check=False, timeout=15,
    )
    rec(
        "ssrf_uri", "spark_execpure_bin_true_escape", "harmonia-execpure-harness",
        "exit=13 EXEPURE_HARMONIA_REFUSED",
        f"exit={p_esc.returncode} out={p_esc.stdout.strip()} {p_esc.stderr.strip()}",
        p_esc.returncode == 13 and "EXEPURE_HARMONIA_REFUSED" in (p_esc.stdout + p_esc.stderr),
    )

    # === 3. XSS / NUL-byte Smuggling / Malformed UTF-8 / 4096-byte ReDoS ===
    xss_redos_vectors: list[tuple[str, list[bytes | str], bytes | None, int]] = [
        ("xss_nested_script_op", ["--op", "<script><script>alert(1)</script></script>", "1", "2", "3", "4"], None, 1000099),
        ("xss_onerror_corridor", ["--corridor", "<img src=x onerror=alert(1)>", "3", "0.2"], None, 1000099),
        ("xss_iframe_svg_arrow", ["--guard", "arrow", "<iframe src='javascript:alert(1)'>", "<svg onload=alert(1)>"], None, 0),
        ("nul_byte_smuggling_stdin", ["--stdin"], b"--guard arrow foo\x00bar baz", 1000099),
        ("bad_utf8_argv_fffe", [b"--guard", b"arrow", b"\xff\xfe", b"ok"], None, 1000099),
        ("bad_utf8_overlong_c0af", ["--stdin"], b"--guard arrow \xc0\xaf ok", 1000099),
        ("bad_utf8_surrogate_eda080", ["--stdin"], b"--guard arrow \xed\xa0\x80 ok", 1000099),
        ("redos_4096_corridor", ["--corridor", "a" * 4096 + "!", "3", "0.2"], None, 1000099),
        ("redos_4096_arrow", ["--guard", "arrow", "a" * 4096 + "!A", "a" * 4096 + "!B"], None, 1000099),
        ("redos_4096_eq", ["--guard", "eq", "a" * 4096 + "!", "1", "1"], None, 1000099),
    ]
    for name, args, inp, exp_st in xss_redos_vectors:
        rc, d, raw, ms = check_mac(args, inp)
        ok = (d["status"] == exp_st and ms < 500.0 and "<" not in raw and ">" not in raw)
        rec("xss_nul_redos", name, "harmonia-om-macos", f"status={exp_st} raw_angles=False <500ms", f"rc={rc} st={d['status']} raw_ok=True", ok, d["sha256"], ms)

    # Control-char receipt preimage lossless round-trip check
    pre_nl = "HARMONIA-OM2-RECEIPT-V1|op=Test|in=line1\nline2\t|out=OK|status=0"
    sha_nl = hashlib.sha256(pre_nl.encode("utf-8")).hexdigest()
    rc_nl_ok, d_nl_ok, _, _ = check_mac(["--verify-receipt", pre_nl, sha_nl])
    tampered_nl = sha_nl[:-1] + hex(int(sha_nl[-1], 16) ^ 1)[2:]
    rc_nl_bad, d_nl_bad, _, _ = check_mac(["--verify-receipt", pre_nl, tampered_nl])
    rec(
        "xss_nul_redos", "control_char_preimage_roundtrip", "harmonia-om-macos",
        "valid=0 tamper=18(1000015)", f"valid_rc={rc_nl_ok} tamper_rc={rc_nl_bad}({d_nl_bad['status']})",
        rc_nl_ok == 0 and d_nl_ok["ok"] and rc_nl_bad == 18 and d_nl_bad["status"] == 1000015,
        d_nl_bad["sha256"],
    )

    # === 4. Math / Governance / Tamper Bypass Attempts ===
    bypass_vectors: list[tuple[str, list[str], int, int]] = [
        ("omega_bypass_attempt", ["--op", "Omega", "5", "0", "3", "0"], 11, 1000001),
        ("omega_guard_attempt", ["--guard", "omega"], 11, 1000001),
        ("pi_w_zero_pos", ["--op", "Pi", "3", "4", "0", "0", "4"], 12, 1000002),
        ("pi_w_zero_negzero", ["--op", "Pi", "3", "4", "-0.0", "-0.0", "1"], 12, 1000002),
        ("pi_depth_zero", ["--op", "Pi", "3", "4", "1", "-2", "0"], 13, 1000003),
        ("nan_float_bypass", ["--op", "Phi", "nan", "0", "1", "0"], 1, 1000099),
        ("inf_float_bypass", ["--corridor", "inf", "3", "0.2"], 1, 1000099),
        ("overflow_del_1e200", ["--op", "Del", "1e200", "1e200", "1e200", "1e200"], 19, 1000004),
        ("overflow_corridor_1e308", ["--corridor", "1e308", "1e308", "-1e308"], 19, 1000004),
        ("pipe_sector_overlap", ["--guard", "pipe", "3", "2"], 14, 1000011),
        ("pipe_u64_msb_overlap", ["--guard", "pipe", "0xffffffffffffffff", "1"], 14, 1000011),
        ("pipe_zero_mask", ["--guard", "pipe", "0", "1"], 14, 1000011),
        ("pipe_negative_u64", ["--guard", "pipe", "-1", "1"], 1, 1000099),
        ("bracket_depth_exceeded", ["--guard", "bracket", "11", "10"], 15, 1000012),
        ("bracket_neg_depth", ["--guard", "bracket", "-1", "10"], 15, 1000012),
        ("bracket_zero_ceiling", ["--guard", "bracket", "0", "0"], 15, 1000012),
        ("bracket_i64_overflow", ["--guard", "bracket", "9223372036854775808", "10"], 1, 1000099),
        ("arrow_cycle_numeric_equiv", ["--guard", "arrow", "1", "1.0"], 16, 1000013),
        ("arrow_cycle_negzero_equiv", ["--guard", "arrow", "-0.0", "0"], 16, 1000013),
        ("eq_lock_mismatch", ["--guard", "eq", "6.4", "6.400000000000001", "1"], 17, 1000014),
        ("eq_lock_unlocked_flag0", ["--guard", "eq", "6.4", "6.4", "0"], 17, 1000014),
    ]
    for name, args, exp_rc, exp_st in bypass_vectors:
        rc_m, dm, _, ms = check_mac(args)
        rc_s, ds = check_spark(args)
        ok = (
            rc_m == exp_rc and rc_s == exp_rc
            and dm["status"] == exp_st and ds["status"] == exp_st
            and not dm["ok"] and not ds["ok"]
            and dm["sha256"] == ds["sha256"]
        )
        rec("math_gov_bypass", name, "mac+spark", f"rc={exp_rc} st={exp_st} mac==spark", f"rc={rc_m}/{rc_s} st={dm['status']}", ok, dm["sha256"], ms)

    # 1-bit tamper on MacBook & Spark (LSB flip, MSB flip, 63-hex short)
    _, dm_cor, _, _ = check_mac(["--corridor", "5.0", "3.0", "0.2"])
    pre = dm_cor["receipt_preimage"]
    sha = dm_cor["sha256"]
    for tname, bad_sha in [
        ("tamper_1bit_lsb", sha[:-1] + hex(int(sha[-1], 16) ^ 1)[2:]),
        ("tamper_1bit_msb", hex(int(sha[0], 16) ^ 8)[2:] + sha[1:]),
        ("tamper_63hex_short", sha[:-1]),
        ("tamper_nonhex_g", "g" + sha[1:]),
    ]:
        rc_m, dm, _, _ = check_mac(["--verify-receipt", pre, bad_sha])
        rc_s, ds = check_spark(["--verify-receipt", pre, bad_sha])
        ok = (rc_m == 18 and rc_s == 18 and dm["status"] == 1000015 and ds["status"] == 1000015 and not dm["ok"])
        rec("math_gov_bypass", tname, "mac+spark", "rc=18 status=1000015", f"rc={rc_m}/{rc_s} st={dm['status']}", ok, ds["sha256"])

    # Python Bridge native + fallback negative controls
    for mode, br in [
        ("bridge_native", bridge_mod.HarmoniaOmegaBridge(prefer_native=True)),
        ("bridge_fallback", bridge_mod.HarmoniaOmegaBridge(prefer_native=False)),
    ]:
        r_nan = br.eval_operator("Phi", float("nan"), 1 + 0j)
        r_ovf = br.eval_operator("Del", complex(1e200, 1e200), complex(1e200, 1e200))
        r_cor_ovf = br.eval_corridor(1e308, 1e308, -1e308)
        r_nul_arr = br.check_arrow_acyclic(["foo\x00bar", "baz"])
        v_nul = br.verify_receipt("abc\x00def", sha)
        v_tamper = br.verify_receipt(pre, sha[:-1] + hex(int(sha[-1], 16) ^ 1)[2:])
        ok = (
            not r_nan.ok and r_nan.status == 1000099
            and not r_ovf.ok and r_ovf.status == 1000004
            and not r_cor_ovf.ok and r_cor_ovf.status == 1000004
            and not r_nul_arr.ok and r_nul_arr.status == 1000099
            and v_nul is False and v_tamper is False
        )
        rec("math_gov_bypass", f"{mode}_adversarial_guards", mode, "all 6 refused/False", f"nan={r_nan.status} ovf={r_ovf.status}/{r_cor_ovf.status} nul={r_nul_arr.status}", ok, r_ovf.sha256)

    # === 5. Local Playground HTTP Probes & Zero Guest Telemetry Check ===
    try:
        with urllib.request.urlopen(f"{PG_URL}/api/status", timeout=2) as r:
            pg_up = (r.status == 200)
    except Exception:
        pg_up = False

    if pg_up:
        before_files = sorted(str(p.relative_to(ROOT)) for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.parts)
        req_get = urllib.request.Request(f"{PG_URL}/?q=%3Cscript%3Ealert(1)%3C/script%3E")
        with urllib.request.urlopen(req_get, timeout=3) as resp_home:
            hdrs = {k.lower(): v for k, v in resp_home.headers.items()}
            html = resp_home.read().decode("utf-8")
            no_cookie = "set-cookie" not in hdrs
            csp_ok = "script-src 'self'" in hdrs.get("content-security-policy", "")
            no_reflection = "alert(1)" not in html
            rec(
                "http_playground_zero_telemetry", "public_visit_zero_cookies_csp", PG_URL,
                "200 Set-Cookie=absent script-src='self' no_xss_reflection",
                f"status={resp_home.status} no_cookie={no_cookie} csp={csp_ok} no_refl={no_reflection}",
                resp_home.status == 200 and no_cookie and csp_ok and no_reflection,
            )

        http_attacks = [
            ("pg_ssrf_eval", "POST", "/api/eval", json.dumps({"op": "Phi", "zr": "http://169.254.169.254/", "zi": 0, "wr": 1, "wi": 0}).encode(), {400}),
            ("pg_redos_eval", "POST", "/api/eval", json.dumps({"op": "Phi", "zr": "a" * 4096 + "!", "zi": 0, "wr": 1, "wi": 0}).encode(), {400}),
            ("pg_bad_json", "POST", "/api/eval", b"{bad", {400}),
            ("pg_path_traversal", "GET", "/../../../etc/passwd", None, {403, 404}),
            ("pg_source_server_mjs", "GET", "/server.mjs", None, {403, 404}),
            ("pg_tamper_eval", "POST", "/api/eval", json.dumps({"preset": "canonical", "op": "Sigma", "phi": 5, "psi": 3, "eps": 0.2, "tamperBit": True}).encode(), {200}),
        ]
        for name, meth, path, body, allowed_codes in http_attacks:
            req = urllib.request.Request(f"{PG_URL}{path}", data=body, method=meth)
            if body is not None:
                req.add_header("Content-Type", "application/json")
            try:
                with urllib.request.urlopen(req, timeout=3) as resp:
                    code = resp.status
                    rbody = resp.read().decode("utf-8", errors="replace")
            except urllib.error.HTTPError as e:
                code = e.code
                rbody = e.read().decode("utf-8", errors="replace")
            ok = code in allowed_codes
            if name == "pg_tamper_eval":
                jb = json.loads(rbody)
                ok = ok and (jb.get("tamperDetected") is True and jb.get("harmoniaStatus") == 1000015 and not jb.get("ok"))
            rec("http_playground_zero_telemetry", name, f"{PG_URL}{path}", f"HTTP in {sorted(allowed_codes)}", f"HTTP {code}", ok)

        after_files = sorted(str(p.relative_to(ROOT)) for p in ROOT.rglob("*") if p.is_file() and ".git" not in p.parts)
        telemetry_bytes_written = 0 if before_files == after_files else -1
        rec(
            "http_playground_zero_telemetry", "zero_guest_telemetry_files_written", str(ROOT),
            "0 files added / 0 telemetry bytes", f"file_list_identical={before_files == after_files}",
            telemetry_bytes_written == 0,
        )

    return {
        "total_vectors": len(results),
        "passed_vectors": sum(1 for r in results if r["passed"]),
        "mac_bin_sha256": hashlib.sha256(MAC_BIN.read_bytes()).hexdigest(),
        "linux_bin_sha256": hashlib.sha256(LINUX_BIN.read_bytes()).hexdigest(),
        "bridge_sha256": hashlib.sha256((ROOT / "bridge" / "harmonia_omega_bridge.py").read_bytes()).hexdigest(),
        "playground_live_probed": pg_up,
        "results": results,
    }


if __name__ == "__main__":
    report = run_battery()
    print(json.dumps(report, indent=2))
