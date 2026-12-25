// Offline release checks. No package install or network required.
import {readFileSync as read, readdirSync, lstatSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const manifest=read('assets.json')
const {files,packages}=JSON.parse(manifest)
const dir='dist/assets/'
const required={
  'three-0.175.0.tgz':'MIT', 'peerjs-1.5.5.tgz':'MIT',
  'fontsource-anton-5.3.1.tgz':'OFL-1.1','fontsource-variable-inter-5.3.2.tgz':'OFL-1.1',
  'earcut-3.0.1.tgz':'ISC','webrtc-adapter-9.0.1.tgz':'BSD-3-Clause',
  'peerjs-js-binarypack-2.1.0.tgz':'MIT','sdp-3.2.0.tgz':'MIT','eventemitter3-4.0.7.tgz':'MIT'
}
const recordings={
 'crowd.mp3':'https://freesound.org/people/Bansemer/sounds/160493/',
 'kick.mp3':'https://freesound.org/people/musita182/sounds/261267/',
 'steps.mp3':'https://freesound.org/people/saangosu/sounds/781080/',
 'whistle.mp3':'https://freesound.org/people/Chaos-Kid/sounds/817398/',
 'bounce.mp3':'https://freesound.org/people/DigPro120/sounds/859910/',
 'squeak.mp3':'https://freesound.org/people/conradts/sounds/190558/',
 'catch.mp3':'https://freesound.org/people/trevornau22fv/sounds/94647/'
}
const code=['index.html',...['index.html','style.css','app.js','athlete.js','engine.js','view.js','icons.js','rooms.js'].map(x=>'dist/'+x)]
const root=['.git','.github','.nojekyll','README.md','AGENTS.md','PLAN.md','RIGHTS.md','dist','index.html','assets.json','rights.mjs','test.mjs','scene-test.mjs','package.json']
const policy=/\b(?:fifa|madden|nfl|nba|uefa|adidas|nike|ea\s*sports|2k2\d|ea\s*fc)\b|(?:https?|wss?):\/\/|data:[\w+-]+\/|["'(]\/\/|[A-Za-z0-9+/]{900}/i
const csp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://0.peerjs.com wss://0.peerjs.com; object-src 'none'; base-uri 'none'; form-action 'none'"

function verifyFile(name,bytes,entry=files[name]){
  assert(entry?.source?.trim() && entry.license,'Missing origin or license for '+name)
  assert.equal(digest(bytes),entry.sha256,'Unreviewed bytes in '+name)
  if(entry.license==='CC0-1.0' && (name in recordings || name==='recordings-notice.txt')){
    if(name==='recordings-notice.txt'){
      assert.equal(entry.source,'Recorded effects license and preparation notice')
      for(const origin of Object.values(recordings))assert(bytes.toString().includes(origin))
      assert(bytes.toString().includes('CC0 1.0'))
    }else{
      assert.equal(entry.source,recordings[name],'Unreviewed recording source')
      assert(/^[a-f0-9]{64}$/.test(entry.input_sha256))
      assert(files['recordings-notice.txt']?.license==='CC0-1.0')
      assert(bytes.length>1000&&bytes.length<320000,'Recording exceeds size budget or is invalid')
      assert(bytes.subarray(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224),'Expected MP3')
    }
  }else if(entry.license==='CC-BY-3.0'){
    assert(['player-motion.js','motion-notice.txt'].includes(name))
    assert.equal(entry.source,'https://accad.osu.edu/sites/accad.osu.edu/files/Male1_bvh.zip')
    assert.equal(entry.input_sha256,'1cd26aeac2ee7f20e3c0fe5082e633201bb136a714ae8f684a4f34c4421f4627')
    assert.equal(files['motion-notice.txt']?.license,'CC-BY-3.0')
    const src=bytes.toString('utf8')
    if(name==='motion-notice.txt'){
      assert(src.includes('https://creativecommons.org/licenses/by/3.0/'))
      assert(src.includes(entry.source)&&src.includes(entry.input_sha256)&&src.includes('Ohio State University'))
      assert(src.includes(files['player-motion.js'].sha256))
    }else{
      const gait=JSON.parse(src.split('export default ')[1])
      assert.deepEqual(Object.keys(gait).sort(),['run','walk'])
      for(const c of Object.values(gait)){
        assert(c.duration>.35&&c.duration<1.8&&c.distance>.35&&c.distance<5)
        assert(c.frames.length===48&&c.frames.every(f=>f.length===16&&f.every(v=>Number.isFinite(v)&&Math.abs(v)<3.15)))
      }
    }
  }else if(entry.license==='CC0-1.0'){
    assert(['player-head.js','player-body.js','player-lod.js','head-notice.txt'].includes(name),'Unreviewed CC0 source '+name)
    assert.equal(entry.source,'MakeHuman base mesh a8bc2d54ff0ac92e78ff71431b1023eda42bf482')
    assert(files['head-notice.txt']?.license==='CC0-1.0')
    if(name==='player-lod.js'){
      const lod=JSON.parse(bytes.toString('utf8').split('export default ')[1])
      assert.deepEqual(Object.keys(lod).sort(),['crowd','match'])
      for(const [name,level] of Object.entries(lod)){
        for(const [key,mesh] of Object.entries(level)){
          const n=key==='h'?mesh.tone.length:mesh.c.length
          assert(n>=40&&n<(name==='crowd'?400:2500)&&mesh.p.length===3*n)
          assert(mesh.p.every(v=>Number.isInteger(v)&&Math.abs(v)<22000))
          assert(mesh.f.length%3===0&&mesh.f.every(v=>Number.isInteger(v)&&v>=0&&v<n))
          if(key==='h')assert(mesh.tone.every(v=>Number.isInteger(v)&&v>=0&&v<=5))
          else{assert(mesh.c.every(v=>Number.isInteger(v)&&v>=0&&v<8)&&mesh.b.length===n&&mesh.w.length===n)
            assert(mesh.b.every(v=>Number.isInteger(v)&&v>=0&&(v>>4)<15&&(v&15)<15))
            assert(mesh.w.every(v=>Number.isInteger(v)&&v>=0&&v<=255))}
        }
      }
    }
    if(name==='player-body.js'){
      const body=JSON.parse(bytes.toString('utf8').split('export default ')[1])
      const n=body.c.length
      assert(n>3000&&n<13000&&body.p.length===3*n&&body.b.length===n&&body.w.length===n)
      assert(body.p.every(v=>Number.isInteger(v)&&Math.abs(v)<17000))
      assert(body.c.every(v=>Number.isInteger(v)&&v>=0&&v<8))
      assert(body.b.every(v=>Number.isInteger(v)&&v>=0&&(v>>4)<15&&(v&15)<15))
      assert(body.w.every(v=>Number.isInteger(v)&&v>=0&&v<=255))
      assert(body.f.length%3===0&&body.f.every(v=>Number.isInteger(v)&&v>=0&&v<n))
    }
    if(name==='player-head.js'){
      const source=bytes.toString('utf8')
      const head=JSON.parse(source.split('export default ')[1])
      assert(head.p.length===3*head.tone.length && head.tone.length<15000 && head.tone.length>2000)
      assert(head.f.length%3===0 && head.f.every(i=>Number.isInteger(i)&&i>=0&&i<head.tone.length))
      assert(head.p.every(v=>Number.isFinite(v)&&Math.abs(v)<2.2))
      assert(head.tone.every(i=>Number.isInteger(i)&&i>=0&&i<=5))
    }
  }else if(entry.license==='project'){
    assert(/^(hero[012]|card[012]|team[012]|indoor|outdoor|turf|weave)\.webp$/.test(name))
    assert(bytes.subarray(0,4).toString()==='RIFF' && bytes.subarray(8,12).toString()==='WEBP')
  }else{
    assert.equal(required[entry.source],entry.license,'Unexpected license for '+name)
    assert(entry.upstream.startsWith('package/'))
    assert(name===entry.source+'.LICENSE.txt'?/^package\/LICENSE(\.md)?$/.test(entry.upstream):entry.upstream.endsWith('/'+name))
  }
}
function verifyPackages(inventory){
  assert.deepEqual(Object.keys(packages).sort(),Object.keys(required).sort())
  for(const [archive,license] of Object.entries(required)){
    const pkg=packages[archive],notice=inventory[archive+'.LICENSE.txt']
    assert.equal(pkg.license,license)
    assert(/^[a-f0-9]{64}$/.test(pkg.sha256))
    assert(notice?.source===archive && notice.license===license,'Missing notice for '+archive)
  }
}
verifyPackages(files)
assert.deepEqual(readdirSync(dir).sort(),Object.keys(files).sort(),'Asset inventory changed')
assert.deepEqual(readdirSync('dist').sort(),['assets',...code.slice(1).map(x=>x.slice(5))].sort())
for(const path of readdirSync('.'))assert(root.includes(path),'Review new top-level file '+path)
for(const path of ['dist','dist/assets'])assert(lstatSync(path).isDirectory())
let size=0
for(const path of [...code,...Object.keys(files).map(x=>dir+x)]){
  const stat=lstatSync(path)
  assert(stat.isFile(),path+' must be a regular file')
  size+=stat.size
  if(path.startsWith(dir))verifyFile(path.slice(dir.length),read(path))
  else{
    const source=read(path,'utf8')
    if(path==='dist/index.html')assert(source.includes('<meta http-equiv="Content-Security-Policy" content="'+csp+'">'),'Check loading policy')
    assert.doesNotMatch(path==='dist/index.html'?source.replace(csp,''):source,policy,path)
  }
}
const pkg=JSON.parse(read('package.json'))
for(const key of ['dependencies','devDependencies','optionalDependencies','peerDependencies'])
  assert(!Object.keys(pkg[key]||{}).length,'Review package changes')
assert(read('RIGHTS.md','utf8').includes('Approved inventory SHA-256 `'+digest(manifest)+'`'),'Review and document the exact asset inventory in RIGHTS.md')
assert(size<=7*1024*1024,'Game exceeds 7 MiB')

// Exercise the rejection paths as well as the current release.
assert.throws(()=>verifyFile('extra.mp3',Buffer.alloc(0)))
assert.throws(()=>verifyFile('hero0.webp',Buffer.from('changed')))
assert.throws(()=>verifyFile('peerjs.min.js',read(dir+'peerjs.min.js'),{...files['peerjs.min.js'],license:'project'}))
assert.throws(()=>verifyPackages({...files,'earcut-3.0.1.tgz.LICENSE.txt':null}))
assert(policy.test('https://example.org/music.mp3') && policy.test('FIFA'))
console.log(Object.keys(files).length+' assets checked, '+Object.keys(packages).length+' notices, '+size+' bytes in game files')
