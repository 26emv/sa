// Evaluate the actual three.js rig using the same animation code as gameplay.
import {athlete} from '../../dist/athlete.js'
import {match} from '../../dist/engine.js'
import * as T from '../../dist/assets/three.module.min.js'
import {writeFileSync} from 'node:fs'
global.document={createElement(){return {getContext(){return new Proxy({}, {get:()=>()=>{}})}}}}
const players=[],g=match(0,180,1,5),stage=new T.Scene(),v=new T.Vector3()
for(const [i,x,z,yaw,speed,kick] of [[0,-1.05,0,.85,4.25,0],[5,.15,-.06,-.25,0,0],[1,1.18,.06,-.5,3.4,.26]]){
 const p=g.p[i]
 Object.assign(p,{x:x-.6*Math.sin(yaw),z:z-.6*Math.cos(yaw),dir:yaw,vx:speed*Math.sin(yaw),vz:speed*Math.cos(yaw)})
 const {animate,mesh,root}=athlete(stage,p,i,0)
 for(let k=0;k<32;k++){g.tick+=1/60;p.x+=p.vx/60;p.z+=p.vz/60;p.kick=k===31?kick:0;animate(g,1/60)}
 root.position.set(x,0,z);stage.updateMatrixWorld(true);mesh.skeleton.update()
 const pos=mesh.geometry.getAttribute('position'),col=mesh.geometry.getAttribute('color')
 const vertices=[],colors=[]
 for(let j=0;j<pos.count;j++){
  mesh.getVertexPosition(j,v);mesh.localToWorld(v)
  if(![v.x,v.y,v.z].every(Number.isFinite))throw Error('Invalid deformed vertex')
  vertices.push([v.x,-v.z,v.y]);colors.push([col.getX(j),col.getY(j),col.getZ(j),1])
 }
 players.push({vertices,colors,indices:Array.from(mesh.geometry.index.array)})
}
writeFileSync(process.argv[2],JSON.stringify(players))
