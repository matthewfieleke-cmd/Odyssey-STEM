// Lossless PNG for vector data, 4:4:4 JPEG for color and packed scalar data.
// Run via bake.sh. ImageMagick 7, Node 18+.
import {readFileSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const size = 1024
const out = name => join(process.argv[2], 'abbey_lawn_' + name)
const convert = args => execFileSync('magick', args, {maxBuffer: 10*1024*1024})
const source = name => ['-size',size+'x'+size,'-depth','8','rgb:'+name+'.rgb','-strip']
const jpeg = ['-sampling-factor','1x1','-interlace','none','-quality','96']
convert([...source('albedo'),...jpeg,out('albedo.jpg')])
convert([...source('normal'),'-define','png:exclude-chunks=all','png24:'+out('normal.png')])

// This JPEG deliberately stores independent R/G/B planes to keep blue
// exactly zero. Feed our three planes to the 4:4:4 codec unchanged, then
// mark the baseline JPEG as Adobe RGB (transform 0), not transformed YCbCr.
const raw = convert([...source('orm'),'-set','colorspace','YCbCr',...jpeg,'jpg:-'])
assert.equal(raw.readUInt16BE(0),0xffd8)
const chunks=[raw.subarray(0,2),Buffer.from('ffee000e41646f626500640000000000','hex')]
let hasFrame=false
for (let p=2;p<raw.length;) {
  const m=raw.readUInt16BE(p), end=p+2+raw.readUInt16BE(p+2)
  assert.ok(m>=0xff00 && end<=raw.length)
  if (m===0xffc0 || m===0xffda) {
    const scan=m===0xffda, first=p+(scan?5:10)
    assert.equal(raw[first-1],3)
    for(let i=0;i<3;i++) {
      const q=first+i*(scan?2:3)
      if (!scan) assert.equal(raw[q+1],0x11)
      raw[q]='RGB'.charCodeAt(i)
    }
    if(scan) {
      assert.ok(hasFrame)
      chunks.push(raw.subarray(p))
      break
    }
    hasFrame=true
  }
  // Drop auto-generated JFIF and Adobe markers.
  if(m!==0xffe0 && m!==0xffee) chunks.push(raw.subarray(p,end))
  p=end
}
writeFileSync(out('orm.jpg'),Buffer.concat(chunks))

// Read back the actual deliverables. Compare wrap differences against
// interior one-texel steps, using RMS over all samples and three channels.
for(const file of ['albedo.jpg','normal.png','orm.jpg']) {
  const decoded=convert([out(file),'-depth','8','RGB:-'])
  const ref=readFileSync(file.split('.')[0]+'.rgb')
  assert.equal(decoded.length,3*size*size)
  const rgb=[0,0,0], lo=[255,255,255], hi=[0,0,0], wrap=[0,0], inside=[0,0]
  let error=0, lengthError=0
  for(let z=0;z<size;z++) for(let x=0;x<size;x++) {
    const idx=3*(x+z*size)
    if(file==='normal.png') {
      const v=[0,1,2].map(c=>decoded[idx+c]/127.5-1)
      lengthError=Math.max(lengthError,Math.abs(Math.hypot(...v)-1))
    }
    for(let c=0;c<3;c++) {
      const i=idx+c, value=decoded[i]
      rgb[c]+=value/(size*size)
      lo[c]=Math.min(lo[c],value)
      hi[c]=Math.max(hi[c],value)
      error+=(value-ref[i])**2
      ;(x===0 ? wrap : inside)[0]+=(value-decoded[x===0?i+3*(size-1):i-3])**2
      ;(z===0 ? wrap : inside)[1]+=(value-decoded[z===0?i+3*(size-1)*size:i-3*size])**2
    }
  }
  const ratios=wrap.map((s,i)=>Math.sqrt(s*(size-1)/inside[i]))
  const rmse=Math.sqrt(error/decoded.length)
  assert.ok(ratios.every(r=>r<1.25 && r>.75), 'Tile boundary outside expected RMS range')
  assert.ok(rmse<3.5)
  if(file==='orm.jpg') assert.equal(hi[2],0)
  if(file==='normal.png') assert.ok(lengthError<.007 && error===0)
  console.log(file, {rgb,lo,hi,ratios,rmse,lengthError})
}
