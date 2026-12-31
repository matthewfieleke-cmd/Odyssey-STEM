"""Construct the bake geometry only. Pipe to bake.cpp via bake.sh.

Call the original study's tuft() and blade() on an unbroken 1.2 m repeat.
There is no path worn into the field. The seed, two planting densities,
blade curvature, shading, quantized linear colors and substrate match the study.
"""
from array import array
import struct
import sys
import build_grass as g

SPAN = 1.2
N = g.N * 2
g.rng.seed(g.SEED)
# Sample a torus by wrapping integer noise cells. Rounding the number of cells
# per repeat prevents cutting a fraction of a coherent patch at a tile edge.
origin_x = origin_z = 0.


def periodic_noise(x, z, scale, k=0):
    n = round(scale * SPAN)
    x, z = (x + origin_x) * n / SPAN, (z + origin_z) * n / SPAN
    i, j = g.math.floor(x), g.math.floor(z)
    u, v = x - i, z - j
    u, v = u*u*(3-2*u), v*v*(3-2*v)

    def val(a, b):
        return g.cell(a % n, b % n, k)

    return (((1-u)*val(i,j) + u*val(i+1,j)) * (1-v) +
            ((1-u)*val(i,j+1) + u*val(i+1,j+1)) * v)


def field(x, z):
    return (.005*(periodic_noise(x,z,8,2)-.5) +
            .0025*(periodic_noise(x,z,31)-.5))


def carpet():
    # Same mossy-soil vertex recipe as the study. Reuse the last row and
    # column's colors from the first to make the textured surface periodic.
    b = g.Mesh("Moss and soil")
    values = [[g.uni(.72, 1.05) for _ in range(N)] for _ in range(N)]
    for j in range(N + 1):
        for i in range(N + 1):
            x, z = i*SPAN/N, j*SPAN/N
            h = .002
            n = g.unit(field(x-h,z)-field(x+h,z), 2*h,
                       field(x,z-h)-field(x,z+h))
            m = .7*periodic_noise(x,z,9,3)+.3*periodic_noise(x,z,42,9)
            color = g.mul(g.mix((77,79,40),(65,92,39),m),values[j%N][i%N])
            a = b.point((x,field(x,z),z),n,color)
            if i and j:
                b.quad(a-N-2,a-1,a,a-N-1)
    return b


def emit(mesh):
    vec = struct.Struct('<6f4B')
    buf = bytearray()
    for xyz, normal, rgba in zip(mesh.pos, mesh.normal, mesh.rgb):
        buf.extend(vec.pack(*xyz, *normal, *rgba))
    idx = array('I', (v for face in mesh.tri for v in face))
    assert idx.itemsize == 4 and sys.byteorder == 'little'
    stream = sys.stdout.buffer
    stream.write(struct.pack('<II',len(mesh.pos),len(mesh.tri)))
    stream.write(buf)
    stream.write(idx.tobytes())
    print(f"{mesh.name}: {len(mesh.pos):,} vertices, {len(mesh.tri):,} triangles",
          file=sys.stderr)


if __name__ == '__main__':
    emit(carpet())
    # A fan grows at its own local origin to avoid the source study's
    # rectangular curb trim. Translate after generation, wrapping in the
    # rasterizer. Field and hue sampling already use the tile-space origin.
    g.noise, g.terrain = periodic_noise, field
    g.low, g.lawn = g.Mesh("Low leaves"), g.Mesh("Mown grass")
    for mesh, grid in ((g.low, 64), (g.lawn, 90)):
        for j in range(grid):
            for i in range(grid):
                origin_x, origin_z = ((v+g.uni(-.05,1.05))*SPAN/grid for v in (i,j))
                first = len(mesh.pos)
                g.tuft(0,0,mesh)
                for n in range(first, len(mesh.pos)):
                    x, y, z = mesh.pos[n]
                    mesh.pos[n] = x+origin_x, y, z+origin_z
        emit(mesh)
