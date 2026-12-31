#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
compiler="${BLOOD:-blood}"
umask 077
# Keep compiler state on a POSIX filesystem even if the checkout is on NTFS.
cache="${UNDERSTUDY_CACHE:-$(mktemp -d "${TMPDIR:-/tmp}/understudy.XXXXXXXX")}"
export XDG_CACHE_HOME="$cache/xdg"
unset BLOOD_CPU
mkdir -p "$XDG_CACHE_HOME" docs/play
cd company
"$compiler" --version
"$compiler" --db "$cache/db" check
"$compiler" --db "$cache/db" test
BLOOD_CPU=-mno-simd128 "$compiler" --db "$cache/db" build company --emit cdylib --target wasm32-unknown-unknown --release -o ../docs/play/game.wasm
chmod 0644 ../docs/play/game.wasm
