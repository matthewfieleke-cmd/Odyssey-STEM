// Optional Three.js r187 integration helper, in world metres, horizontal XZ ground.
// Caller owns the loaded GLB, ground textures, pressure map and session lifetime.
import * as THREE from 'three';

export const tiers = {
  LawnPatchHero: { spacing: .16, band: [-2, -1, 2.45, 3.35] },
  LawnPatchMid:  { spacing: .39, band: [2.45, 3.35, 14, 18] },
  LawnPatchFar:  { spacing: .68, band: [14, 18, 27, 35] }
};

export async function lawnGround(base='/assets/textures/courtyard/', anisotropy=4) {
  const loader=new THREE.TextureLoader();
  const [map,normalMap,orm]=await Promise.all(['albedo.jpg','normal.png','orm.jpg'].map(
    name=>loader.loadAsync(base+'abbey_lawn_'+name)));
  map.colorSpace=THREE.SRGBColorSpace;
  for(const t of [map,normalMap,orm]){
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.anisotropy=anisotropy;
  }
  // Ground geometry must supply uv=(worldX,-worldZ)/1.2 on all joined slabs.
  return new THREE.MeshStandardMaterial({map,normalMap,aoMap:orm,roughnessMap:orm,
    metalnessMap:orm,metalness:0,roughness:1,normalScale:new THREE.Vector2(.78,.78)});
}

// One stable lattice, independently seeded per tier. Use a terrain mask for path exclusions.
export function scatter({x0,x1,z0,z1,y=0}, step, seed, accept=()=>true) {
  if(!(step>0 && Number.isFinite(step)))throw new RangeError('Spacing must be positive');
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const poses=[];
  let row=0;
  for(let z=z0;z<z1;z+=step*.8660254,row++) {
    for(let x=x0+(row%2)*step*.5;x<x1;x+=step){
      const px=x+step*(random()-.5)*.38, pz=z+step*(random()-.5)*.38;
      const yaw=random()*Math.PI*2;
      if(px>=x0&&px<x1&&pz>=z0&&pz<z1&&accept(px,pz)){
        poses.push(new THREE.Matrix4().makeRotationY(yaw).setPosition(px,y,pz));
      }
    }
  }
  return poses;
}

// contact optionally supplies a linear signed floating-point texture. The host updates
// RGB=(pressure,dx,dz) using the live contact integrator, rect=(minX,minZ,width,depth).
// Use only rigid Y rotations and translation. The batch is attached at world identity.
export function makeBatch(patch, poses, { contact=null, wind=new THREE.Vector2(), albedo=null }={}) {
  const band=tiers[patch.name].band;
  // Cull 2 m cells first so Hero does not visit every candidate on 720 m².
  const bins=new Map();
  poses.forEach((pose,i)=>{
    const e=pose.elements, x=Math.floor(e[12]/2), z=Math.floor(e[14]/2);
    const key=x+','+z;
    if(!bins.has(key)) bins.set(key,{x:2*x+1,z:2*z+1,ids:[]});
    bins.get(key).ids.push(i);
  });
  const radius=patch.userData.radius;
  const material=patch.material.clone();
  const batch=new THREE.InstancedMesh(patch.geometry,material,Math.max(1,poses.length));
  batch.name=patch.name+'Instances';
  batch.count=0;
  batch.frustumCulled=false;
  batch.receiveShadow=true;
  batch.castShadow=false;
  batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const time={value:0};
  material.customProgramCacheKey=()=> 'abbey-r187-'+Number(!!contact)+'-'+Number(!!albedo);
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      lawnBand:{value:new THREE.Vector4(...band)},lawnTime:time,lawnWind:{value:wind},
      ...(albedo?{lawnAlbedo:{value:albedo}}:{}),
      ...(contact?{lawnField:{value:contact.texture},lawnRect:{value:contact.rect}}:{})
    });
    shader.vertexShader=`
      #ifndef USE_UV1
        attribute vec2 uv1;
      #endif
      #ifndef USE_UV2
        attribute vec2 uv2;
      #endif
      uniform vec4 lawnBand;
      uniform float lawnTime;
      uniform vec2 lawnWind;
      varying vec3 vLawn;
      ${albedo?'uniform sampler2D lawnAlbedo;':''}
      ${contact?'uniform highp sampler2D lawnField; uniform vec4 lawnRect;':''}
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 base = vec3(uv1.x,-0.003,uv1.y);
      vec2 worldRoot = (instanceMatrix*vec4(base,1.0)).xz;
      float d = distance(worldRoot,cameraPosition.xz);
      // Stagger shrink intervals between blades to avoid a circular mowing line.
      vec2 bandWidth=lawnBand.yw-lawnBand.xz;
      vec2 start=lawnBand.xz+bandWidth*.66*uv2.y;
      vec2 gate=smoothstep(start,start+bandWidth*.34,vec2(d));
      float coverage=gate.x*(1.0-gate.y);
      vLawn=vec3(uv,d);
      // Distant, widely spaced leaves expose sides that the top-down capture
      // does not see. Converge their diffuse and ambient response to the bake.
      ${albedo?`
        float farMix=smoothstep(.95,4.7,d);
        vec3 turf=textureLod(lawnAlbedo,worldRoot*vec2(1.,-1.)/1.2,2.).rgb;
        vColor.rgb=mix(vColor.rgb,turf,farMix*.64);
      `:''}
      vec3 field = vec3(0.0);
      ${contact?`
        vec2 fieldUV=(worldRoot-lawnRect.xy)/lawnRect.zw;
        if(all(greaterThanEqual(fieldUV,vec2(0.))) && all(lessThanEqual(fieldUV,vec2(1.))))
          field=textureLod(lawnField,fieldUV,0.0).rgb;
      `:''}
      float pressure=clamp(field.x,0.0,1.0);
      float v=uv.y;
      vec2 breeze=lawnWind*(.7+.3*sin(6.283185*uv2.y+2.4*lawnTime+dot(worldRoot,vec2(2.0,1.3))));
      vec2 moveXZ=v*v*(.60*uv2.x*field.yz+(1.-pressure)*breeze);
      vec3 delta=vec3(moveXZ.x,-.88*uv2.x*v*pressure,moveXZ.y);
      transformed+=transpose(mat3(instanceMatrix))*delta;
      // The whole blade retracts beneath the topsoil as a unit. No alpha, no dithering.
      transformed=mix(base,transformed,coverage);
    `);
    // A leaf transmits skylight on its back. Retain the authored upward shading
    // normal on both sides instead of negating it on back-facing triangles.
    shader.fragmentShader='varying vec3 vLawn;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float center=1.-smoothstep(.0,.19,abs(vLawn.x-.5));
        float edge=smoothstep(.30,.5,abs(vLawn.x-.5));
        float macro=1.-smoothstep(.25,1.45,vLawn.z);
        float rootLight=.62+.38*smoothstep(.18,.74,vLawn.y);
        diffuseColor.rgb*=mix(1.,rootLight*(1.+center*.09+edge*.12),macro);
      `).replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\nnormal=normalize(mix(normal,viewMatrix[1].xyz,.58*smoothstep(.8,4.8,vLawn.z)));\n#endif');
  };
  const sphere=new THREE.Sphere(new THREE.Vector3(),radius+.04);
  const xyz=sphere.center;
  const frustum=new THREE.Frustum(), projView=new THREE.Matrix4(), eye=new THREE.Vector3();
  const minSq=Math.max(0,band[0]-sphere.radius)**2,maxSq=(band[3]+sphere.radius)**2;
  const last=new Int32Array(poses.length).fill(-1);
  function update(camera,seconds=0) {
    time.value=seconds;
    camera.updateWorldMatrix(true,false);
    eye.setFromMatrixPosition(camera.matrixWorld);
    frustum.setFromProjectionMatrix(projView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let count=0, changed=false;
    for(const cell of bins.values()){
      const cx=Math.max(0,Math.abs(cell.x-eye.x)-1), cz=Math.max(0,Math.abs(cell.z-eye.z)-1);
      if(cx*cx+cz*cz>maxSq) continue;
      for(const i of cell.ids){
        const pose=poses[i];
        xyz.setFromMatrixPosition(pose);
        const d2=(xyz.x-eye.x)**2+(xyz.z-eye.z)**2;
        if(d2<minSq||d2>maxSq||!frustum.intersectsSphere(sphere))continue;
        if(last[count]!==i){
          last[count]=i;
          batch.setMatrixAt(count,pose);
          changed=true;
        }
        count++;
      }
    }
    batch.count=count;
    if(changed){
      batch.instanceMatrix.clearUpdateRanges();
      batch.instanceMatrix.addUpdateRange(0,16*count);
      batch.instanceMatrix.needsUpdate=true;
    }
    return count;
  }
  return {batch,update,dispose(){batch.removeFromParent();batch.dispose();material.dispose();}};
}
