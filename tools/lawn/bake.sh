#!/usr/bin/env bash
# From the repository root: bash tools/lawn/bake.sh
# Requires Python 3, C++17, Node.js 18+, ImageMagick 7 and ~800 MB RAM.
set -euo pipefail
src=$(cd "$(dirname "$0")" && pwd)
dst="$src/../../public/assets/textures/courtyard"
mkdir -p "$dst"
work=$(mktemp -d "$src/bake_tmp.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
cd "$work"
"${CXX:-c++}" -std=c++17 -O3 -Wall -Wextra "$src/bake.cpp" -o raster
python3 -B "$src/bake_geometry.py" | ./raster
node "$src/bake_encode.mjs" "$dst"
