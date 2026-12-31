// Run from tools/lawn after npm ci. Set CHROMIUM to a WebGL2-enabled executable.
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname,extname,join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const out=resolve(process.argv[2] || 'work');
await mkdir(out,{recursive:true});
const decodeOnly=process.argv.includes('--decode-only');
const mime={'.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary',
  '.js':'application/javascript','.mjs':'application/javascript','.wasm':'application/wasm','.html':'text/html'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  let file;
  if(path==='/source.glb') file=join(out,'source.glb');
  else if(path.startsWith('/assets/')) file=resolve(here,'../../public',path.slice(1));
  else if(path.startsWith('/three/')) file=resolve(here,'node_modules',path.slice(1));
  else if(/^\/[A-Za-z-]+\.(html|mjs)$/.test(path)) file=join(here,path);
  try {
    if(!file || (path!=='/source.glb'&&!file.startsWith(resolve(here,'../..')+sep))) throw Error();
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(data);
  }catch{res.writeHead(404);res.end('Not found');}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
    args:process.env.LAWN_SWIFTSHADER==='1'?['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']:[]});
  const page=await browser.newPage({viewport:{width:1920,height:982},deviceScaleFactor:1});
  page.on('console',m=>console.log(m.type(),m.text()));
  page.on('pageerror',m=>console.error(m.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/proof.html');
  const stats=await page.evaluate(async only=>{
    const m=await import('/browser.mjs');
    return await m.check(only);
  },decodeOnly);
  console.log(JSON.stringify(stats,null,2));
  if(!decodeOnly){
    await page.screenshot({path:join(out,'AbbeyLawn-WebGL2.jpg'),type:'jpeg',quality:96});
    await page.screenshot({path:join(out,'raw.png')});
  }
  await writeFile(join(out,'three-r187.json'),JSON.stringify(stats,null,2)+'\n');
} finally {
  await browser?.close();
  server.close();
}
