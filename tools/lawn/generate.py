#!/usr/bin/env python3
"""Deterministically generate the three uncompressed Abbey Lawn source meshes.

Run with Python 3.10+ and the adjacent build_grass.py study. Output is a glTF 2
binary in metres. Draco packing is a separate step. All randomness is local.
"""
import argparse
import json
import math
import random
import struct
from dataclasses import dataclass
from math import cos, sin, hypot, pi, sqrt
from pathlib import Path

from build_grass import Mesh, SEED, clamp, mix, mul, noise, unit

ROOT_Y = -0.003
GOLDEN = pi * (3 - sqrt(5))


@dataclass(frozen=True)
class Patch:
    name: str
    radius: float
    feather: float
    blades: int
    low: int
    segments: int
    width: tuple
    fan_size: tuple
    budget: tuple


PATCHES = (
    Patch('LawnPatchHero', .28, .22, 720, 188, 3, (.0022, .004), (4, 7), (3200, 4200)),
    Patch('LawnPatchMid',  .45, .351, 280, 0, 2, (.0042, .007), (2, 4), (750, 1000)),
    Patch('LawnPatchFar',  .65, .507, 130, 0, 1, (.007, .011), (1, 2), (180, 260)),
)


def radial_quantile(p, fraction):
    """Invert the disc-area CDF for density 1-smoothstep(feather,radius,r)."""
    a, b = p.feather, p.radius - p.feather

    def area(r):
        if r <= a:
            return r*r/2
        u = (r - a) / b
        # Integrate r * (1 - 3u^2 + 2u^3) dr.
        return (a*a/2 + a*b*(u-u**3+.5*u**4)
                + b*b*(u*u/2-.75*u**4+.4*u**5))

    target = area(p.radius) * fraction
    lo, hi = 0., p.radius
    for _ in range(32):
        middle = (lo + hi) * .5
        if area(middle) < target:
            lo = middle
        else:
            hi = middle
    return (lo + hi) * .5


def fan_centres(p, rnd):
    # Equal probability per annulus, then break the phyllotactic lattice with
    # area-scaled angular jitter. Weight by blade count, not the number of fans.
    first, offset = 0, rnd.uniform(-pi, pi)
    i = 0
    while first < p.blades:
        count = min(p.blades - first, rnd.randint(*p.fan_size))
        q = (first + count * rnd.uniform(.08, .92)) / p.blades
        r = radial_quantile(p, q)
        phi = offset + GOLDEN*i + rnd.uniform(-.74, .74) / sqrt(i+1)
        yield count, r*cos(phi), r*sin(phi)
        first += count
        i += 1


def blade(m, p, rnd, x, z, angle, height, width, lean, bend, color, clipped, low, seed):
    """Sample the study's circular centreline and twisted, bevelled strip."""
    segments = 2 if low else p.segments
    sections = {1: (0., 1.), 2: (0., .55, 1.), 3: (0., .39, .74, 1.)}[segments]
    skew, twist = rnd.uniform(-.85, .85), rnd.uniform(-1.05, 1.05)
    length = (height - ROOT_Y)*bend / (sin(lean+bend)-sin(lean))
    # Keep the entire rest pose inside the support disc. Turn just the few
    # outward-pointing blades whose tips would cross the feather boundary.
    reach = length * (cos(lean)-cos(lean+bend)) / bend
    if hypot(x+reach*cos(angle), z+reach*sin(angle)) + width*.5 >= p.radius:
        angle = math.atan2(-z, -x) + rnd.uniform(-.95, .95)
    dx, dz = cos(angle), sin(angle)
    profile = lambda t: .86 + .52*t - (.86 if clipped else 1.13)*t*t
    # Width denotes the widest sampled cross-section in metres.
    max_profile = max(profile(t) for t in sections)
    prev = None
    start = len(m.pos)
    for t in sections:
        tilt = lean + bend*t
        horizontal = length*(cos(lean)-cos(tilt))/bend
        rise = length*(sin(tilt)-sin(lean))/bend
        centre = (x+horizontal*dx, ROOT_Y+rise, z+horizontal*dz)
        s = skew + twist*t
        side = (-dz*cos(s)-dx*cos(tilt)*sin(s), sin(tilt)*sin(s),
                dx*cos(s)-dz*cos(tilt)*sin(s))
        # Pin both root vertices at -3 mm. Keep both cut corners at exactly
        # the tip height supplied to the bending shader.
        if t == 0 or t == 1:
            side = unit(side[0], 0., side[2])
        normal = unit(-dx*cos(tilt)*cos(s)+dz*sin(s), .44+sin(tilt)*cos(s),
                      -dz*cos(tilt)*cos(s)-dx*sin(s))
        rgb = mul(mix(color,(192,177,84),.067*t*t), .56+.53*sqrt(t))
        if t == 1 and not clipped:
            tip = m.point(centre, normal, rgb, (.5,1.))
            m.tri.append((prev,prev+1,tip))
        else:
            half = width*.5*profile(t)/max_profile
            for sign in (-1,1):
                pos = tuple(v+sign*half*r for v,r in zip(centre,side))
                n = unit(*(v+.14*sign*r for v,r in zip(normal,side)))
                vertex = m.point(pos,n,mul(rgb,1.+sign*.035),((sign+1)*.5,t))
            if prev is not None:
                m.quad(prev,prev+1,vertex,vertex-1)
            prev = vertex-1
    count = len(m.pos)-start
    assert count == 2*segments + 1 + int(clipped)
    m.anchor.extend([(x,z)]*count)
    m.control.extend([(height,seed)]*count)


def generate(p, index):
    rnd = random.Random(SEED + 223*index)
    uniform = rnd.uniform
    m = Mesh(p.name)
    m.anchor, m.control = [], []
    # Stratify the random seeds for distinct blade phases even at 12 bits.
    phases = [(i+uniform(.2,.8))/p.blades for i in range(p.blades)]
    rnd.shuffle(phases)
    low_mask = [True]*p.low + [False]*(p.blades-p.low)
    rnd.shuffle(low_mask)
    clipped = round(.43*p.blades)
    cuts = [True]*clipped + [False]*(p.blades-clipped)
    rnd.shuffle(cuts)
    i = 0
    for count, cx, cz in fan_centres(p, rnd):
        vigor = noise(cx,cz,7,2)*.62+noise(cx,cz,19,4)*.38
        hue = noise(cx,cz,5,6)*.7+noise(cx,cz,15,1)*.3
        facing = 1.2+2.8*(noise(cx,cz,6,7)-.5)+uniform(-.45,.45)
        color = mul(mix((62,101,48),(126,145,54),hue), uniform(.90,1.10))
        fan_height = uniform(.039,.046)*(.94+.12*vigor)
        for j in range(count):
            low = low_mask[i]
            angle = GOLDEN*j+facing+uniform(-.48,.48)
            delta = uniform(.001,.008)
            x,z = cx+delta*cos(angle), cz+delta*sin(angle)
            if hypot(x,z) > p.radius-p.width[1]*.5:
                x,z = cx-delta*cos(angle), cz-delta*sin(angle)
            angle += .8*sin(facing-angle)
            if low:
                lean, bend = uniform(.35,.72), uniform(.68,1.33)
                height = uniform(.022,.035)
            else:
                lean, bend = uniform(.07,.40), uniform(.42,1.16)
                # Retain the study's fan-to-fan height variations, sampled
                # conditionally to avoid a pile-up of tips at the cut limits.
                floor = .036 if p.segments == 3 else .035
                height = uniform(max(floor,.82*fan_height),min(.048,1.08*fan_height))
            # Bound excessive lateral extension for shallow low leaves.
            while (height-ROOT_Y)*bend/(sin(lean+bend)-sin(lean)) > .069:
                if low:
                    lean, bend = uniform(.35,.72), uniform(.68,1.33)
                else:
                    lean, bend = uniform(.07,.40), uniform(.42,1.16)
            rgb = mul(color, uniform(.86,1.12)*(.92 if low else 1))
            blade(m,p,rnd,x,z,angle,height,uniform(*p.width),lean,bend,rgb,
                  cuts[i],low,phases[i])
            i += 1
    assert i == p.blades
    assert p.budget[0] <= len(m.tri) <= p.budget[1]
    assert max(hypot(x,z) for x,y,z in m.pos) <= p.radius
    assert all(abs(math.hypot(*n)-1) < 1e-6 for n in m.normal)
    assert len(m.anchor) == len(m.control) == len(m.pos)
    assert all(y == ROOT_Y for (_,y,_),(_,v) in zip(m.pos,m.uv) if v==0.)
    assert all(abs(y-h)<1e-7 for (_,y,_),(_,v),(h,_) in zip(m.pos,m.uv,m.control) if v==1.)
    m.extras = dict(radius=p.radius, featherStart=p.feather, bladeCount=p.blades,
                    clippedCount=clipped, understoryCount=p.low)
    return m


def export(path, meshes):
    doc = dict(asset=dict(version='2.0',generator='Abbey Courtyard Lawn'),
               scene=0, scenes=[dict(nodes=list(range(len(meshes))))],
               meshes=[],nodes=[],accessors=[],bufferViews=[],
               materials=[dict(name='AbbeyMownGrass',alphaMode='OPAQUE',doubleSided=True,
                               pbrMetallicRoughness=dict(metallicFactor=0.,roughnessFactor=.89))])
    data = bytearray()

    def accessor(rows, fmt, ctype, kind, target=34962, bounds=False):
        data.extend(bytes(-len(data)%4))
        start = len(data)
        pack = struct.Struct('<'+fmt).pack
        for row in rows:
            data.extend(pack(*row))
        doc['bufferViews'].append(dict(buffer=0,byteOffset=start,
                                       byteLength=len(data)-start,target=target))
        a = dict(bufferView=len(doc['bufferViews'])-1,componentType=ctype,
                 count=len(rows)*(3 if kind=='SCALAR' else 1),type=kind)
        if ctype == 5121:
            a['normalized'] = True
        if bounds:
            # Store the actual float32 extrema referenced by the accessor.
            xyz = list(zip(*struct.iter_unpack('<3f',data[start:])))
            a.update(min=list(map(min,xyz)),max=list(map(max,xyz)))
        doc['accessors'].append(a)
        return len(doc['accessors'])-1

    for m in meshes:
        attrs = dict(POSITION=accessor(m.pos,'3f',5126,'VEC3',bounds=True),
                     NORMAL=accessor(m.normal,'3f',5126,'VEC3'),
                     COLOR_0=accessor(m.rgb,'4B',5121,'VEC4'),
                     TEXCOORD_0=accessor(m.uv,'2f',5126,'VEC2'),
                     TEXCOORD_1=accessor(m.anchor,'2f',5126,'VEC2'),
                     TEXCOORD_2=accessor(m.control,'2f',5126,'VEC2'))
        idx = accessor(m.tri,'3H',5123,'SCALAR',34963)
        doc['nodes'].append(dict(name=m.name,mesh=len(doc['meshes']),extras=m.extras))
        doc['meshes'].append(dict(name=m.name,primitives=[
            dict(attributes=attrs,indices=idx,material=0,mode=4)]))
        print(m.name, len(m.pos),'vertices,',len(m.tri),'triangles',m.extras)
    doc['buffers'] = [dict(byteLength=len(data))]
    header = json.dumps(doc,separators=(',',':')).encode()
    header += b' '*(-len(header)%4)
    data.extend(bytes(-len(data)%4))
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(header)+len(data),
                                 len(header),b'JSON')+header+
                     struct.pack('<I4s',len(data),b'BIN\0')+data)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',nargs='?',type=Path,default=Path('lawn-work/source.glb'))
    args = parser.parse_args()
    export(args.output,[generate(p,i) for i,p in enumerate(PATCHES)])
