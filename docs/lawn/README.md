# Abbey Courtyard lawn · Three.js r187

[Draco GLB](../../public/assets/models/courtyard/AbbeyLawnGrass.glb) · [Ground maps](../../public/assets/textures/courtyard) · [Two camera heights](AbbeyLawn-WebGL2.jpg) · [Example and checks](../../tools/lawn)

Load once with `GLTFLoader` and `DRACOLoader.setDecoderPath('/draco/')`. Extract the three direct children by name. Create one `InstancedMesh` per tier and keep the source scene out of the render tree. The GLB stores only the source patches. Units are metres with Y up.

| Mesh | Vertices | Triangles | Blades (flat) | Feather start → radius | XZ distance |
| --- | ---: | ---: | ---: | ---: | ---: |
| LawnPatchHero | 4,974 | 3,534 | 720 (310) | 0.220 → 0.280 m | 0–3 m |
| LawnPatchMid | 1,520 | 960 | 280 (120) | 0.351 → 0.450 m | 3–18 m |
| LawnPatchFar | 446 | 186 | 130 (56) | 0.507 → 0.650 m | 14–35 m |

**Placement.** In `greatHallCourtyardGeometry.ts`, anchor the instance origin to the lawn slab top (−0.018 m). Roots already sit 3 mm below that. Replace the old interior scatter, preserve its exclusions, and mask boundaries by blade root. Apply seeded yaw. The 720 m² test uses staggered spacings of 0.16 / 0.39 / 0.68 m. Stagger opaque blade contraction over 2.45–3.35, 14–18 and 27–35 m. Use the same field around visible animal close-ups. Keep the baked ground continuously visible. On slower devices thin the instances and reduce draw distances first. Ground alone is the fallback.

**Shading and contact.** Keep the shared opaque double-sided `AbbeyMownGrass` material, linear UNORM8 RGBA vertex colors, roughness 0.89 and metalness 0. Preserve the upward lighting normal on backfaces. Transform `uv1.xy` from local root XZ through the instance before sampling pressure. Use `uv.y` for arc position, `uv2.x` for tip height and `uv2.y` for phase. Apply the same world offset to both edges. The optional [batch helper](../../tools/lawn/instancing.mjs) accepts a signed floating-point field of pressure, dx and dz from the engine.

**Ground.** Set all three maps to repeat on continuous UVs `(worldX, −worldZ) / 1.2` across slab joins. With TextureLoader keep flipY enabled. Use sRGB only for albedo. Normal is OpenGL tangent space. ORM is linear with AO in red, roughness in green and zero blue. The 1024² maps come from a wrapped 4×4 supersampled orthographic bake of the study’s leaves and mossy soil.

**Verification.** 380,508 bytes. [Khronos](draco-stats.json) reported 0 errors and 0 warnings before compression, on the Draco container and after independent decompression. The validator itself skips Draco payloads. All 21 arrays matched after decoding. [r187 WebGL2](three-r187.json) preserved all six attributes, zero split blades, zero tip error and a maximum root midpoint discrepancy below 0.000034 mm. In the two SwiftShader views, no pixel had all RGB channels below 20 and the largest mean-channel shift from the ground-only control was 1.34/255. Check motion and frame time on target hardware before shipping.
