// Export the existing game's own evaluated skinning data for Blender inspection.
import {athlete} from '../../dist/athlete.js'
import {match} from '../../dist/engine.js'
import * as T from '../../dist/assets/three.module.min.js'
import {writeFileSync} from 'node:fs'
global.document={createElement(){return {getContext(){return new Proxy({}, {get:()=>()=>{}})}}}}
const g=match(0,180,1,5),stage=new T.Scene(),players=[]
for(const [i,x,z,yaw,speed] of [[0,-.6,0,1.38,4.5],[5,.7,-.08,-1.2,3.2],[1,-1.9,2.3,1.2,5.5]]){
  Object.assign(g.p[i],{x,z,dir:yaw,vx:speed*Math.sin(yaw),vz:speed*Math.cos(yaw)})
  const {animate,mesh}=athlete(stage,g.p[i],i,0)
  for(let k=0;k<20;k++){g.tick+=1/60;animate(g,1/60)}
  stage.updateMatrixWorld(true)
  mesh.skeleton.update()
  const pos=mesh.geometry.getAttribute('position'),col=mesh.geometry.getAttribute('color')
  const vertices=[],colors=[]
  const v=new T.Vector3()
  for(let j=0;j<pos.count;j++){
    mesh.getVertexPosition(j,v)
    mesh.localToWorld(v)
    vertices.push([v.x,-v.z,v.y])
    colors.push([col.getX(j),col.getY(j),col.getZ(j),1])
  }
  players.push({vertices,colors,indices:Array.from(mesh.geometry.index.array)})
}
writeFileSync(process.argv[2],JSON.stringify(players))
