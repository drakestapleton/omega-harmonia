#!/usr/bin/env python3
"""Full 3-way verification suite: MacBook Mach-O, Spark AArch64 ELF (+ execpure), and Python math core."""

from __future__ import annotations

import hashlib
import json
import math
import os
import shlex
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "bridge"))
sys.path.insert(0, "/tmp/harmonia-inspect")

import phi_pi_e_math_core as py_core
import harmonia_omega_bridge as bridge_mod

MAC_BIN = ROOT / "bin" / "harmonia-om-macos"
LINUX_BIN = ROOT / "bin" / "harmonia-om-linux"
SPARK_HOST = os.environ.get("SPARK_HOST", "spark")
SPARK_REMOTE_BIN = "/home/drakestapleton/harmonia-om-linux"
SPARK_EXEPURE_BIN = "/home/drakestapleton/harmonia-execpure-harness"

SAMPLES = [
    (3 + 4j, 1 - 2j),
    (2 + 3j, 1 + 1j),
    (-1 - 1j, 4 + 0.5j),
    (0.001 + 0j, 0 + 0.001j),
    (5 + 0j, 5 + 0j),
    (1 + 2j, 3 + 1j),
]


def run_mac(args: list[str]) -> tuple[int, dict]:
    p = subprocess.run([str(MAC_BIN), *args], capture_output=True, text=True, check=False, timeout=5)
    return p.returncode, json.loads(p.stdout.strip())


def run_spark(args: list[str]) -> tuple[int, dict]:
    cmd = " ".join(shlex.quote(a) for a in args)
    p = subprocess.run(
        ["ssh", "-o", "BatchMode=yes", SPARK_HOST, f"{SPARK_REMOTE_BIN} {cmd}"],
        capture_output=True, text=True, check=False, timeout=15,
    )
    return p.returncode, json.loads(p.stdout.strip())


def run_spark_execpure(stdin_line: str) -> tuple[int, dict]:
    p = subprocess.run(
        ["ssh", "-o", "BatchMode=yes", SPARK_HOST, f"{SPARK_EXEPURE_BIN} {SPARK_REMOTE_BIN}"],
        input=stdin_line,
        capture_output=True, text=True, check=False, timeout=15,
    )
    return p.returncode, json.loads(p.stdout.strip())


def main() -> int:
    # 0. Compile execpure sandbox harness on Spark
    harness_src = (ROOT / "scripts" / "spark_execpure_harness.om").read_text()
    comp = subprocess.run(
        ["ssh", "-o", "BatchMode=yes", SPARK_HOST,
         f"~/canon/omega-mv/seed/out/omc > {SPARK_EXEPURE_BIN}.tmp && chmod +x {SPARK_EXEPURE_BIN}.tmp && mv -f {SPARK_EXEPURE_BIN}.tmp {SPARK_EXEPURE_BIN}"],
        input=harness_src, text=True, capture_output=True, check=False,
    )
    assert comp.returncode == 0, f"execpure harness compile failed: {comp.stderr}"

    max_err = 0.0
    parity_rows = []

    ops = [
        ("Phi", lambda z, w: py_core.harmonic_equilibrium(z, w), None),
        ("Pi", lambda z, w: py_core.transcendent_continuity(z, w, n=4), 4),
        ("Eps", lambda z, w: py_core.incremental_insight(z, w), None),
        ("Lam", lambda z, w: py_core.structural_illumination(z, w), None),
        ("Del", lambda z, w: py_core.fusion_transformation(z, w), None),
        ("Psi", lambda z, w: py_core.recursive_animation(z, w), None),
    ]

    for z, w in SAMPLES:
        for op_name, py_fn, n_arg in ops:
            args = ["--op", op_name, repr(z.real), repr(z.imag), repr(w.real), repr(w.imag)]
            if n_arg is not None:
                args.append(str(n_arg))

            rc_m, dm = run_mac(args)
            rc_s, ds = run_spark(args)
            assert rc_m == 0 and rc_s == 0
            assert dm["sha256"] == ds["sha256"], f"Digest mismatch Mac vs Spark for {op_name} ({z},{w})"
            assert dm["receipt_preimage"] == ds["receipt_preimage"]
            assert dm["sha256"] == hashlib.sha256(dm["receipt_preimage"].encode()).hexdigest()

            py_val = py_fn(z, w)
            om_val = complex(dm["real"], dm["imag"])
            err = abs(om_val - py_val)
            max_err = max(max_err, err)
            assert err <= 1e-12, f"Parity error {err} > 1e-12 for {op_name} ({z},{w})"
            parity_rows.append((op_name, z, w, err, dm["sha256"], dm["real_bits"], ds["real_bits"]))

    # Canonical 6.4 corridor fixture + execpure verification
    cor_args = ["--corridor", "5.0", "3.0", "0.2"]
    rc_m, dm_cor = run_mac(cor_args)
    rc_s, ds_cor = run_spark(cor_args)
    rc_x, dx_cor = run_spark_execpure("corridor 5.0 3.0 0.2\n")
    assert rc_m == 0 and rc_s == 0 and rc_x == 0
    assert dm_cor["sigma"] == 6.4 and ds_cor["sigma"] == 6.4 and dx_cor["sigma"] == 6.4
    assert dm_cor["sha256"] == ds_cor["sha256"] == dx_cor["sha256"]

    # Negative controls: MacBook vs Spark vs execpure
    neg_cases = [
        (["--op", "Omega", "1", "1", "2", "-1"], "op Omega 1 1 2 -1\n", 11, 1000001),
        (["--op", "Pi", "1", "1", "0", "0", "4"], "op Pi 1 1 0 0 4\n", 12, 1000002),
        (["--op", "Pi", "1", "1", "2", "0", "0"], "op Pi 1 1 2 0 0\n", 13, 1000003),
        (["--guard", "pipe", "1", "2"], "guard pipe 1 2\n", 0, 0),
        (["--guard", "pipe", "3", "2"], "guard pipe 3 2\n", 14, 1000011),
        (["--guard", "bracket", "4", "10"], "guard bracket 4 10\n", 0, 0),
        (["--guard", "bracket", "11", "10"], "guard bracket 11 10\n", 15, 1000012),
        (["--guard", "arrow", "1", "2", "3", "4"], "guard arrow 1 2 3 4\n", 0, 0),
        (["--guard", "arrow", "1", "2", "3", "1"], "guard arrow 1 2 3 1\n", 16, 1000013),
        (["--guard", "eq", "6.4", "6.4", "1"], "guard eq 6.4 6.4 1\n", 0, 0),
        (["--guard", "eq", "6.4", "7.0", "1"], "guard eq 6.4 7.0 1\n", 17, 1000014),
        (["--guard", "omega"], "guard omega\n", 11, 1000001),
        (["--guard", "pi-zero"], "guard pi-zero\n", 12, 1000002),
        (["--guard", "sector-ok"], "guard sector-ok\n", 0, 0),
        (["--guard", "sector-fail"], "guard sector-fail\n", 14, 1000011),
        (["--guard", "depth-ok"], "guard depth-ok\n", 0, 0),
        (["--guard", "depth-fail"], "guard depth-fail\n", 15, 1000012),
        (["--guard", "dag-ok"], "guard dag-ok\n", 0, 0),
        (["--guard", "dag-fail"], "guard dag-fail\n", 16, 1000013),
        (["--guard", "lock-ok"], "guard lock-ok\n", 0, 0),
        (["--guard", "lock-fail"], "guard lock-fail\n", 17, 1000014),
    ]
    neg_rows = []
    for argv_case, stdin_case, exp_rc, exp_status in neg_cases:
        rc_m, dm = run_mac(argv_case)
        rc_s, ds = run_spark(argv_case)
        rc_x, dx = run_spark_execpure(stdin_case)
        assert rc_m == exp_rc and rc_s == exp_rc and rc_x == exp_rc
        assert dm["status"] == exp_status and ds["status"] == exp_status and dx["status"] == exp_status
        assert dm["sha256"] == ds["sha256"] == dx["sha256"]
        assert dm["sha256"] == hashlib.sha256(dm["receipt_preimage"].encode()).hexdigest()
        neg_rows.append((argv_case, exp_rc, exp_status, dm["sha256"]))

    # 1-bit receipt tamper negative control (both Mac and Spark)
    tampered = dm_cor["sha256"][:-1] + hex(int(dm_cor["sha256"][-1], 16) ^ 1)[2:]
    rc_vm, dvm = run_mac(["--verify-receipt", dm_cor["receipt_preimage"], dm_cor["sha256"]])
    rc_vs, dvs = run_spark(["--verify-receipt", ds_cor["receipt_preimage"], ds_cor["sha256"]])
    assert rc_vm == 0 and rc_vs == 0 and dvm["ok"] and dvs["ok"]

    rc_tm, dtm = run_mac(["--verify-receipt", dm_cor["receipt_preimage"], tampered])
    rc_ts, dts = run_spark(["--verify-receipt", ds_cor["receipt_preimage"], tampered])
    assert rc_tm == 18 and rc_ts == 18 and dtm["status"] == 1000015 and dts["status"] == 1000015

    # Bridge parity (native vs fallback)
    native_bridge = bridge_mod.HarmoniaOmegaBridge(prefer_native=True)
    fallback_bridge = bridge_mod.HarmoniaOmegaBridge(prefer_native=False)
    assert native_bridge.native_available
    assert not fallback_bridge.native_available

    for op_name, _, n_arg in ops:
        rn = native_bridge.eval_operator(op_name, 3 + 4j, 1 - 2j, n=n_arg or 1)
        rf = fallback_bridge.eval_operator(op_name, 3 + 4j, 1 - 2j, n=n_arg or 1)
        assert abs(rn.value - rf.value) <= 1e-12
        assert rn.backend == "omega-om2-native" and rf.backend == "python-fallback"

    sn = native_bridge.eval_corridor(5.0, 3.0, 0.2)
    sf = fallback_bridge.eval_corridor(5.0, 3.0, 0.2)
    assert sn.value == 6.4 and sf.value == 6.4 and sn.sha256 == sf.sha256
    assert native_bridge.verify_receipt(sn.receipt_preimage, sn.sha256)
    assert not native_bridge.verify_receipt(sn.receipt_preimage, tampered)

    summary = {
        "parity_cases": len(parity_rows),
        "max_complex_error": max_err,
        "corridor_6_4_sha256": dm_cor["sha256"],
        "guard_and_negative_cases": len(neg_rows),
        "execpure_verified": True,
        "tamper_1bit_detected_mac_and_spark": True,
        "mac_bin_sha256": hashlib.sha256(MAC_BIN.read_bytes()).hexdigest(),
        "linux_bin_sha256": hashlib.sha256(LINUX_BIN.read_bytes()).hexdigest(),
        "sample_rows": [
            {"op": r[0], "z": str(r[1]), "w": str(r[2]), "err": r[3], "sha256": r[4], "mac_bits": r[5], "spark_bits": r[6]}
            for r in parity_rows[:6]
        ],
        "neg_rows": [
            {"args": r[0], "rc": r[1], "status": r[2], "sha256": r[3]}
            for r in neg_rows
        ],
    }
    print(json.dumps(summary, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
