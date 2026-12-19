#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

case "$(uname -s)" in
    Linux) os=linux; ext="" ;;
    Darwin) os=macos; ext="" ;;
    MINGW*|MSYS*|CYGWIN*) os=windows; ext=".exe" ;;
    *) echo "Unsupported OS" >&2; exit 1 ;;
esac

case "$(uname -m)" in
    x86_64|amd64) arch=x64 ;;
    arm64|aarch64) arch=arm64 ;;
    *) echo "Unsupported arch" >&2; exit 1 ;;
esac

cargo build --release

out="build/MistralDesk-$os-$arch"
rm -rf "$out"
mkdir -p "$out"
cp "build/release/mistraldesk$ext" "$out/MistralDesk$ext"

# Nettoyage des artefacts intermédiaires
rm -rf build/debug build/release build/CACHEDIR.TAG build/.rustc_info.json

echo "Packaged in $out"
