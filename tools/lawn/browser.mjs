import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
function ok(x,msg){if(!x)throw new Error(msg)}
function audit(m,src) {
  const geom=m.geometry, a=geom.attributes, ref=src.geometry.attributes;
  ok(m.isMesh && m.matrix.equals(new THREE.Matrix4()),m.name+' transform');
  const mat=m.material;
  ok(mat.name==='AbbeyMownGrass'&&mat.vertexColors&&!mat.transparent&&!mat.alphaTest&&mat.side===THREE.DoubleSide&&
    mat.metalness===0&&mat.roughness===.89&&!mat.map,'material');
  const n=a.position.count,idx=geom.index;
  const vNames={position:3,normal:3,color:4,uv:2,uv1:2,uv2:2};
  for(const [name,dim] of Object.entries(vNames)){
    const attr=a[name],other=ref[name];
    ok(attr.count===n && attr.itemSize===dim && attr.normalized===(name==='color'),name+' format');
    ok(attr.array instanceof (name==='color' ? Uint8Array : Float32Array),name+' type');
    for(let i=0;i<n;i++)for(let k=0;k<dim;k++)
      ok(Object.is(attr.getComponent(i,k),other.getComponent(i,k)),name+' mismatch with source');
  }
  // Find blades by triangle connectivity, independently of the attributes being checked.
  const parent=Array.from({length:n},(_,i)=>i);
  const find=i=>parent[i]===i?i:(parent[i]=find(parent[i]));
  for(let i=0;i<idx.count;i+=3){
    const first=idx.getX(i);
    for(let j=0;j<3;j++){
      const v=idx.getX(i+j);
      ok(v<n && v===src.geometry.index.getX(i+j),'index');
      parent[find(v)]=find(first);
    }
  }
  const components=new Map();
  for(let i=0;i<n;i++){
    const id=find(i);
    if(!components.has(id))components.set(id,[]);
    components.get(id).push(i);
  }
  const seeds=new Set();
  let clipped=0,maxRootError=0,maxTipError=0,maxRadius=0,rootDelta=0,minHeight=1,maxHeight=0;
  for(const verts of components.values()){
    const root=verts.filter(i=>a.uv.getY(i)===0);
    const tip=verts.filter(i=>a.uv.getY(i)===1);
    ok(root.length===2 && [1,2].includes(tip.length),'strip shape');
    if(tip.length===2)clipped++;
    const [l,r]=root;
    const rx=a.uv1.getX(l), rz=a.uv1.getY(l), h=a.uv2.getX(l),phase=a.uv2.getY(l);
    const dx=(a.position.getX(l)+a.position.getX(r))*.5-rx;
    const dz=(a.position.getZ(l)+a.position.getZ(r))*.5-rz;
    maxRootError=Math.max(maxRootError,Math.hypot(dx,dz));
    ok(h>=.022 && h<=.05 && phase>=0&&phase<=1,'height/phase');
    seeds.add(phase);
    minHeight=Math.min(minHeight,h);maxHeight=Math.max(maxHeight,h);
    for(const i of verts){
      for(const attr of [a.uv1,a.uv2]){
        ok(Object.is(attr.getX(i),attr.getX(l)) && Object.is(attr.getY(i),attr.getY(l)),'torn metadata');
      }
      ok(a.color.getW(i)===1 && a.color.getY(i)>0,'color');
      maxRadius=Math.max(maxRadius,Math.hypot(a.position.getX(i),a.position.getZ(i)));
    }
    for(const i of root)rootDelta=Math.max(rootDelta,Math.abs(a.position.getY(i)-Math.fround(-.003)));
    for(const i of tip)maxTipError=Math.max(maxTipError,Math.abs(a.position.getY(i)-h));
  }
  ok(maxRootError<=.001&&rootDelta===0&&maxTipError<1e-7&&maxRadius<=m.userData.radius,'metric tolerances');
  ok(components.size===m.userData.bladeCount&&clipped===m.userData.clippedCount&&seeds.size===components.size,'blade count');
  return {name:m.name,vertices:n,triangles:idx.count/3,blades:components.size,clipped,
    maxRadius,minHeight,maxHeight,maxRootMidpointErrorMm:maxRootError*1000,
    maxTipErrorMm:maxTipError*1000,splitMetadata:0,sourceDelta:0};
}
export async function check(only) {
  const draco=new DRACOLoader().setDecoderPath('/three/examples/jsm/libs/draco/gltf/');
  const loader=new GLTFLoader().setDRACOLoader(draco);
  const [asset,src]=await Promise.all([loader.loadAsync('/assets/models/courtyard/AbbeyLawnGrass.glb'),loader.loadAsync('/source.glb')]);
  draco.dispose();
  const meshes=asset.scene.children;
  ok(THREE.REVISION==='187'&&meshes.length===3&&asset.animations.length===0,'scene or revision');
  ok(meshes.every(m=>m.material===meshes[0].material),'shared material');
  const stats={revision:THREE.REVISION,attributes:'position f32x3, normal f32x3, color UNORM8x4, uv/uv1/uv2 f32x2',
    meshes:meshes.map(m=>audit(m,src.scene.getObjectByName(m.name)))};
  if(!only)stats.render=await (await import('./render.mjs')).render(meshes);
  return stats;
}
