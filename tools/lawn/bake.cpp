// Orthographic, two-sided software bake from the glTF study's real triangles.
// Coordinates in metres. Camera at +Y with screen right +X and screen up -Z.
// TextureLoader flipY=true on an XZ plane oriented as PlaneGeometry.rotateX(-PI/2).
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <stdexcept>
#include <string>
#include <vector>

using namespace std;
constexpr int Size = 1024, S = 4, N = Size*S;
constexpr float Span = 1.2f, Pitch = Span/Size;
static_assert((N&(N-1))==0);
struct XYZ {
    float x=0, y=0, z=0;
    XYZ operator+(XYZ b) const {return {x+b.x,y+b.y,z+b.z};}
    XYZ operator*(float v) const {return {x*v,y*v,z*v};}
    XYZ unit() const {return *this * (1.f/sqrtf(x*x+y*y+z*z));}
};
struct RGB { uint8_t r,g,b; };
struct Vertex {
    XYZ p,n;
    uint8_t r,g,b,a;
    XYZ color() const {return {float(r),float(g),float(b)};}
};
static_assert(sizeof(Vertex)==28 && sizeof(RGB)==3);
struct Sample {
    float y = -1;
    XYZ rgb, n;
    float soil = 0;
};
vector<Sample> surface(N*N);
template<class T> void readData(T *v, size_t n) {
    if(fread(v,sizeof(T),n,stdin)!=n) throw runtime_error("Missing geometry");
}
template<int stride> int repeat(int x,int y) {
    return (y & (stride-1))*stride + (x & (stride-1));
}
uint8_t byteValue(float v) {return uint8_t(roundf(clamp(v*255,0.f,255.f)));}
uint8_t srgb(float value) {
    float v=value/255.f;
    return byteValue(v<=.0031308f?12.92f*v:1.055f*powf(v,1.f/2.4f)-.055f);
}

void raster(const Vertex &a, const Vertex &b, const Vertex &c, bool soil) {
    const float x0=a.p.x*N/Span-.5f, z0=a.p.z*N/Span-.5f;
    const float x1=b.p.x*N/Span-.5f, z1=b.p.z*N/Span-.5f;
    const float x2=c.p.x*N/Span-.5f, z2=c.p.z*N/Span-.5f;
    const int left=ceilf(min({x0,x1,x2})), right=floorf(max({x0,x1,x2}));
    const int top=ceilf(min({z0,z1,z2})), bottom=floorf(max({z0,z1,z2}));
    const float dx1=x1-x0, dx2=x2-x0, dz1=z1-z0, dz2=z2-z0;
    const float det=dx1*dz2-dx2*dz1;
    if(fabsf(det)<1e-9f) return;
    const float inv=1.f/det;
    for(int z=top;z<=bottom;z++) for(int x=left;x<=right;x++) {
        const float v=((x-x0)*dz2-(z-z0)*dx2)*inv;
        const float w=((z-z0)*dx1-(x-x0)*dz1)*inv;
        const float u=1.f-(v+w);
        if(min({u,v,w}) < -0.00001f) continue;
        // Wrap the address after computing barycentrics on the uncut triangle.
        auto &s=surface[repeat<N>(x,z)];
        const float y=a.p.y*u+b.p.y*v+c.p.y*w;
        if (y<=s.y) continue;
        s.y=y;
        s.rgb=a.color()*u+b.color()*v+c.color()*w;
        s.n=(a.n*u+b.n*v+c.n*w).unit();
        s.soil=soil?1.f:0.f;
    }
}

struct Pixel { XYZ albedo, tangent; float height, soil; };

vector<Pixel> resolve() {
    vector<Pixel> out(Size*Size);
    constexpr float weight=1.f/(S*S);
    for (int z=0;z<Size;z++) for(int x=0;x<Size;x++) {
        float y=0,soil=0;
        XYZ sum, xyz;
        for(int j=0;j<S;j++) for(int i=0;i<S;i++) {
            const auto &s=surface[(z*S+j)*N+x*S+i];
            if(s.y < -.1f) throw runtime_error("Uncovered texel");
            sum=sum+s.rgb; xyz=xyz+s.n;
            soil+=s.soil; y+=s.y;
        }
        // +U is world X, +V points along -Z. The normal's Z is up.
        XYZ n=xyz.unit();
        out[z*Size+x]={sum*weight,{n.x,-n.z,n.y},y*weight,soil*weight};
    }
    return out;
}

// Wrapped horizon-based ambient occlusion. A thin grass canopy admits
// indirect light. Keep its occlusion subtle, with a stronger floor response.
float occlusion(const vector<Pixel> &map, int x, int z) {
    const Pixel &p=map[z*Size+x];
    float shadow=0;
    for(int v=-1;v<=1;v++) for(int u=-1;u<=1;u++) {
        if (!u && !v) continue;
        const float length=Pitch*sqrtf(float(u*u+v*v));
        float horizon=0;
        for(int k: {1,2,4,8,16,24}) {
            const float h=map[repeat<Size>(x+u*k,z+v*k)].height;
            const float rise=max(h-p.height-.0005f,0.f), d=k*length;
            const float occ=rise*rise/(rise*rise+d*d);
            horizon=max(horizon,occ*(1.f-d/.060f));
        }
        shadow+=horizon;
    }
    return 1.f-(.17f+.13f*p.soil)*shadow/8.f;
}
void emit(const string &name, const vector<RGB> &data) {
    ofstream out(name+".rgb",ios::binary);
    out.write((const char*)data.data(),data.size()*sizeof(RGB));
    if(!out) throw runtime_error("Cannot write "+name);
}
int main() {
    for(int mesh=0;mesh<3;mesh++) {
        uint32_t count[2]; readData(count,2);
        vector<Vertex> vertices(count[0]);
        vector<uint32_t> idx(count[1]*3);
        readData(vertices.data(),vertices.size()); readData(idx.data(),idx.size());
        for(size_t i=0;i<idx.size();i+=3)
            raster(vertices.at(idx[i]),vertices.at(idx[i+1]),vertices.at(idx[i+2]),mesh==0);
    }
    const auto map=resolve();
    vector<RGB> albedo(map.size()), normal(map.size()), orm(map.size());
    double soil=0;
    for(int z=0;z<Size;z++) for(int x=0;x<Size;x++) {
        const int i=z*Size+x;
        auto &p=map[i];
        const XYZ a=p.albedo, n=p.tangent*.5f+XYZ{.5f,.5f,.5f};
        albedo[i]={srgb(a.x),srgb(a.y),srgb(a.z)};
        normal[i]={byteValue(n.x),byteValue(n.y),byteValue(n.z)};
        orm[i]={byteValue(occlusion(map,x,z)),byteValue(.89f+.02f*p.soil),0};
        soil+=p.soil;
    }
    fprintf(stderr,"Orthographic 4x4 sample coverage: %.3f%% grass, %.3f%% mossy soil\n",
            100*(1-soil/map.size()),100*soil/map.size());
    emit("albedo",albedo);
    emit("normal",normal);
    emit("orm",orm);
}
