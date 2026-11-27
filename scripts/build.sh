#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN_DIR="$ROOT/bin"
mkdir -p "$BIN_DIR"

UNITS=(
  "$ROOT/om/sha256.om"
  "$ROOT/om/fmath.om"
  "$ROOT/om/f64codec.om"
  "$ROOT/om/harmonia_ops.om"
  "$ROOT/om/harmonia_main.om"
)

MODE="${1:-all}"
MAC_OMC="${MAC_OMC:-$HOME/.local/bin/omc}"
SPARK_HOST="${SPARK_HOST:-spark}"
SPARK_OMC="${SPARK_OMC:-/home/drakestapleton/canon/omega-mv/seed/out/omc}"
SPARK_OMC_PIN="28fca13d44054e26f78c33d1753fd5c005d08e9144d95985c90bd75b60885072"

build_macos() {
  local tmp_om tmp_bin out_bin
  tmp_om="$(mktemp /tmp/harmonia_macos.XXXXXX)"
  tmp_bin="$BIN_DIR/harmonia-om-macos.tmp"
  out_bin="$BIN_DIR/harmonia-om-macos"
  {
    printf 'target a64macos\n'
    printf 'om2\n'
    cat "${UNITS[@]}"
  } > "$tmp_om"
  "$MAC_OMC" < "$tmp_om" > "$tmp_bin"
  rm -f "$tmp_om"
  chmod +x "$tmp_bin"
  codesign -s - -f "$tmp_bin" >/dev/null 2>&1
  mv -f "$tmp_bin" "$out_bin"
  echo "MACOS_BIN=$out_bin"
  shasum -a 256 "$out_bin"
}

build_spark() {
  local tmp_om out_bin spark_bin
  tmp_om="$(mktemp /tmp/harmonia_linux.XXXXXX)"
  out_bin="$BIN_DIR/harmonia-om-linux"
  spark_bin="/home/drakestapleton/harmonia-om-linux"
  {
    printf 'om2\n'
    cat "${UNITS[@]}"
  } > "$tmp_om"
  local actual_pin
  actual_pin="$(ssh -o BatchMode=yes "$SPARK_HOST" "sha256sum $SPARK_OMC | awk '{print \$1}'")"
  if [[ "$actual_pin" != "$SPARK_OMC_PIN" ]]; then
    rm -f "$tmp_om"
    echo "ERROR: Spark omc sha256 mismatch: got $actual_pin, expected $SPARK_OMC_PIN" >&2
    exit 2
  fi
  ssh -o BatchMode=yes "$SPARK_HOST" "$SPARK_OMC > ${spark_bin}.tmp && chmod +x ${spark_bin}.tmp && mv -f ${spark_bin}.tmp ${spark_bin}" < "$tmp_om"
  rm -f "$tmp_om"
  scp -q -o BatchMode=yes "${SPARK_HOST}:${spark_bin}" "${out_bin}.tmp"
  chmod +x "${out_bin}.tmp"
  mv -f "${out_bin}.tmp" "$out_bin"
  echo "SPARK_BIN=$out_bin"
  shasum -a 256 "$out_bin"
}

case "$MODE" in
  macos)
    build_macos
    ;;
  spark)
    build_spark
    ;;
  all)
    build_macos
    build_spark
    ;;
  *)
    echo "usage: $0 [macos|spark|all]" >&2
    exit 1
    ;;
esac
