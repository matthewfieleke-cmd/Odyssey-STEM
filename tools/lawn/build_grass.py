"""Rebuild the courtyard study with Python 3. No dependencies. glTF axes, in metres."""
import json
import math
import random
import struct
from pathlib import Path

SEED = 1827
DENSITY = 1.0       # Relative number of root clusters
HEIGHT = 1.0        # Blade length multiplier
OUTPUT = Path(__file__).with_name('Cathedral-lawn.glb')

rng = random.Random(SEED)
rand, uni = rng.random, rng.uniform
sin, cos, pi = math.sin, math.cos, math.pi
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def mix(a,b,t): return tuple(v + (w-v)*t for v,w in zip(a,b))
def mul(a,t): return tuple(v*t for v in a)
def unit(x,y,z):
    s = 1/math.sqrt(x*x+y*y+z*z)
    return x*s,y*s,z*s

def cell(i,j,k):
    v = sin(115.31*i+239.21*j+93.87*k)*99191.43
    return v - math.floor(v)
def noise(x,z,scale,k=0):
    x,z = x*scale,z*scale
    i,j = math.floor(x),math.floor(z)
    u,v = x-i,z-j
    u,v = u*u*(3-2*u),v*v*(3-2*v)
    return ((1-u)*cell(i,j,k)+u*cell(i+1,j,k))*(1-v) + ((1-u)*cell(i,j+1,k)+u*cell(i+1,j+1,k))*v
def terrain(x,z):
    return .005*(noise(x,z,8,2)-.5) + .0025*(noise(x,z,31)-.5) - .002*clamp((z-.230)/.070)

class Mesh:
    def __init__(self,name):
        self.name = name
        self.pos,self.normal,self.rgb,self.uv,self.tri = [],[],[],[],[]
    def point(self,xyz,n,rgb,uv=(0,0)):
        self.pos.append(xyz)
        self.normal.append(n)
        self.rgb.append(tuple(round(255*clamp((v/255+0.055)/1.055)**2.4) for v in rgb)+(255,))
        self.uv.append(uv)
        return len(self.pos)-1
    def quad(self,a,b,c,d): self.tri.extend(((a,b,c),(c,d,a)))

bed,low,lawn,stone = [Mesh(s) for s in
    ['Moss and soil','Low leaves','Mown grass','Path edge']]
# An undulating substrate fills gaps under the leaf geometry.
N = 36
for j in range(N+1):
    for i in range(N+1):
        x,z = i*.60/N-.30,j*.60/N-.30
        du = .002
        n = unit(terrain(x-du,z)-terrain(x+du,z),2*du,terrain(x,z-du)-terrain(x,z+du))
        moss = .7*noise(x,z,9,3)+.3*noise(x,z,42,9)
        rgb = mul(mix((77,79,40),(65,92,39),moss),uni(.72,1.05))
        a = bed.point((x,terrain(x,z),z),n,rgb,(i/N,j/N))
        if i and j: bed.quad(a-N-2,a-1,a,a-N-1)

# Each blade follows a curved centreline of constant arc length.
# Width is kept through the middle of the blade, ending with a clipped edge or natural tip.
# TEXCOORD_0.y is distance along the blade normalized from root (0) to tip (1).
def blade(mesh,x,z,angle,length,width,lean,bend,col):
    y = terrain(x,z)-.0028
    dx,dz = cos(angle),sin(angle)
    skew,twist = uni(-.85,.85),uni(-1.05,1.05)
    clipped = mesh is lawn and rand() < .43
    sections = (0.,.55,1.) if mesh is low else (0.,.39,.74,1.)
    prev = None
    for t in sections:
        tilt = lean+bend*t
        horizontal = length*(cos(lean)-cos(tilt))/bend
        rise = length*(sin(tilt)-sin(lean))/bend
        cx,cy,cz = x+horizontal*dx, y+rise, z+horizontal*dz
        # Rotate the width axis around the centreline tangent.
        s = skew+twist*t
        side = (-dz*cos(s)-dx*cos(tilt)*sin(s),sin(tilt)*sin(s),dx*cos(s)-dz*cos(tilt)*sin(s))
        nx = -dx*cos(tilt)*cos(s)+dz*sin(s)
        nz = -dz*cos(tilt)*cos(s)-dx*sin(s)
        normal = unit(nx,.44+sin(tilt)*cos(s),nz)
        shade = .56+.53*math.sqrt(t)
        color = mul(mix(col,(192,177,84),.067*t*t),shade)
        if t == 1 and not clipped:
            a = mesh.point((cx,cy,cz),normal,color,(.5,1.))
            mesh.tri.append((prev,prev+1,a))
        else:
            half = width*.5*(.86+.52*t-(.86 if clipped else 1.13)*t*t)
            for sign in (-1,1):
                p = tuple(v+sign*half*r for v,r in zip((cx,cy,cz),side))
                n = unit(*(v+.14*sign*r for v,r in zip(normal,side)))
                a = mesh.point(p,n,mul(color,1.+sign*.035),((sign+1)*.5,t))
            if prev is not None: mesh.quad(prev,prev+1,a,a-1)
            prev = a-1

# Coarse patches vary colour, lean and height independently.
# The path is on the +Z side. Growth near that edge sits a little lower.
def tuft(x,z,kind):
    edge = clamp((z-.245)/.055)
    vigor = noise(x,z,7,2)*.62+noise(x,z,19,4)*.38
    hue = noise(x,z,5,6)*.7+noise(x,z,15,1)*.3
    scale = (.94+.12*vigor)*(1-.13*edge)
    facing = 1.2 + 2.8*(noise(x,z,6,7)-.5) + uni(-.45,.45)
    if kind is low:
        count,base = rng.randint(4,7),uni(.022,.035)
    else:
        count,base = rng.randint(6,9),uni(.039,.046)
    color = mul(mix((62,101,48),(126,145,54),hue),uni(.90,1.10))
    if kind is low: color = mul(color,.92)
    for i in range(count):
        a = i*2.39996+facing+uni(-.48,.48)
        radius = uni(.001,.008)
        bx,bz = x+radius*cos(a),z+radius*sin(a)
        if abs(bx)>.299 or abs(bz)>.299: continue
        # Fans splay out from a common base with a slight prevailing lean.
        a += .80*sin(facing-a)
        width = uni(.0022,.0040)
        if kind is low:
            lean,bend = uni(.35,.72),uni(.68,1.33)
            length = base*uni(.82,1.14)
        else:
            lean,bend = uni(.07,.40),uni(.42,1.16)
            # Cut the canopy to a shared height while allowing different blade curvatures.
            projected = (sin(lean+bend)-sin(lean))/bend
            length = min(.065,(base*uni(.82,1.08)+.0028)/projected)
        blade(kind,bx,bz,a,length*scale*HEIGHT,width,lean,bend,mul(color,uni(.86,1.12)))

# Jitter each cell independently to even out coverage while avoiding visible rows.
for mesh,grid in ((low,32),(lawn,45)):
    n = max(1, round(grid*math.sqrt(DENSITY)))
    for j in range(n):
        for i in range(n):
            x,z = ((v+uni(-.05,1.05))*.60/n-.30 for v in (i,j))
            tuft(x,z,mesh)

# A shallow bevel on the path makes the occlusion at the lawn edge easy to inspect.
for i,(left,right) in enumerate(((-.30,-.105),(-.102,.30))):
    top = .003+i*.001
    c = (157,135,109) if i==0 else (165,144,115)
    rows = [(.300,-.022,(0,0,-1)),(.300,top-.002,(0,.38,-.925)),
            (.302,top,(0,.925,-.38)),(.422,top,(0,1,0))]
    for j,(z,y,n) in enumerate(rows):
        for x in (left,right):
            a = stone.point((x,y,z),unit(*n),c)
        if j: stone.quad(a-3,a-1,a,a-2)

# Set the narrow joint below the top face.
for x,z in ((-.105,.300),(-.105,.422),(-.102,.422),(-.102,.300)):
    a = stone.point((x,.002,z),(0,1,0),(79,66,52))
stone.quad(a-3,a-2,a-1,a)

def export(path,meshes):
    doc = dict(asset=dict(version='2.0',generator='Abbey courtyard grass study'),scene=0,
               scenes=[dict(nodes=[])],nodes=[],meshes=[],bufferViews=[],accessors=[],materials=[])
    binary = bytearray()
    def accessor(rows,fmt,ctype,kind,target=34962,bounds=False):
        while len(binary)%4: binary.append(0)
        start = len(binary)
        pack = struct.Struct('<'+fmt).pack
        for row in rows: binary.extend(pack(*row))
        doc['bufferViews'].append(dict(buffer=0,byteOffset=start,byteLength=len(binary)-start,target=target))
        acc = dict(bufferView=len(doc['bufferViews'])-1,componentType=ctype,count=len(rows),type=kind)
        if kind=='SCALAR': acc['count'] *= 3
        if ctype==5121: acc['normalized']=True
        if bounds:
            xyz = list(zip(*rows))
            acc.update(min=list(map(min,xyz)),max=list(map(max,xyz)))
        doc['accessors'].append(acc)
        return len(doc['accessors'])-1
    for name in ('Foliage','Substrate','Stone'):
        doc['materials'].append(dict(name=name,doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0.,roughnessFactor=.91)))
    for m in meshes:
        if not m.pos: continue
        attrs = dict(POSITION=accessor(m.pos,'3f',5126,'VEC3',bounds=True),
                     NORMAL=accessor(m.normal,'3f',5126,'VEC3'),
                     COLOR_0=accessor(m.rgb,'4B',5121,'VEC4'),
                     TEXCOORD_0=accessor(m.uv,'2f',5126,'VEC2'))
        big = len(m.pos)>65535
        idx = accessor(m.tri,'3I' if big else '3H',5125 if big else 5123,'SCALAR',34963)
        mat = 2 if m is stone else 1 if m is bed else 0
        doc['scenes'][0]['nodes'].append(len(doc['nodes']))
        doc['nodes'].append(dict(name=m.name,mesh=len(doc['meshes'])))
        doc['meshes'].append(dict(name=m.name,primitives=[dict(attributes=attrs,indices=idx,material=mat)]))
        print(m.name,len(m.pos),'vertices,',len(m.tri),'triangles')
    doc['buffers']=[dict(byteLength=len(binary))]
    js = json.dumps(doc,separators=(',',':')).encode()
    js += b' '*(-len(js)%4)
    binary.extend(bytes(-len(binary)%4))
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(binary),len(js),b'JSON')+
                     js+struct.pack('<I4s',len(binary),b'BIN\0')+binary)

if __name__ == '__main__':
    export(OUTPUT,[bed,low,lawn,stone])
