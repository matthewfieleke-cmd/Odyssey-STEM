import * as THREE from 'three';
import {makeBatch,scatter,lawnGround,tiers} from './instancing.mjs';

// Reproducible lawn-only lighting test, no screen effects or composited artwork.
export async function render(meshes) {
  const width=956,height=730;
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  const gl=renderer.getContext();
  if(!(gl instanceof WebGL2RenderingContext)) throw Error('WebGL2 unavailable');
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  const stats={webgl:gl.getParameter(gl.VERSION),gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'undisclosed',views:[]};
  renderer.debug.onShaderError=(gl,p,v,f)=>{throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(v)+gl.getShaderInfoLog(f))};
  renderer.setSize(width,height,false);
  renderer.setClearColor(0xe3ddc8,1);
  const scene=new THREE.Scene();
  const sky=new THREE.HemisphereLight(0xfffdf5,0xe1d8bb,1.66);
  const sun=new THREE.DirectionalLight(0xfff1cf,2.58);
  sun.position.set(-4,8,2);
  scene.add(sky,sun);
  const bounds={x0:-12,x1:12,z0:-28,z1:2};
  const groundMaterial=await lawnGround(undefined,Math.min(8,renderer.capabilities.getMaxAnisotropy()));
  const ground=new THREE.PlaneGeometry(24,30).rotateX(-Math.PI/2).translate(0,0,-13);
  const {uv,position}=ground.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/1.2,-position.getZ(i)/1.2);
  scene.add(new THREE.Mesh(ground,groundMaterial));
  const batches=meshes.map((m,i)=>{
    const poses=scatter(bounds,tiers[m.name].spacing,1827+427*i);
    const item=makeBatch(m,poses,{albedo:groundMaterial.map});
    scene.add(item.batch);
    return item;
  });
  for(const [y,pitch,fov] of [[.06,20.2,40],[1.65,26.5,41]]) {
    const camera=new THREE.PerspectiveCamera(fov,width/height,.004,80);
    camera.position.set(.303,y,.2);
    camera.rotation.order='YXZ';
    camera.rotation.set(-pitch*Math.PI/180,-.08,0,'YXZ');
    const visible=batches.map(b=>b.update(camera));
    const view={eyeY:y,pitch,fov,visible};
    function frame(blades) {
      for(const b of batches)b.batch.visible=blades;
      renderer.render(scene,camera);
      const data=new Uint8Array(width*height*4);
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
      let black=0;
      const sum=[0,0,0];
      for(let i=0;i<data.length;i+=4) {
        if(Math.max(data[i],data[i+1],data[i+2])<20)black++;
        for(let j=0;j<3;j++)sum[j]+=data[i+j];
      }
      return {meanRGB:sum.map(n=>+(n/(width*height)).toFixed(2)),nearBlackPixels:black,triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls};
    }
    view.groundOnly=frame(false);
    view.lawn=frame(true);
    if(gl.getError()!==gl.NO_ERROR)throw Error('GL error');
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    canvas.getContext('2d').drawImage(renderer.domElement,0,0);
    document.querySelector('main').appendChild(canvas);
    stats.views.push(view);
  }
  // Exercise the optional live field branch independently of the resting screenshots.
  for(const b of batches)b.dispose();
  const field=new THREE.DataTexture(new Float32Array(4),1,1,THREE.RGBAFormat,THREE.FloatType);
  const test=makeBatch(meshes[0],[new THREE.Matrix4().makeRotationY(.5)],{
    contact:{texture:field,rect:new THREE.Vector4(-1,-1,2,2)},wind:new THREE.Vector2(.001,0),albedo:groundMaterial.map
  });
  scene.add(test.batch);
  renderer.setSize(192,128,false);
  const camera=new THREE.PerspectiveCamera(40,1.5,.003,5);
  camera.position.set(0,.09,.285);
  camera.lookAt(0,.02,0);
  test.update(camera,.625);
  function sample(p) {
    field.image.data.set([p,.25*p,-.1*p,1]);
    field.needsUpdate=true;
    renderer.render(scene,camera);
    const px=new Uint8Array(192*128*4);
    gl.readPixels(0,0,192,128,gl.RGBA,gl.UNSIGNED_BYTE,px);
    return px;
  }
  const rest=sample(0), pressed=sample(1), released=sample(0);
  const changes=rest.reduce((n,v,i)=>n+Number(v!==pressed[i]),0);
  if(changes<1000||rest.some((v,i)=>v!==released[i])||gl.getError()!==gl.NO_ERROR)
    throw Error('GPU field / release test failed');
  stats.pressTest={changedChannels:changes,identicalAfterRelease:true};
  test.dispose();
  field.dispose();
  renderer.dispose();
  return stats;
}
