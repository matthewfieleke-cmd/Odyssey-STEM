# Rebuild the Abbey lawn

Run from the repository root with Python 3.10+, Node.js 22+, a C++17 compiler, ImageMagick 7 and Chromium with WebGL2. The tooling has an isolated package lock. It does not change the application dependencies. The ground bake requires roughly 800 MB of free memory.

```sh
T=tools/lawn
W=$T/work
npm ci --prefix "$T" --ignore-scripts
python3 -B "$T/generate.py" "$W/source.glb"
node "$T/compress.mjs" "$W/source.glb" public/assets/models/courtyard/AbbeyLawnGrass.glb "$W"
bash "$T/bake.sh"
CHROMIUM=/usr/bin/chromium node "$T/verify.mjs" "$W"
```

Set `LAWN_SWIFTSHADER=1` for Chromium software WebGL2 on a headless machine. The optional final flag `--decode-only` skips the camera renders. The checks write local reports, a decoded control GLB, and the frame captures into the work directory. The committed results are [here](../../docs/lawn).

- `generate.py` uses the study's curvature, linear color and normal calculations. Each clipped single-segment Far blade needs four vertices and two triangles. Each tapered blade needs three vertices and one triangle. This gives 186 triangles with 130 blades.
- `compress.mjs` retains float32 positions, UVs and normals without quantization. Both the reconstructed accessor data and the r187 loader's attribute values are checked against the uncompressed source.
- `bake_geometry.py` calls the original tuft and blade functions. It removes the curb fade, wraps the noise field and doubles both grid dimensions for a continuous 1.2 m tile. The orthographic pass wraps triangles after interpolation. The encoder checks all three channel sets, the blue mask, normal lengths and boundary RMS relative to interior neighbor differences.
- `render.mjs` uses the exact GLB and three textures on a 24 × 30 m plot in a separate WebGL2 scene. It renders a ground-only control and a three-tier comparison, then tests an explicit GPU contact field and its release. The optional helper assumes unit scale, world identity for the parent and horizontal ground. Its reference distance policy follows the camera. The game supplies wildlife visibility, the terrain mask and the evolving pressure field. Preserve coverage and deformation in any custom shadow pass.
