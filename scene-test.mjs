import {athlete} from './dist/athlete.js'
import * as Three from './dist/assets/three.module.min.js'
import {match,step} from './dist/engine.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let gpu=false,calls=0
const T={...Three,WebGLRenderer:class {
 shadowMap={};setPixelRatio(){} setSize(){} dispose(){}
 render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld();let meshes=0;scene.traverse(o=>{if(o.isMesh)meshes++;assert(o.matrixWorld.elements.every(Number.isFinite))});assert(meshes>50);let rigs=0;scene.traverse(o=>{if(!o.isSkinnedMesh)return;rigs++;o.skeleton.update();assert(o.skeleton.bones.length===15);assert(o.geometry.attributes.position.count>3000);assert(o.skeleton.boneMatrices.every(Number.isFinite))});assert(rigs>=6);calls++}
}}
const createView=new Function('T','athlete',readFileSync('dist/view.js','utf8').replace(/^import .*\n/gm,'').replace('export function','function')+';return createView')(T,athlete)
global.Image=class {};global.devicePixelRatio=1
global.document={createElement(){return {remove(){},getContext(name){if(name==='webgl2')return gpu;return new Proxy({canvas:this,getImageData:()=>({data:new Uint8ClampedArray(2048*1024*4)}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})})}}}}
for(gpu of [false,true])for(let s=0;s<3;s++){
 let el={clientWidth:1366,clientHeight:768,replaceChildren(){}},g=match(s),v=createView(el,g)
 for(let i=0;i<3;i++){step(g,[{x:1},null],1/60);v.draw(g);el.clientWidth=390;v.camera()}
 v.dispose()
}
assert.equal(calls,9)
console.log('Scene construction and finite transforms verified with mock renderer')
for(let s of [1,2])for(let side of [0,1]){
 const v=createView({clientWidth:1280,clientHeight:720,replaceChildren(){}},match(s),side)
 const up=v.orient({x:0,z:-1}),right=v.orient({x:1,z:0})
 assert.equal(up.x,side?-1:1);assert.equal(right.z,side?-1:1)
 assert.equal(v.camera(),'Broadcast');assert.equal(v.orient({x:1,z:0}).x,1)
 v.dispose()
}
console.log('Baseline and quarterback camera controls verified on both teams')
const soccer=match(0),broadcast=createView({clientWidth:1280,clientHeight:720,replaceChildren(){}},soccer)
for(const angle of ['Pitchside','Wide','End line','Tactical','Broadcast']){
 assert.equal(broadcast.camera(),angle)
 broadcast.draw(soccer)
}
broadcast.dispose()

// Test game cues independently of whether the runner has an installed English voice.
const spoken=[],starts=[]
const gain={value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}}
const node=()=>({gain,Q:{},frequency:gain,playbackRate:{},connect(next){return next},start(){starts.push(1)},stop(){},disconnect(){}})
const ctx={createGain:node,createBuffer:()=>({getChannelData:()=>new Float32Array(16)}),createBufferSource:node,createBiquadFilter:node,createOscillator:node,currentTime:0}
const createSound=new Function('window','SpeechSynthesisUtterance','settings',readFileSync('dist/app.js','utf8').split('let stadium\n').at(-1)+';return stadiumAudio')({speechSynthesis:{speak(line){spoken.push(line.text)},cancel(){}}},class {constructor(text){this.text=text}},{sound:true})
const state=match(0),sound=createSound(ctx,state)
state.time=119.99;sound.update(state);sound.update(state)
assert.equal(spoken.filter(line=>line.includes('Two minutes')).length,1)
state.events++;state.flight={points:1};sound.update(state)
assert.equal(starts.length,6)
state.team=1;state.score[0]++;sound.update(state)
assert(spoken.at(-1).includes('Goal! Blue'))
sound.stop()
console.log('Soccer cameras, crowd, kick and commentary triggers passed')
