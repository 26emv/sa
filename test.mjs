import {match,step,counts} from './dist/engine.js'
import assert from 'node:assert/strict'
import {room,validSnapshot} from './dist/rooms.js'
import {createView} from './dist/view.js'
const run=(g,n,a={},b={})=>{for(let i=0;i<n;i++)step(g,[a,b],1/60)}
for(let s=0;s<3;s++){
 let g=match(s)
 assert.equal(g.p.length,counts[s]*2)
 assert(validSnapshot(JSON.parse(JSON.stringify(g)),s))
 assert(!validSnapshot({...g,score:['invalid',0]},s))
 assert(!validSnapshot({...g,a:[0,99]},s))
 assert(!validSnapshot({...g,ball:null},s))
 assert(!validSnapshot(g,(s+1)%3))
 let x=g.p[0].x;run(g,25,{x:1,run:true});assert(g.p[0].x>x+1)
 run(g,1,{pass:true},{pass:true});assert(g.flight);assert.notEqual(g.a[1],counts[s])
 run(g,s===0?180:70);assert(g.o!==-1||g.loose)
 for(let i=0;i<10;i++){
 let a=match(s,30,i%3)
 for(let n=0;n<10000&&a.time>0;n++){
 let k=()=>({x:Math.sin(n*.01),z:Math.cos(n*.03),action:n%87<28,pass:n%120===0})
 step(a,[i<5?null:k(),i<7?null:k()],1/60)
 if(n%60===0)assert(validSnapshot(a,s))
 assert(Number.isFinite(a.ball.x+a.ball.y+a.ball.z));assert(a.p.every(p=>Math.abs(p.x)<=a.L&&Math.abs(p.z)<=a.W))
 }assert.equal(a.time,0)
 }
 console.log('Match, movement, switching, passing, boundaries and clocks passed:',s)
}
let g=match(2);g.ready=0;g.p[0].x=30;run(g,1);assert.equal(g.score[0],6)
g=match(2);g.ready=0;g.down=4;g.hold=0;g.p[5].x=g.p[0].x;run(g,1);assert.equal(g.team,1)
g=match(2);g.ready=0;g.p[0].x=g.p[5].x=g.target+1;g.hold=0;run(g,1);assert.equal(g.down,1);assert.equal(g.team,0)
let old=Math.random;Math.random=()=>.5
g=match(1);g.p[0].x=10;run(g,36,{action:true});run(g,60);assert.equal(g.score[0],2)
g=match(1);g.p[0].x=5;run(g,36,{action:true});run(g,60);assert.equal(g.score[0],3)
g=match(0);g.p[0].x=g.L-3;g.p[21].z=-3;run(g,1,{action:true,z:1});run(g,24);assert.equal(g.score[0],1)
Math.random=old;console.log('Scoring and downs passed')
global.window={BroadcastChannel};global.document={createElement:()=>({}),head:{append(){}}}
let host,guest
await new Promise((ok,fail)=>{
 let t=setTimeout(()=>fail(Error('room timeout')),2000)
 host=room('TEST01',true,send=>send({start:match(0)}),m=>{assert(m.input.action);clearTimeout(t);ok()},()=>{},fail)
 let reply;guest=room('TEST01',false,send=>reply=send,m=>{assert.equal(m.start.p.length,22);reply({input:{action:true}})},()=>{},fail)
})
host();guest();console.log('Room handshake, game state and input over local channel passed')
let offense=match(2);run(offense,12);assert(offense.ready>0);assert.equal(offense.time,180);run(offense,1,{x:1});assert.equal(offense.ready,0)
let clock=match(1);assert.equal(clock.p.length,10);clock.shot=.01;run(clock,1);assert.equal(clock.team,1)
let shot=match(1);shot.p[0].x=9;run(shot,35,{action:true});run(shot,1);assert(shot.ball.y>2)
console.log('Formation, shot clock, five-on-five and jump shot passed')

// Full-size and quick soccer retain legal field dimensions and roster counts.
let full=match(0),quick=match(0,180,1,5)
assert.equal(full.n,11);assert.equal(full.L*2,105);assert.equal(full.W*2,68);assert.equal(full.p.length,22)
assert.equal(quick.n,5);assert.equal(quick.L*2,48);assert.equal(quick.p.length,10)
assert(full.p[10].keeper&&full.p[21].keeper&&!full.p[4].keeper)
assert(validSnapshot(quick,0)&&!validSnapshot({...full,n:5},0)&&!validSnapshot({...full,n:22},0))
assert(full.p.slice(11).every(p=>Math.hypot(p.x,p.z)>=9.15))
run(quick,120,{x:1},null);assert(validSnapshot(quick,0))
let direction=match(0);run(direction,1,{pass:true,z:1},{});assert(direction.flight&&direction.p[direction.flight.target].z>0)
let throwIn=match(0);throwIn.p[0].z=throwIn.W;throwIn.p[0].dir=0;run(throwIn,1,{},{});assert.equal(throwIn.team,1);assert.equal(throwIn.msg,'Touchline restart')
let corner=match(0);Object.assign(corner.p[0],{x:-corner.L,z:12,dir:-Math.PI/2});run(corner,1,{},{});assert.equal(corner.team,1);assert.equal(corner.msg,'Corner kick')
const random=Math.random;Math.random=()=>.99
try{let wide=match(0);Object.assign(wide.p[0],{x:wide.L-5,z:18});run(wide,1,{action:true,z:1},{});run(wide,100,{},{});assert.equal(wide.team,1);assert.equal(wide.msg,'Goal kick')}finally{Math.random=random}
console.log('Full 11-a-side, retained quick soccer, direction pass, touchline restart, corner and goal kick passed')

// An opened host should be reachable even when the friend takes over 14s to join.
let handlers={},timerCleared=false,script
const originalTimeout=global.setTimeout,originalClear=global.clearTimeout
global.Peer=class {on(event,cb){handlers[event]=cb}destroy(){}}
global.document.head.append=tag=>script=tag
global.setTimeout=()=>42
global.clearTimeout=id=>{if(id===42)timerCleared=true}
try{
 const fresh=await import('./dist/rooms.js?timeout-test')
 const stop=fresh.room('TEST02',true,()=>{},()=>{},()=>{},assert.fail)
 script.onload()
 await Promise.resolve()
 handlers.open()
 assert(timerCleared)
 stop()
}finally{
 global.setTimeout=originalTimeout;global.clearTimeout=originalClear;delete global.Peer
}
console.log('Host availability timer and online snapshot checks passed')
