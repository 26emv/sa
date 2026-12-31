import {athlete,capturedGait} from './dist/athlete.js'
import LOD from './dist/assets/player-lod.js'
import BODY from './dist/assets/player-body.js'
import * as Three from './dist/assets/three.module.min.js'
import {match,step} from './dist/engine.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let gpu=false,calls=0,grassChecks=0,lastCamera,lastScene
const T={...Three,WebGLRenderer:class {
 shadowMap={};setPixelRatio(){} setSize(){} dispose(){}
 render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld();lastCamera=camera;lastScene=scene;let meshes=0;scene.traverse(o=>{if(o.isMesh)meshes++;assert(o.matrixWorld.elements.every(Number.isFinite))});assert(meshes>50);let columns=0;scene.traverse(o=>{if(o.name==='Stadium support columns'){assert(o.isInstancedMesh&&o.count>0);columns++}});assert.equal(columns,4);let glazing=0,technical=0,continuous=0,batches=0;scene.traverse(o=>{if(o.name==='Club level glazing'){assert(o.isInstancedMesh&&o.count>3&&o.instanceColor);glazing++}if(o.name==='Technical area seats'){assert(o.isInstancedMesh&&o.count>=24);technical++}if(o.name==='Continuous aisle handrails'){assert(o.isInstancedMesh&&o.count>0);continuous++}if(o.name==='Batched stadium architecture'){assert(o.isInstancedMesh&&o.count>=5&&o.instanceColor);batches++}});assert.equal(glazing,4);assert.equal(technical,2);assert.equal(continuous,12);assert.equal(batches,4);let crowds=0;scene.traverse(o=>{if(o.name==='Animated supporter section'){assert(o.isInstancedMesh&&o.count>50);assert.equal(o.geometry.attributes.part.itemSize,3);assert(o.geometry.attributes.part.array.every(Number.isFinite));crowds++}});assert.equal(crowds,12,'Every arena must have 3D animated audiences');let risers=0;scene.traverse(o=>{if(o.name==='Occluding stand backing')assert(!o.visible,'Seating backing must not obscure seated people');if(o.name==='Solid seating risers')risers++});assert.equal(risers,12);let rigs=0;scene.traverse(o=>{if(!o.isSkinnedMesh)return;rigs++;o.skeleton.update();assert(o.skeleton.bones.length===15);assert(o.geometry.attributes.position.count>1200);assert.equal(o.geometry.attributes.surfaceKind.count,o.geometry.attributes.position.count);assert(o.geometry.attributes.surfaceKind.array.every(n=>Number.isFinite(n)&&n>=0&&n<=5));assert(o.skeleton.boneMatrices.every(Number.isFinite))});assert(rigs>=6);scene.traverse(o=>{if(o.name==='Close range grass'){assert(o.isInstancedMesh);assert([8000,16000].includes(o.count));assert.equal(o.geometry.attributes.position.count,18);assert(o.geometry.attributes.normal.array.every(Number.isFinite));assert(!o.frustumCulled);const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>\n#include <normal_fragment_begin>'};o.material.onBeforeCompile(shader);assert(shader.vertexShader.includes('grassCentre')&&shader.fragmentShader.includes('paintedTurf'));grassChecks++}});calls++}
}}
const createView=new Function('T','athlete','LOD',readFileSync('dist/view.js','utf8').replace(/^import .*\n/gm,'').replace('export function','function')+';return createView')(T,athlete,LOD)
global.Image=class {};global.devicePixelRatio=1
global.document={createElement(){return {remove(){},getContext(name){if(name==='webgl2')return gpu;return new Proxy({canvas:this,getImageData:()=>({data:new Uint8ClampedArray(2048*1024*4)}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})})}}}}
for(gpu of [false,true])for(let s=0;s<3;s++){
 let el={clientWidth:1366,clientHeight:768,replaceChildren(){}},g=match(s),v=createView(el,g)
 for(let i=0;i<3;i++){step(g,[{x:1},null],1/60);v.draw(g);el.clientWidth=390;v.camera()}
 v.dispose()
}
assert.equal(calls,9)
assert(grassChecks>=3,'Close range turf geometry and shader setup are tested')
console.log('Scene construction and finite transforms verified with mock renderer')
for(let s of [1,2])for(let side of [0,1]){
 const v=createView({clientWidth:1280,clientHeight:720,replaceChildren(){}},match(s),side)
 const up=v.orient({x:0,z:-1}),right=v.orient({x:1,z:0})
 assert.equal(up.x,side?-1:1);assert.equal(right.z,side?-1:1)
 assert.equal(v.camera(),'Broadcast');assert.equal(v.orient({x:1,z:0}).x,1)
 v.dispose()
}
console.log('Baseline and quarterback camera controls verified on both teams')
// Deterministic rendered camera fixtures: both control sides, orientation,
// possession changes, nearby loose/airborne ball, distant action and portrait.
function framed(x,y,z,margin=.94){
 const ndc=new Three.Vector3(x,y,z).project(lastCamera)
 assert(Math.abs(ndc.x)<margin&&Math.abs(ndc.y)<margin&&ndc.z>-1&&ndc.z<1,
  'Close framing clipped '+[x,y,z]+' projected '+ndc.toArray())
}
const matrix=new Three.Matrix4(),vpos=new Three.Vector3(),vscale=new Three.Vector3(),quat=new Three.Quaternion()
function instance(mesh,i){mesh.getMatrixAt(i,matrix);matrix.decompose(vpos,quat,vscale);return {p:vpos.clone(),s:vscale.clone()}}
for(const sport of [1,2])for(const side of [0,1]){
 const g=match(sport),el={clientWidth:1280,clientHeight:720,replaceChildren(){}}
 g.wait=1;g.ready=0
 const active=g.a[side],other=g.a[1-side],next=active+1
 Object.assign(g.p[active],{x:-3,z:1});Object.assign(g.p[other],{x:1,z:2})
 Object.assign(g.p[next],{x:4,z:-2})
 g.o=active;g.team=side
 const view=createView(el,g,side)
 assert.equal(view.camera(),'Broadcast');assert.equal(view.camera(),'Close')
 assert.deepEqual(view.orient({x:1,z:-1}),{x:1,z:-1})
 view.draw(g);framed(-3,.08,1);framed(-3,2.05,1);framed(1,2.05,2)
 if(side===0){
  let sections=0,chairs=0,stairs=0,rails=0,levels=[]
  lastScene.traverse(o=>{
   if(o.name==='Solid seating risers'){
    sections++;assert.equal(o.count,6)
    const a=instance(o,0),b=instance(o,1),depth=Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z)
    const rise=b.p.y+b.s.y/2-a.p.y-a.s.y/2;levels.push(a.p.y+a.s.y/2)
    assert(depth>=.97&&depth<=1.05);assert(rise>=.43&&rise<=.49)
    assert(Math.atan2(rise,depth)<Math.PI/6)
   }
   if(o.name==='Spectator chairs'){
    chairs++;const first=instance(o,0);let gap=false
    for(let j=1;j<o.count;j++){
     const a=instance(o,j-1),b=instance(o,j)
     if(Math.abs(a.p.y-first.p.y)<.01&&Math.abs(b.p.y-first.p.y)<.01&&a.p.distanceTo(b.p)>1.9)gap=true
    }
    assert(gap,'Two seat columns must form open aisles')
   }
   if(o.name==='Aisle half steps'){stairs++;assert(o.count>0);assert(instance(o,0).s.y<=.25)}
   if(o.name==='Continuous aisle handrails'){rails++;assert(instance(o,0).s.y>.79);assert(instance(o,1).s.y>1);}

  })
  assert.equal(sections,12);assert.equal(chairs,12);assert.equal(stairs,12);assert.equal(rails,12)
  const heights=[...new Set(levels.map(h=>Math.round(h*100)/100))].sort((a,b)=>a-b)
  assert.equal(heights.length,3);assert(heights[1]-heights[0]>4.3,'Club level has an independent clear height')
  assert(heights[2]-heights[1]<2.5,'Upper tiers retain regular riser height')
 }
 // Opponent possession + switch to a defender; then a nearby loose ball.
 g.team=1-side;g.o=other;g.a[side]=next
 el.clientWidth=390;el.clientHeight=844
 view.draw(g);framed(4,.08,-2);framed(4,2.05,-2);framed(1,2.05,2)
 g.o=-1;g.loose=true;g.flight=null;Object.assign(g.ball,{x:1,z:-1,y:.15})
 view.draw(g);framed(4,2.05,-2);framed(1,.15,-1)
 g.loose=false;g.flight={target:next};Object.assign(g.ball,{x:2,z:0,y:3})
 view.draw(g);framed(4,.08,-2);framed(2,3,0)
 // A ball at the opposite end must not displace the controlled athlete.
 g.flight=null;Object.assign(g.ball,{x:-g.L+1,z:g.W-1,y:.15})
 view.draw(g);framed(4,.08,-2);framed(4,2.05,-2)
 assert.equal(view.camera(),'Wide');view.dispose()
}
console.log('Close camera projection and seating dimensions/aisles verified for basketball and gridiron')

const soccer=match(0),broadcast=createView({clientWidth:1280,clientHeight:720,replaceChildren(){}},soccer)
for(const angle of ['Pitchside','Wide','End line','Tactical','Player close','Broadcast']){
 assert.equal(broadcast.camera(),angle)
 broadcast.draw(soccer)
}
broadcast.dispose()

// Test sampled-audio triggers without networking, a speaker or installed voice.
const spoken=[],starts=[],loaded=[]
const gain={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}}
const node=()=>({gain,Q:{},frequency:gain,playbackRate:{},connect(next){return next},start(){starts.push(this.buffer)},stop(){},disconnect(){}})
const ctx={createGain:node,createBufferSource:node,decodeAudioData:async b=>b,currentTime:0}
const fakeFetch=async url=>{loaded.push(url);return {ok:true,arrayBuffer:async()=>url}}
const createSound=new Function('window','SpeechSynthesisUtterance','settings','fetch',readFileSync('dist/app.js','utf8').split('let stadium\n').at(-1)+';return stadiumAudio')({speechSynthesis:{speak(line){spoken.push(line.text)},cancel(){}}},class {constructor(text){this.text=text}},{sound:true},fakeFetch)
const state=match(0),sound=createSound(ctx,state)
await new Promise(resolve=>setTimeout(resolve,0))
assert.equal(loaded.length,4)
assert(starts.includes('assets/crowd.mp3')&&starts.includes('assets/steps.mp3')&&starts.includes('assets/whistle.mp3'))
state.time=119.99;sound.update(state);sound.update(state)
assert.equal(spoken.filter(line=>line.includes('Two minutes')).length,1)
state.events++;state.flight={points:1};sound.update(state)
assert.equal(starts.filter(x=>x==='assets/kick.mp3').length,1)
state.team=1;state.score[0]++;sound.update(state)
assert(spoken.at(-1).includes('Goal! Blue'))
sound.stop()
console.log('Soccer cameras, recorded crowd, kick, footsteps, whistle and commentary triggers passed')
const court=match(1),courtSound=createSound(ctx,court)
await new Promise(resolve=>setTimeout(resolve,0))
court.wait=0;court.flight=null;court.o=0;court.tick=1;court.p[0].charge=0
court.p[0].vx=4;court.p[0].dir=1.2;courtSound.update(court);courtSound.update(court)
assert.equal(starts.filter(x=>x==='assets/bounce.mp3').length,1)
assert.equal(starts.filter(x=>x==='assets/squeak.mp3').length,1)
court.tick+=.5;courtSound.update(court)
assert.equal(starts.filter(x=>x==='assets/bounce.mp3').length,2)
courtSound.stop()
const grid=match(2),gridSound=createSound(ctx,grid)
await new Promise(resolve=>setTimeout(resolve,0))
grid.wait=0;grid.flight={target:1};gridSound.update(grid)
grid.flight=null;grid.o=1;gridSound.update(grid);gridSound.update(grid)
assert.equal(starts.filter(x=>x==='assets/catch.mp3').length,1)
gridSound.stop()
console.log('Basketball floor impacts, shoe turns and football catch recordings passed')
// Motion samples must loop continuously and produce distinct real walking/running poses.
const first=capturedGait(0,1),loop=capturedGait(Math.PI*2,1),quarter=capturedGait(Math.PI*.5,1)
assert.deepEqual(first,loop)
assert(first.every(Number.isFinite)&&Math.abs(first[4]-quarter[4])>.04)
assert(Math.abs(capturedGait(1,0)[14]-capturedGait(1,1)[14])>.1)
console.log('Captured walk/run interpolation and loop verified')
// Animated soccer rig: exercise slow movement, sprint, direction reversal and a kick.
// Grounded ankles should sometimes remain almost stationary while the root advances.
const motion=match(0),rig=athlete(new Three.Scene(),motion.p[0],0,0)
const p=motion.p[0],ankles=[8,14],oldFeet=[null,null]
let planted=0,lowFrames=0,maxAdvance=0
for(let n=0;n<240;n++){
 const speed=n<18?0:n<110?3.6:n<195?6.5:0
 const dir=n<160?Math.PI/2:-Math.PI/2
 p.dir=dir;p.vx=Math.sin(dir)*speed;p.vz=Math.cos(dir)*speed
 p.x+=p.vx/60;p.z+=p.vz/60;p.kick=n>=203&&n<=222?.32-(n-203)/60:0
 motion.tick+=1/60
 rig.animate(motion,1/60);rig.root.updateMatrixWorld(true);rig.mesh.skeleton.update()
 assert(rig.mesh.skeleton.boneMatrices.every(Number.isFinite))
 for(let j=0;j<ankles.length;j++){
  const a=rig.mesh.skeleton.bones[ankles[j]].getWorldPosition(new Three.Vector3())
  assert(a.y>-.025&&a.y<.64,'Soccer ankle must stay within the ground/swing range')
  if(oldFeet[j]&&speed>2&&a.y<.13&&oldFeet[j].y<.13&&n<150){
   const travel=Math.hypot(a.x-oldFeet[j].x,a.z-oldFeet[j].z);maxAdvance=Math.max(maxAdvance,travel)
   lowFrames++;if(travel<.035)planted++
  }
  oldFeet[j]=a
 }
}
assert(lowFrames>15&&planted>10,'Foot planting must produce stationary stance frames')
console.log('Soccer leg IK and planted football stance passed:',planted,'of',lowFrames,'low-boot frames')

// The full-match rig uses a lower-cost Blender mesh until the camera approaches.
const detailMatch=match(0),distanceRig=athlete(new Three.Scene(),detailMatch.p[0],0,0,null,true)
const lowCount=distanceRig.mesh.geometry.attributes.position.count
assert(lowCount<4000)
distanceRig.setDetail(true)
assert(distanceRig.mesh.geometry.attributes.position.count>15000)
distanceRig.setDetail(false)
assert.equal(distanceRig.mesh.geometry.attributes.position.count,lowCount)
distanceRig.disposeDetail();distanceRig.mesh.geometry.dispose()
console.log('Blender mesh distance switching verified against the full athlete rig')
for(const sport of [1,2]){
 const g=match(sport),player=athlete(new Three.Scene(),g.p[0],0,sport,null,true)
 const lower=player.mesh.geometry.attributes.position.count
 player.setDetail(true)
 assert(player.mesh.geometry.attributes.position.count>15000,'All sports must use the full anatomical mesh on close cameras')
 assert(player.mesh.geometry.attributes.position.count>lower)
 player.setDetail(false)
 assert.equal(player.mesh.geometry.attributes.position.count,lower)
 player.disposeDetail();player.mesh.geometry.dispose()
}
console.log('Basketball and football now use the anatomical LOD rig, with full close-up geometry')

// Basketball and football now share the planted-foot solver. Exercise sprint,
// lateral defense, abrupt stop, jump and pre-snap stance on their actual rigs.
for(const sport of [1,2]){
 const g=match(sport),i=sport===1?g.n:0,p=g.p[i],rig=athlete(new Three.Scene(),p,i,sport,null,true)
 const previous=[null,null];let low=0,planted=0
 g.ready=0;g.wait=0;g.o=0
 for(let n=0;n<230;n++){
  const speed=n<15?0:n<112?3.4:n<173?6.1:0,dir=n<130?Math.PI/2:0
  p.dir=dir;p.vx=Math.sin(dir)*speed;p.vz=Math.cos(dir)*speed
  p.x+=p.vx/60;p.z+=p.vz/60;g.tick+=1/60
  if(sport===1){g.ball.x=p.x;g.ball.z=p.z+5;p.shot=n>=185&&n<205;p.kick=p.shot?.32-(n-185)/60:0}
  rig.animate(g,1/60);rig.root.updateMatrixWorld(true);rig.mesh.skeleton.update()
  for(const [j,k] of [8,14].entries()){
   const a=rig.mesh.skeleton.bones[k].getWorldPosition(new Three.Vector3())
   assert(a.y>-.035&&a.y<.68,'All sport ankles remain within ground/swing/jump range')
   if(previous[j]&&n>=25&&n<165&&a.y<.14&&previous[j].y<.14){
    low++;if(Math.hypot(a.x-previous[j].x,a.z-previous[j].z)<.035)planted++
   }
   previous[j]=a
  }
  assert(rig.mesh.skeleton.boneMatrices.every(Number.isFinite))
 }
 assert(low>25&&planted/low>.40,'Sport gait requires sustained stationary stance: '+sport+' '+planted+'/'+low)
 console.log('World-space contact',sport,planted,'of',low,'low-boot frames')
 rig.disposeDetail();rig.mesh.geometry.dispose()
}
// The ball meets the floor at a basketball bounce; at the apex it meets the
// actual right palm. A held football stays within one ball length of the palm.
for(const sport of [1,2]){
 const g=match(sport),p=g.p[0],rig=athlete(new Three.Scene(),p,0,sport,null,true),anchor=new Three.Vector3()
 g.ready=0;g.wait=0
 for(let n=0;n<60;n++){g.tick=n/60;rig.animate(g,1/60)}
 if(sport===1){
  g.tick=Math.PI/8;rig.animate(g,1/60);rig.ballAnchor(g,anchor)
  assert(Math.abs(anchor.y-.145)<.001,'Basketball center meets court at bounce radius')
  g.tick=Math.PI/16;rig.animate(g,1/60);rig.ballAnchor(g,anchor)
  const palm=rig.mesh.skeleton.bones[11].localToWorld(new Three.Vector3(0,-.072,.018))
  assert(anchor.distanceTo(palm)<.22,'Dribble apex is under actual hand')
  p.charge=.55;for(let n=0;n<20;n++)rig.animate(g,1/60)
  rig.ballAnchor(g,anchor);assert(anchor.y>1.15&&anchor.y<2.4,'Shot gather lifts the ball')
 }else{
  rig.ballAnchor(g,anchor)
  const palm=rig.mesh.skeleton.bones[11].localToWorld(new Three.Vector3(0,-.072,.018))
  assert(anchor.distanceTo(palm)<.19&&anchor.y>.85&&anchor.y<1.8,'Football carry follows the right palm')
 }
 rig.disposeDetail();rig.mesh.geometry.dispose()
}
console.log('Court contact and actual hand-relative ball placement verified')

// The same skinned draw contains appropriate skin, hair and helmet surfaces,
// and projected jersey lettering uses anatomical bind space at both LODs.
for(const sport of [0,1,2]){
 const g=match(sport),rig=athlete(new Three.Scene(),g.p[0],0,sport,null,true)
 for(const high of [false,true]){
  rig.setDetail(high)
  const attrs=rig.mesh.geometry.attributes,kinds=attrs.surfaceKind.array
  assert.equal(kinds.length,attrs.position.count)
  assert(kinds.some(k=>k>1&&k<3),'Scalp region must be represented')
  if(sport===2){
   assert(kinds.some(k=>k===4)&&kinds.some(k=>k===5),'Helmet shell and continuous hardware have separate responses')
   assert(kinds.filter(k=>k===5).length<4500,'Protective hardware retains a bounded vertex count')
  }
 }
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>'}
 rig.mesh.material.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('vSurface')&&shader.fragmentShader.includes('numberUV')&&shader.fragmentShader.includes('detailFade'))
 g.ready=0;g.wait=0
 for(let n=0;n<60;n++)rig.animate(g,1/60)
 assert(rig.mesh.skeleton.bones[0].position.y<.95,'Ready stance retains flexed hips')
 rig.disposeDetail();rig.mesh.geometry.dispose()
}
console.log('Anatomical surface regions, helmet hardware, projected jersey lettering and ready poses verified')

// Sport-specific silhouette deformations retain common skeletal topology and
// never add individual equipment draw calls; football shoulders and basketball
// shorts visibly differ from the underlying soccer uniform.
for(const high of [false,true]){
 const measurements=[]
 for(const sport of [0,1,2]){
  const g=match(sport),rig=athlete(new Three.Scene(),g.p[0],0,sport,null,true)
  rig.setDetail(high);const {position,bodyPart}=rig.mesh.geometry.attributes
  let shoulder=0,hem=1
  for(let k=0;k<position.count;k++){
   if(bodyPart.getX(k)<.5)continue
   const y=position.getY(k),x=Math.abs(position.getX(k))
   if(y>1.32&&y<1.54)shoulder=Math.max(shoulder,x)
   if(y>.60&&y<.68&&x>.13)hem=Math.min(hem,y)
  }
  measurements.push({shoulder,hem});rig.disposeDetail();rig.mesh.geometry.dispose()
 }
 assert(measurements[2].shoulder>measurements[0].shoulder+.018,'Football shoulder pads widen the uniform silhouette')
 assert(measurements[1].hem<.64,'Basketball shorts have a visibly extended hem')
}
console.log('Sport-specific shoulder and short silhouettes verified at both detail levels')

// A swinging foot's last rendered target, not its previous planted anchor,
// seeds the stationary stance. This catches the metre-scale snap that an
// aggregate planted-frame test alone missed at the end of a forward sprint.
for(const sport of [0,1,2]){
 const g=match(sport),p=g.p[0],rig=athlete(new Three.Scene(),p,0,sport,null,true)
 p.x=p.z=0;p.dir=0;g.wait=g.ready=0;g.o=-1;g.team=p.team
 const previous=[null,null];let peak=0
 for(let frame=0;frame<145;frame++){
  const speed=frame<20?0:frame<90?4.5:0;p.vx=0;p.vz=speed;p.z+=speed/60
  Object.assign(g.ball,{x:0,z:p.z+6});g.tick+=1/60
  rig.animate(g,1/60);rig.root.updateMatrixWorld(true)
  for(const [n,b] of [8,14].entries()){
   const pos=rig.mesh.skeleton.bones[b].getWorldPosition(new Three.Vector3())
   if(frame>=102&&frame<125)peak=Math.max(peak,pos.distanceTo(previous[n]))
   previous[n]=pos
  }
 }
 assert(peak<.09,'Abrupt stop must recover without a visible ankle pop: '+sport+' '+peak)
 console.log('Post-stop ankle transition',sport,peak.toFixed(3),'m peak frame displacement')
 rig.disposeDetail();rig.mesh.geometry.dispose()
}

// Topological reduction must never transfer a vertex to an unrelated joint
// just because the relaxed bind pose places fingers against the thigh.
function jointEdges(data){
 const edges=new Set(),dominant=i=>data.w[i]>127?data.b[i]&15:data.b[i]>>4
 for(let t=0;t<data.f.length;t+=3)for(let j=0;j<3;j++){
  const a=dominant(data.f[t+j]),b=dominant(data.f[t+(j+1)%3])
  edges.add(Math.min(a,b)+':'+Math.max(a,b))
 }
 return edges
}
const sourceEdges=jointEdges(BODY)
const arm=new Set([3,4,5,9,10,11]),leg=new Set([6,7,8,12,13,14])
for(const level of ['match','crowd']){
 const edges=jointEdges(LOD[level].b)
 for(const edge of edges){
  const [a,b]=edge.split(':').map(Number)
  assert(!(arm.has(a)&&leg.has(b)||arm.has(b)&&leg.has(a)),'LOD must not connect hands/arms to legs')
  if(level==='match')assert(sourceEdges.has(edge),'Reduced player introduced unrelated bone edge: '+edge)
 }
}
console.log('Topology-preserving skin weights verified in both reduced rigs')

// Measure actual skinned geometry, not merely finite bone matrices. Exercise
// deep defensive contest, forward run and recovery at the distance LOD that
// previously produced metre-long triangles across the shorts.
for(const sport of [0,1,2]){
 const g=match(sport),i=g.n,p=g.p[i],rig=athlete(new Three.Scene(),p,i,sport,null,true)
 const pos=rig.mesh.geometry.attributes.position,idx=rig.mesh.geometry.index.array
 const offset=pos.count-LOD.match.b.c.length,edges=new Map(),a=new Three.Vector3(),b=new Three.Vector3()
 for(let t=0;t<idx.length;t+=3)for(let j=0;j<3;j++){
  const x=idx[t+j],y=idx[t+(j+1)%3];if(x<offset||y<offset)continue
  const key=Math.min(x,y)+':'+Math.max(x,y)
  if(!edges.has(key))edges.set(key,[x,y,a.fromBufferAttribute(pos,x).distanceTo(b.fromBufferAttribute(pos,y))])
 }
 const points=Array.from({length:pos.count},()=>new Three.Vector3());let peak=0,severe=0
 g.ready=0;g.wait=0;g.team=0;g.o=0;p.x=0;p.z=0;p.dir=0
 for(let frame=0;frame<100;frame++){
  const speed=frame<20?0:frame<65?4.5:0;p.vx=0;p.vz=speed;p.z+=speed/60;g.tick+=1/60
  Object.assign(g.ball,{x:p.x,z:p.z+1.2});g.p[0].charge=frame<15?.5:0
  rig.animate(g,1/60);rig.root.updateMatrixWorld(true);rig.mesh.skeleton.update()
  for(let j=offset;j<pos.count;j++)rig.mesh.getVertexPosition(j,points[j])
  let count=0
  for(const [x,y,base] of edges.values()){
   const dist=points[x].distanceTo(points[y]),excess=dist-base
   peak=Math.max(peak,excess);if(excess>.11&&dist>base*2)count++
  }
  severe=Math.max(severe,count)
 }
 assert(peak<.20&&severe<=12,'Distance kit deformation exceeded a safe pose bound: '+sport+' '+peak+' '+severe)
 console.log('Skinned distance-body peak excess edge stretch',sport,peak.toFixed(3),'m; severe edges',severe)
 rig.disposeDetail();rig.mesh.geometry.dispose()
}
{
 const g=match(0),p=g.p[0],opp=g.p[g.n],rig=athlete(new Three.Scene(),p,0,0,null,true)
 Object.assign(p,{x:0,z:0,dir:0,vx:0,vz:0});Object.assign(opp,{x:0,z:.63,dir:Math.PI,vx:0,vz:0})
 g.wait=0;g.ready=0;g.team=0;g.o=0;Object.assign(g.ball,{x:0,z:.28,y:.11})
 const locations=g.p.map(q=>[q.x,q.z,q.dir])
 for(let n=0;n<50;n++){g.tick+=1/60;rig.animate(g,1/60)}
 assert(Math.abs(rig.root.rotation.y)>.25&&Math.abs(rig.root.rotation.y)<.6,'Close shield stance should turn the shoulder without spinning')
 assert(rig.root.position.distanceTo(new Three.Vector3(0,0,0))<.001)
 assert.deepEqual(g.p.map(q=>[q.x,q.z,q.dir]),locations,'Visual contact must not move authoritative players')
 rig.disposeDetail();rig.mesh.geometry.dispose()
}
console.log('Close soccer shield pose preserves authoritative locations')
