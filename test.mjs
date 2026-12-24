import {match,step,counts} from './dist/engine.js'
import assert from 'node:assert/strict'
import {room} from './dist/rooms.js'
import {createView} from './dist/view.js'
const run=(g,n,a={},b={})=>{for(let i=0;i<n;i++)step(g,[a,b],1/60)}
for(let s=0;s<3;s++){
 let g=match(s)
 assert.equal(g.p.length,counts[s]*2)
 let x=g.p[0].x;run(g,25,{x:1,run:true});assert(g.p[0].x>x+1)
 run(g,1,{pass:true},{pass:true});assert(g.flight);assert.notEqual(g.a[1],counts[s])
 run(g,70);assert.notEqual(g.o,-1)
 for(let i=0;i<10;i++){
 let a=match(s,30,i%3)
 for(let n=0;n<10000&&a.time>0;n++){
 let k=()=>({x:Math.sin(n*.01),z:Math.cos(n*.03),action:n%87<28,pass:n%120===0})
 step(a,[i<5?null:k(),i<7?null:k()],1/60)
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
g=match(0);g.p[0].x=21;g.p[9].z=-3;run(g,1,{action:true,z:1});run(g,24);assert.equal(g.score[0],1)
Math.random=old;console.log('Scoring and downs passed')
global.window={BroadcastChannel};global.document={createElement:()=>({}),head:{append(){}}}
let host,guest
await new Promise((ok,fail)=>{
 let t=setTimeout(()=>fail(Error('room timeout')),2000)
 host=room('TEST01',true,send=>send({start:match(0)}),m=>{assert(m.input.action);clearTimeout(t);ok()},()=>{},fail)
 let reply;guest=room('TEST01',false,send=>reply=send,m=>{assert.equal(m.start.p.length,10);reply({input:{action:true}})},()=>{},fail)
})
host();guest();console.log('Room handshake, game state and input over local channel passed')
let offense=match(2);run(offense,12);assert(offense.ready>0);assert.equal(offense.time,180);run(offense,1,{x:1});assert.equal(offense.ready,0)
let clock=match(1);assert.equal(clock.p.length,10);clock.shot=.01;run(clock,1);assert.equal(clock.team,1)
let shot=match(1);shot.p[0].x=9;run(shot,35,{action:true});run(shot,1);assert(shot.ball.y>2)
console.log('Formation, shot clock, five-on-five and jump shot passed')
