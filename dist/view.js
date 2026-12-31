import * as T from './assets/three.module.min.js'
import {athlete} from './athlete.js?v=20261231-skin-weights'
import LOD from './assets/player-lod.js?v=20261231-skin-weights'
const pi=Math.PI,colors=['#1672ff','#e92347']
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function court({s,L,W,n}){
 const full=s===0&&n===11
 let rng=712231;const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296)
 let c=canvas(2048,1024),mw=L+(s===2||full?5:2),mh=W+(full?4:2)
 c.scale(1024/mw,512/mh);c.translate(mw,mh)
 function rect(x,z,w,h,color){c.fillStyle=color;c.fillRect(x,z,w,h)}
 function line(x,z,x2,z2){c.beginPath();c.moveTo(x,z);c.lineTo(x2,z2);c.stroke()}
 function circle(x,z,r,a=0,b=2*pi){c.beginPath();c.arc(x,z,r,a,b);c.stroke()}
 rect(-mw,-mh,mw*2,mh*2,s===1?'#112451':'#245832')
 if(s===1){
 // Long maple staves, staggered end joints, restrained grain and
 // a warm finish. Preserve the existing rule markings on top.
 for(let j=0;j<100;j++){
  const z=-W+j*.15,offset=random()*2.55
  for(let x=-L-offset;x<L;x+=2.55){
   const start=Math.max(-L,x),end=Math.min(L,x+2.55),span=end-start
   if(span<=0)continue
   const tone=58+random()*12
   rect(start,z,span+.004,.151,'hsl('+(31+random()*6)+' 45% '+tone+'%)')
   rect(start,z,span,.007,'#6a431f5a')
   if(x>=-L)rect(x,z,.012,.15,'#57371966')
   for(let k=0;k<7;k++){
    const a=start+random()*span,len=Math.min(end-a,.25+random()*1.4)
    rect(a,z+.016+random()*.125,len,.003+random()*.004,k%2?'#8c572326':'#fff2d22a')
   }
  }
 }
 rect(-mw,-mh,2,mh*2,'#102547');rect(L,-mh,2,mh*2,'#102547')
 }else{
 for(let x=-L,i=0;x<L;x+=L/6,i++)rect(x,-W,L/6,2*W,s===0?(i%2?'#477d36':'#3b7130'):(i%2?'#477733':'#487b34'))
 for(let i=0;i<80000;i++)rect((random()-.5)*2*L,(random()-.5)*2*W,.04,.09,random()<.5?'#14380021':'#e3ed6017')
 }
 c.save();c.setTransform(1,0,0,1,0,0)
 let pixels=c.getImageData(0,0,2048,1024),data=pixels.data
 for(let y=0;y<1024;y++)for(let x=0;x<2048;x++){
  let n=4*(y*2048+x),edge=((x-1024)/1024)**2+((y-512)/512)**2
  let shade=(s===1?.96:1.055)-.125*edge+(random()-.5)*(s===1?.048:.17)+.014*Math.sin(y*.35+x*.007)
  if(s!==1){
   shade+=.015*Math.cos(x*.025-y*.043)+.013*Math.sin(x*.05+y*.07)
   let roof=Math.max(0,Math.min(1,(170-y-x*.024+12*Math.cos(x*.006))/9))
   shade*=1-.31*roof
  }
  for(let k=0;k<3;k++)data[n+k]*=shade
 }
 c.putImageData(pixels,0,0);c.restore()
 c.strokeStyle=s===1?'#fff9eb':'#ffffffd9';c.lineWidth=.105
 c.textAlign='center';c.textBaseline='middle'
 if(s!==0){
  c.save();c.scale(s===1?.060:.093,s===1?.060:.093)
  c.beginPath();c.arc(0,0,30,0,2*pi);c.fillStyle='#0e2150';c.fill();c.strokeStyle='#e2bb69';c.lineWidth=1.5;c.stroke()
  c.fillStyle='#fcfcfb';c.font='italic 900 27px Arial';c.fillText('PA',-1,-3);c.font='bold 6px Arial';c.fillText('PRO ARENA',0,16);c.restore()
 }
 for(let d of [-1,1]){
 c.save();c.scale(d,1)
 if(s===0){
 if(full){
  c.strokeRect(L-16.5,-20.16,16.5,40.32);c.strokeRect(L-5.5,-9.16,5.5,18.32)
  circle(L-11,0,.12);let a=Math.acos(5.5/9.15);circle(L-11,0,9.15,pi-a,pi+a)
  circle(L,W,1,pi,1.5*pi);circle(L,-W,1,.5*pi,pi)
 }else{c.strokeRect(L-7,-7,7,14);c.strokeRect(L-2.8,-4.6,2.8,9.2);circle(L-4.8,0,.12);circle(L-4.8,0,3.5,pi*.72,pi*1.28)}
 }else if(s===1){
 rect(L-5.8,-2.45,5.8,4.9,'#102951');
 c.save();c.translate(L+1.06,0);c.rotate(pi/2);c.scale(1,d);c.fillStyle='white';c.font='italic 900 1.08px Arial';c.fillText('P R O   A R E N A',0,0);c.restore()
 circle(L-1.55,0,1.23,pi*.5,pi*1.5)
 for(let k=0;k<4;k++)for(let sg of [-1,1])line(L-1.8-k*.95,2.45*sg,L-1.8-k*.95,2.7*sg)
 c.strokeRect(L-5.8,-2.45,5.8,4.9);circle(L-5.8,0,1.8)
 circle(L-1.55,0,6.75,.55*pi,1.45*pi);for(let n of [-1,1])line(L-2.61,n*6.67,L,n*6.67)
 }else{
 rect(L,-W,5,W*2,d===1?'#92283f':'#1246a6')
 for(let x=6;x<L;x+=6){line(x,-W,x,W);for(let a of [-1,1]){
 c.save();c.translate(x,9*a);c.scale(d,1);c.rotate(a<0?pi:0);c.font='bold 1.7px Arial';c.fillStyle='#ffffffbd';c.fillText(50-x/6*10,0,0);c.restore()}}
 for(let x=0;x<L;x+=.6)for(let z of [-12,-3,3,12])line(x,z-.22,x,z+.22)
 c.translate(L+2.35,0);c.rotate(pi/2);c.scale(1,d);c.fillStyle='white';c.font='italic bold 3px Arial';c.fillText('PRO ARENA',0,0)
 }
 c.restore()
 }
 c.strokeRect(-L,-W,2*L,2*W);line(0,-W,0,W)
 if(s!==2){circle(0,0,s?1.8:full?9.15:3.6);if(!s)circle(0,0,.12)}
 c.fillStyle='#ffffff96';c.font='italic bold '+(s?'.92':'1.25')+'px Arial';c.fillText('PRO ARENA',0,-W-1)
 return {c:c.canvas,mw,mh}
}
// Same Blender-derived turf colour for the ground and every close range blade.
// Coordinates are metres, not camera-relative; the paint and mowing pattern stay put.
const turfGLSL=`
 uniform sampler2D turfTexture;
 uniform vec2 turfSpan;
 vec3 paintedTurf(vec3 paint,vec2 metres){
  vec2 rotated=mat2(.824,.566,-.566,.824)*metres;
  vec3 grassA=texture2D(turfTexture,metres).rgb;
  vec3 grassB=texture2D(turfTexture,rotated*.71+vec2(.31,.72)).rgb;
  float fieldVariation=sin(metres.x*.73+sin(metres.y*.39))*sin(metres.y*.47+metres.x*.14);
  float fineVariation=sin(metres.x*2.21+metres.y*.73)*sin(metres.y*1.73-metres.x*.41);
  vec3 grass=mix(grassA,grassB,.46+.22*fieldVariation);
  float mask=smoothstep(.015,.078,paint.g-max(paint.r,paint.b));
  float stripe=.53+2.65*clamp(paint.g,0.,.23);
  float mowing=.88+.19*smoothstep(.095,.18,paint.g);
  float worn=sin(metres.x*.29+2.*sin(metres.y*.26))*cos(metres.y*.51+.68*sin(metres.x*.44));
  float blade=texture2D(turfTexture,rotated*2.37+vec2(.71,.29)).g;
  grass*=3.15*stripe*mowing*(.94+.23*fieldVariation+.080*fineVariation);
  grass=mix(grass,vec3(.087,.111,.044)*(stripe+.10),.10*smoothstep(.44,.93,worn));
  grass*=.87+.48*blade;
  return mix(paint,grass,.87*mask)*mix(.96+.10*clamp(grass.g*4.,0.,1.),1.,mask);
 }
`
// Dimensions shared by the terraces and their surrounding arena shell.
function seatingLayout(s){
 if(!s)return {rise:13.5,run:20.4,rows:6,landing:0,offset:2.0,gallery:2.25}
 const rows=5,rowRise=s===1?.44:.48,rowDepth=s===1?.98:1.04,landing=1.85
 return {rise:3*rows*rowRise,run:3*(rows*rowDepth+landing),rows,landing,offset:2.25,gallery:2.25}
}
// Frame the controlled athlete first, then only nearby action. Far-away passes
// should not pull the camera off the defender; the wide view remains available.
function closeAction(g,side,models,bx,by,bz){
 const active=g.a[side],focus=models[active]?.root.position
 if(!focus)return [{x:bx,y:Math.max(.9,by),z:bz}]
 const radius=g.s===1?7:11,points=[{x:focus.x,y:.08,z:focus.z},{x:focus.x,y:2.05,z:focus.z}]
 const nearby=(x,z)=>Math.hypot(x-focus.x,z-focus.z)<=radius
 if(nearby(bx,bz))points.push({x:bx,y:by,z:bz})
 let opponent=-1,best=g.s===1?4.5:6
 for(let i=0;i<g.p.length;i++)if(g.p[i].team!==side){
  const q=models[i].root.position,d=Math.hypot(q.x-focus.x,q.z-focus.z)
  if(d<best){best=d;opponent=i}
 }
 const other=g.flight?.target>=0?g.flight.target:g.o
 for(const i of new Set([opponent,other]))if(i>=0&&i!==active&&models[i]){
  const q=models[i].root.position
  if(nearby(q.x,q.z))points.push({x:q.x,y:.08,z:q.z},{x:q.x,y:2.05,z:q.z})
 }
 return points
}
export function createView(el,g,side=0,local=false){
 let {s,L,W}=g,{c,mw,mh}=court(g),full=s===0&&g.n===11,r,web=document.createElement('canvas')
 if(!web.getContext('webgl2',{antialias:true}))return flat(el,g,c,mw,mh)
 r=new T.WebGLRenderer({canvas:web,antialias:true});el.replaceChildren(web);r.setPixelRatio(Math.min(devicePixelRatio,1.6))
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,full?260:180),materials={},geo={},all=[]
 const mat=color=>typeof color==='string'?(materials[color]??=new T.MeshStandardMaterial({color,roughness:.78})):color
 function add(parent,obj,x,y,z){obj.position.set(x,y,z);parent.add(obj);return obj}
 function shape(parent,type,col,x,y,z,a,b,d){
 let geom=geo[type]??=(type==='box'?new T.BoxGeometry():type==='ball'?new T.SphereGeometry(1,12,10):type==='cone'?new T.ConeGeometry(1,1,8):new T.CylinderGeometry(1,1,1,12))
 let m=add(parent,new T.Mesh(geom,mat(col)),x,y,z);m.scale.set(a,b,d);return m
 }
 const box=(...a)=>shape(a[0],'box',...a.slice(1)),orb=(...a)=>shape(a[0],'ball',...a.slice(1)),rod=(...a)=>shape(a[0],'rod',...a.slice(1))
 function tex(canvas){let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const materialTextures=[]
 function bakedMaterial(name,repeatX,repeatY,srgb=false){
  const image=new Image(),t=new T.Texture(image)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=8
  if(srgb)t.colorSpace=T.SRGBColorSpace
  image.onload=()=>{t.needsUpdate=true}
  image.src='assets/'+name+'.webp'
  materialTextures.push(t);return t
 }
 let weave=bakedMaterial('weave',5,4), turf=null
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=s===1?1.04:1.12
 let surface=new T.MeshBasicMaterial({map:tex(c)})
 if(s!==1){
  turf=bakedMaterial('turf',2*mw,2*mh,true)
  surface=new T.MeshStandardMaterial({map:surface.map,roughness:.95,bumpMap:turf,bumpScale:.012})
  // The painted markings stay in the original pitch texture. Blend in the Blender turf
  // with continuous metre-scale UVs and hardware mip filtering.
  surface.onBeforeCompile=shader=>{
   shader.uniforms.turfTexture={value:turf}
   shader.uniforms.turfSpan={value:new T.Vector2(2*mw,2*mh)}
   shader.fragmentShader=turfGLSL+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    diffuseColor.rgb=paintedTurf(diffuseColor.rgb,vMapUv*turfSpan);
   `)
  }
 }
 if(s===1){surface=new T.MeshStandardMaterial({map:surface.map,roughness:.42,metalness:.012});surface.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 courtPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncourtPos=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec3 courtPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`vec3 refl=reflect(normalize(courtPos-cameraPosition),vec3(0.,1.,0.));
   vec2 spot=courtPos.xz+refl.xz*9.0/max(refl.y,.1);
   float broad=exp(-pow(abs(length(spot*vec2(.75,1.))-9.)/2.,2.));
   vec2 leds=mod(spot+1.8,3.6)-1.8;
   float glint=exp(-dot(leds,leds)*1.7);
   float grazing=pow(1.-clamp(dot(normalize(cameraPosition-courtPos),vec3(0.,1.,0.)),0.,1.),2.);
   outgoingLight+=vec3(.90,.93,1.)*(broad*(.012+glint*.09)+.010*glint)*(.25+.75*grazing);
   #include <opaque_fragment>`)
 }
 }
 let ground=add(scene,new T.Mesh(new T.PlaneGeometry(2*mw,2*mh,16,16),surface),0,0,0);ground.rotation.x=-pi/2;ground.receiveShadow=true
 let shadePlane=add(scene,new T.Mesh(ground.geometry,new T.ShadowMaterial({opacity:.41,color:0x041429,transparent:true,depthWrite:false})),0,.006,0)
 shadePlane.rotation.x=-pi/2;shadePlane.receiveShadow=true;shadePlane.visible=false
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 // Blue-hour match lighting. Keep direct illumination on the play area and
 // lower ambient light in the stands; the warm key and cool rim reveal form.
 scene.background=new T.Color(s===1?'#101724':'#162738');scene.fog=new T.FogExp2('#202d3a',s===0?.0032:.0046)
 scene.add(new T.HemisphereLight(0xeaf2ff,0xa59b87,1.45))
 let sun=add(scene,new T.DirectionalLight(0xfff4e4,s===1?1.95:2.25),-12,36,14)
 sun.castShadow=true;sun.shadow.mapSize.set(devicePixelRatio>1.6?1536:2048,devicePixelRatio>1.6?1536:2048)
 Object.assign(sun.shadow.camera,{left:full?-30:-24,right:full?30:24,top:full?25:23,bottom:full?-25:-23,near:.1,far:120});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.bias=-.00022;sun.shadow.normalBias=.012;sun.shadow.radius=3;scene.add(sun.target)
 add(scene,new T.DirectionalLight(0xe3eeff,1.15),14,18,-20)
 add(scene,new T.DirectionalLight(0xf1f7ff,.48),-15,11,-14)
 // Original luminous stadium boards: the surrounding architectural palette
 // stays dark so the field and fictional team kits remain legible.
 let ad=canvas(1024,64);ad.fillStyle='#0b1929';ad.fillRect(0,0,1024,64)
 ad.fillStyle='#5a7b96';ad.fillRect(0,0,1024,3);ad.fillRect(0,61,1024,3)
 ad.fillStyle='#142638';for(let i=0;i<1024;i+=64)ad.fillRect(i,5,32,54)
 ad.fillStyle='#cedbe3';ad.font='bold 27px Arial';ad.textAlign='center';ad.fillText('PRO ARENA    •    PLAY THE GAME    •    PRO ARENA',512,42)
 let board=new T.MeshBasicMaterial({map:tex(ad.canvas),toneMapped:false})
 const fanMaterial=new T.MeshStandardMaterial({color:0x162131,roughness:.94})
 const fixtures=[],clocks=[],seating=[],canopies=[]
 // Independent daylight stadium shell. A low-profile cantilever roof covers only the stands;
 // repeated steel bays, fascia, lights and columns are instanced rather than separate draw calls.
 {
  const frame=new T.BoxGeometry(1,1,1),steel=new T.MeshStandardMaterial({color:0x52677c,roughness:.6,metalness:.44}),fascia=new T.MeshStandardMaterial({color:0x27384d,roughness:.72}),lamp=new T.MeshBasicMaterial({color:0xfff3d7,toneMapped:false}),roofmat=new T.MeshStandardMaterial({color:0x273649,roughness:.81,side:T.DoubleSide})
  const up=new T.Vector3(0,1,0),pose=new T.Object3D()
  for(let axis of [0,1])for(let d of [-1,1]){
   const {rise,run,offset,gallery}=seatingLayout(s),roofY=rise+gallery+2.4
   const span=(axis?mh:mw)+run,edge=(axis?mw:mh)+run*.32,back=(axis?mw:mh)+offset+run+2.4
   const group=new T.Group();scene.add(group);canopies.push({axis,d,group})
   const point=(u,y,v)=>new T.Vector3(axis?d*v:u,y,axis?u:d*v),a=point(-span,roofY,edge),b=point(span,roofY,edge),c=point(span,roofY+2.3,back),e=point(-span,roofY+2.3,back)
   const panel=new T.BufferGeometry();panel.setAttribute('position',new T.Float32BufferAttribute([...a.toArray(),...b.toArray(),...c.toArray(),...a.toArray(),...c.toArray(),...e.toArray()],3));panel.computeVertexNormals();group.add(new T.Mesh(panel,roofmat))
   const bays=Math.ceil(span*2/6.7),metal=new T.InstancedMesh(frame,steel,bays*5+1),edgeMesh=new T.InstancedMesh(frame,fascia,bays+1),lights=new T.InstancedMesh(frame,lamp,bays*3)
   let m=0,j=0,k=0
   function beam(mesh,n,p,q,width,depth=width){
    const delta=q.clone().sub(p);pose.position.copy(p).add(q).multiplyScalar(.5);pose.quaternion.setFromUnitVectors(up,delta.clone().normalize());pose.scale.set(width,delta.length(),depth);pose.updateMatrix();mesh.setMatrixAt(n,pose.matrix)
   }
   beam(metal,m++,a,b,.36,.32)
   for(let bay=0;bay<bays;bay++){
    const u=-span+(bay+.5)*2*span/bays,front=point(u,roofY-.05,edge),rear=point(u,roofY+2.15,back),lower=point(u,roofY-1.8,back)
    beam(metal,m++,front,rear,.19,.20);beam(metal,m++,rear,lower,.18,.19)
    beam(metal,m++,front,lower,.14,.14);beam(metal,m++,lower,point(u,roofY-3.1,back),.26,.24)
    beam(metal,m++,point(u-.23,roofY-.46,edge+.18),point(u+.23,roofY-.46,edge+.18),.28,.25)
    const left=-span+bay*2*span/bays,right=-span+(bay+1)*2*span/bays
    beam(edgeMesh,j++,point(left,roofY-.12,edge),point(right,roofY-.12,edge),.46,.30)
    for(let q=-1;q<=1;q++)beam(lights,k++,point(u+q*.36-.14,roofY-.42,edge-.15),point(u+q*.36+.14,roofY-.42,edge-.15),.15,.16)
   }
   edgeMesh.count=j;group.add(metal,edgeMesh,lights)
   const lightBar=new T.MeshBasicMaterial({color:0xd3e3ec,toneMapped:false})
   const banks=new T.InstancedMesh(frame,lightBar,bays)
   const columns=new T.InstancedMesh(frame,steel,bays)
   for(let q=0;q<bays;q++){
    const u=-span+(q+.5)*2*span/bays,pos=point(u,roofY-.55,edge-.10)
    pose.position.copy(pos);pose.rotation.set(0,0,0);pose.scale.set(axis?.15:2.1,.24,axis?2.1:.15);pose.updateMatrix();banks.setMatrixAt(q,pose.matrix)
    beam(columns,q,point(u,0,back),point(u,roofY+1.7,back),.32,.32)
   }
   columns.name='Stadium support columns';group.add(banks,columns)
   // Continuous illuminated concourse bands and concrete balcony edges.
   for(const t of [1,2]){
    const y=rise*t/3+gallery,dist=(axis?mw:mh)+offset+run*t/3
    const pos=point(0,y+.12,dist)
    box(group,'#202e3e',pos.x,pos.y,pos.z,axis?.26:2*span,.55,axis?2*span:.26)
    box(group,lightBar,pos.x,y+.43,pos.z,axis?.07:2*span,.065,axis?2*span:.07)
   }
   // Independent lower bowl and upper seating deck. A recessed suite
   // level breaks the former uninterrupted wall of identical spectators.
   // All repeated bays are instanced; no per-suite lights or extra shadow pass.
   const firstTier=rise/3,landingEdge=(axis?mw:mh)+offset+run/3
   const gallerySpan=(axis?mh:mw)+run/3,facadeY=firstTier+gallery/2
   const length=2*gallerySpan,facade=point(0,facadeY,landingEdge+.14)
   box(group,'#293b50',facade.x,facade.y,facade.z,axis?.65:length,gallery,axis?length:.65)
   const baysCount=Math.ceil(length/4.7),bayWidth=length/baysCount
   const glassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.36,metalness:.24,emissive:0x293642,emissiveIntensity:.18})
   const windows=new T.InstancedMesh(frame,glassMat,baysCount),mullions=new T.InstancedMesh(frame,steel,baysCount+1)
   const windowColors=[0x516b7b,0x344e62,0x68818a,0x405c6a]
   function placeFacade(mesh,i,u,y,v,w,h,thickness){
    pose.position.copy(point(u,y,v));pose.rotation.set(0,0,0);pose.scale.set(axis?thickness:w,h,axis?w:thickness);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
   }
   for(let n=0;n<baysCount;n++){
    const u=-gallerySpan+(n+.5)*bayWidth
    placeFacade(windows,n,u,facadeY+.035,landingEdge-.24,bayWidth-.40,gallery-.60,.055)
    windows.setColorAt(n,new T.Color(windowColors[(n+axis+(d>0?1:0))%windowColors.length]))
    placeFacade(mullions,n,u-bayWidth/2,facadeY+.03,landingEdge-.30,.18,gallery-.42,.14)
   }
   placeFacade(mullions,baysCount,gallerySpan,facadeY+.03,landingEdge-.30,.18,gallery-.42,.14)
   windows.name='Club level glazing';mullions.name='Club level mullions';group.add(windows,mullions)
   const sill=point(0,firstTier+.25,landingEdge-.32),deck=point(0,firstTier+gallery+.11,landingEdge-.32)
   box(group,'#58697a',sill.x,sill.y,sill.z,axis?.47:length,.16,axis?length:.47)
   box(group,'#344658',deck.x,deck.y,deck.z,axis?.75:length,.25,axis?length:.75)
   // A real paved access strip separates the court-side LED boards from
   // the first seating row instead of planting seats on the touchline.
   const fieldEdge=axis?mw:mh,walk=point(0,-.045,fieldEdge+offset*.5)
   box(group,'#526476',walk.x,walk.y,walk.z,axis?offset:length,.08,axis?length:offset)
   const wall=point(0,.38,fieldEdge+offset-.12)
   box(group,'#344759',wall.x,wall.y,wall.z,axis?.14:length,.75,axis?length:.14)
   // Clear upper edges under the glass separate the seated silhouettes.
   // Sport-specific technical areas in the access strip behind the boards.
   if(axis===0){
    const benchCount=s===1?7:s===2?9:6,chairPitch=s===2?.62:.54
    const seatCount=benchCount*2
    const furnishings=new T.InstancedMesh(frame,fascia,seatCount*2)
    const support=new T.InstancedMesh(frame,steel,seatCount)
    for(let team=0;team<2;team++){
     const centre=(team?1:-1)*L*.57
     for(let n=0;n<benchCount;n++){
      const id=team*benchCount+n,u=centre+(n-(benchCount-1)/2)*chairPitch,v=fieldEdge+offset*.55
      placeFacade(furnishings,id*2,u,.48,v,chairPitch-.055,.11,.48)
      placeFacade(furnishings,id*2+1,u,.79,v+.23,chairPitch-.055,.54,.10)
      placeFacade(support,id,u,.235,v,.045,.47,.35)
     }
     if(s===0){
      const v=fieldEdge+offset*.66,y=1.65,c=point(centre,y,v)
      const cover=new T.MeshStandardMaterial({color:0x576e82,roughness:.42,metalness:.23})
      box(group,cover,c.x,c.y,c.z,benchCount*chairPitch+.45,.10,.90)
      for(const end of [-1,1]){
       const q=point(centre+end*(benchCount*chairPitch/2+.12),.91,v+.42)
       box(group,steel,q.x,q.y,q.z,.08,1.52,.09)
      }
     }
    }
    furnishings.name='Technical area seats';support.name='Technical area seat supports'
    group.add(furnishings,support)
    if(s===1){
     const table=point(0,.62,fieldEdge+offset*.51)
     box(group,'#293b50',table.x,table.y,table.z,3.7,1.12,.78)
     box(group,'#738396',table.x,1.22,table.z,3.86,.09,.88)
     const panel=point(0,.65,fieldEdge+offset*.51-.40)
     box(group,board,panel.x,panel.y,panel.z,3.60,.55,.045)
    }
   }
   // Batch plain architectural boxes with the same lighting response. Each
   // keeps its own original color/transform; no extra textures or shadow pass.
   const solidMaterials=new Set(Object.values(materials))
   const solids=group.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.geometry===geo.box&&solidMaterials.has(o.material))
   if(solids.length>1){
    const batch=new T.InstancedMesh(geo.box,new T.MeshStandardMaterial({color:0xffffff,roughness:.78}),solids.length)
    for(let j=0;j<solids.length;j++){
     const mesh=solids[j];mesh.updateMatrix();batch.setMatrixAt(j,mesh.matrix);batch.setColorAt(j,mesh.material.color);group.remove(mesh)
    }
    batch.name='Batched stadium architecture';group.add(batch)
   }

  }
 }

 for(let d of [-1,1]){
 const panels=full?9:3
 for(let j=0;j<panels;j++)box(scene,board,(j+.5-panels/2)*2*mw/panels,.48,d*mh,2*mw/panels-.04,.96,.18)
 if(full)for(let j=0;j<6;j++)box(scene,board,d*mw,.48,(j-2.5)*2*mh/6,.18,.96,2*mh/6-.04)
 for(let axis of [0,1]){
  let width=axis?mh:mw,depth=axis?mw:mh
  const {rise,run,rows,landing,offset,gallery}=seatingLayout(s)
  const tiers=3
  for(let j=0;j<tiers;j++){
   const drop=rise/tiers,back=run/tiers,at=depth+offset+j*back,lift=j?gallery:0,slant=s===0?back*.78:back-landing
   const strip=new T.PlaneGeometry(width*2+2*(j+1)*back,Math.hypot(drop,slant)+.04,12,1),uv=strip.getAttribute('uv')
   for(let n=0;n<uv.count;n++)uv.setXY(n,uv.getX(n)*(width+back*(j+1))*2/(rise*3.6),(j+uv.getY(n))/tiers)
   let wall=add(scene,new T.Mesh(strip,fanMaterial),axis?d*(at+slant/2):0,drop*(j+.5)+lift,axis?0:d*(at+slant/2))
   wall.name='Occluding stand backing';wall.visible=false;wall.rotation.order='YXZ';wall.rotation.x=-Math.atan2(slant,drop);wall.rotation.y=axis?-d*pi/2:d>0?pi:0
   const tread=add(scene,new T.Mesh(new T.PlaneGeometry(width*2+2*(j+1)*back,back-slant+.02),new T.MeshBasicMaterial({color:0x132135})),axis?d*(at+(back+slant)/2):0,lift+(s===0?drop*(j+1):drop*(j+1)-drop/rows+.14),axis?0:d*(at+(back+slant)/2))
   tread.rotation.order='YXZ';tread.rotation.y=wall.rotation.y;tread.rotation.x=-pi/2
   seating.push({wall,tread,axis,d,tier:j,drop,back,width,depth:at,rows,landing,lift})
  }
 }
 let first=scene.children.length
 if(s===0){
 const mouth=full?3.66:3.45,gh=full?2.44:2.6,roof=full?1.75:1.24,deep=full?2.15:1.65,rear=gh*.75
 for(let z of [-mouth,mouth])rod(scene,'white',d*L,gh/2,z,.116,gh,.116)
 box(scene,'white',d*L,gh,.0,.116,.116,mouth*2+.116)
 // Open mouth, square mesh, tensioned roof and rear support.
 const threads=[],seg=(x,y,z,X,Y,Z)=>threads.push(d*(L+x),y,z,d*(L+X),Y,Z)
 for(let j=0;j<=34;j++){let z=(j/34-.5)*mouth*2
  seg(.04,gh-.035,z,roof,rear,z);seg(roof,rear,z,deep,.035,z)
 }
 for(let k=0;k<=12;k++){
  let t=k/12,x=roof+(deep-roof)*t,y=rear*(1-t)+.035*t
  seg(x,y,-mouth,x,y,mouth)
 }
 for(let k=1;k<=8;k++){let x=k/8*roof,y=gh-(gh-rear)*k/8;seg(x,y,-mouth,x,y,mouth)}
 for(let z of [-mouth,mouth]){
  for(let k=0;k<=13;k++){let y=k/13*gh;seg(.04,y,z,y>rear?(gh-y)/(gh-rear)*roof:roof+(deep-roof)*(rear-y)/rear,y,z)}
  for(let k=1;k<=8;k++){let x=k/8*deep;seg(x,.035,z,x,x<=roof?gh-(gh-rear)*x/roof:rear*(1-(x-roof)/(deep-roof)),z)}
 }
 const net=new T.BufferGeometry();net.setAttribute('position',new T.Float32BufferAttribute(threads,3))
 scene.add(new T.LineSegments(net,new T.LineBasicMaterial({color:0xe0e6df,transparent:true,opacity:.61})))
 if(full)for(let z of [-W,W]){
  rod(scene,'#e7d74b',d*L,.76,z,.025,1.52,.025)
  const flag=new T.BufferGeometry();flag.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,.26,0,.38,.13,0],3));flag.computeVertexNormals()
  let f=add(scene,new T.Mesh(flag,new T.MeshStandardMaterial({color:0xe9b83e,side:T.DoubleSide})),d*L,1.20,z);f.rotation.y=d*.5
 }

 }else if(s===1){
 box(scene,'#152444',d*(L+.6),1.65,0,.28,3.3,.34);box(scene,'#ddeaff',d*(L-.25),3.32,0,1.8,.12,.14)
 box(scene,new T.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:.65}),d*(L-1.15),3.46,0,.09,1.1,1.86)
 let screen=canvas(128,92),display=tex(screen.canvas)
 let clock=add(scene,new T.Mesh(new T.PlaneGeometry(1.04,.75),new T.MeshBasicMaterial({map:display,side:T.DoubleSide})),d*(L-1.15),4.47,0)
 clock.rotation.y=-d*pi/2;clocks.push({screen,display,last:''})
 for(let z of [-.93,.93])box(scene,'#effaff',d*(L-1.15),3.46,z,.055,1.1,.033)
 for(let y of [2.92,4.01])box(scene,'#effaff',d*(L-1.15),y,0,.055,.033,1.9)
 // Regulation-style target marking and padded stanchion, both original.
 const x=d*(L-1.20),targetMark=new T.BufferGeometry()
 targetMark.setAttribute('position',new T.Float32BufferAttribute([x,3.10,-.30,x,3.56,-.30,x,3.56,-.30,x,3.56,.30,x,3.56,.30,x,3.10,.30,x,3.10,.30,x,3.10,-.30],3))
 scene.add(new T.LineSegments(targetMark,new T.LineBasicMaterial({color:0xf4f5f2})))
 box(scene,'#243f63',d*(L+.6),.83,0,.40,1.58,.48)

 let rim=add(scene,new T.Mesh(new T.TorusGeometry(.33,.045,8,24),mat('#ff5314')),d*(L-1.55),3.05,0);rim.rotation.x=pi/2
 add(scene,new T.Mesh(new T.CylinderGeometry(.32,.21,.48,10,3,true),new T.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.68})),d*(L-1.55),2.8,0)
 }else{
 rod(scene,'gold',d*(L+4),1.5,0,.09,3,.09);box(scene,'gold',d*(L+4),3,0,.12,.12,6);for(let z of [-3,3])rod(scene,'gold',d*(L+4),5,z,.07,4,.07)
 }
 fixtures.push({d,pieces:scene.children.slice(first)})
 }
 const shadowMat=new T.MeshBasicMaterial({color:0x001023,transparent:true,opacity:.35})
 let models=g.p.map((p,i)=>athlete(scene,p,i,s,weave,true))
 let contact=canvas(128,128),grad=contact.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(4,9,17,.44)');grad.addColorStop(.38,'rgba(3,6,12,.18)');grad.addColorStop(1,'rgba(1,3,7,0)')
 contact.fillStyle=grad;contact.fillRect(0,0,128,128)
 let ao=new T.MeshBasicMaterial({map:tex(contact.canvas),transparent:true,depthWrite:false})
 for(let model of models){let plane=add(model.root,new T.Mesh(new T.PlaneGeometry(.98,1.14),ao),0,.013,0);plane.rotation.x=-pi/2}
 let ball=orb(scene,s===1?'#ed6e18':s===2?'#8f4124':'white',0,0,0,s===2?.31:.215,.21,.21),shadow=orb(scene,shadowMat,0,.03,0,.26,.018,.22)
 if(s===0){
  // A stitched, generic 32-panel football. Use the mathematical truncated
  // icosahedron rather than painted repeating polygons. A recessed seam shell
  // and rounded panel surfaces remain readable under close-player lighting.
  ball.geometry=new T.SphereGeometry(.988,32,22)
  ball.material=new T.MeshStandardMaterial({color:0x18212b,roughness:.72})
  const ico=new T.IcosahedronGeometry(1,0),raw=ico.attributes.position,points=[],lookup=new Map(),tri=[]
  for(let n=0;n<raw.count;n++){
   const v=new T.Vector3(raw.getX(n),raw.getY(n),raw.getZ(n)),key=v.toArray().map(x=>Math.round(x*1e5)).join(',')
   if(!lookup.has(key)){lookup.set(key,points.length);points.push(v)}
   tri.push(lookup.get(key))
  }
  const neighbours=points.map(()=>new Set()),panels=[]
  const cut=(a,b)=>points[a].clone().lerp(points[b],1/3).normalize()
  for(let n=0;n<tri.length;n+=3){
   const [a,b,c]=tri.slice(n,n+3)
   for(const [x,y] of [[a,b],[b,c],[c,a]]){neighbours[x].add(y);neighbours[y].add(x)}
   panels.push({verts:[cut(a,b),cut(b,a),cut(b,c),cut(c,b),cut(c,a),cut(a,c)],white:true})
  }
  for(let a=0;a<points.length;a++){
   const axis=points[a].clone().normalize(),u=axis.clone().cross(Math.abs(axis.y)<.8?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize(),v=axis.clone().cross(u)
   const ordered=[...neighbours[a]].map(b=>cut(a,b)).sort((p,q)=>Math.atan2(p.dot(v),p.dot(u))-Math.atan2(q.dot(v),q.dot(u)))
   panels.push({verts:ordered,white:false})
  }
  const vertices=[],normals=[],colors=[],white=new T.Color('#f3f1e5'),dark=new T.Color('#203145')
  function push(pos,color){vertices.push(pos.x,pos.y,pos.z);normals.push(pos.x,pos.y,pos.z);colors.push(color.r,color.g,color.b)}
  for(const panel of panels){
   const center=panel.verts.reduce((a,b)=>a.add(b),new T.Vector3()).normalize(),col=panel.white?white:dark,edge=panel.verts.map(v=>v.clone().lerp(center,.014).normalize())
   for(let n=0;n<edge.length;n++){
    const a=edge[n],b=edge[(n+1)%edge.length]
    // Subdivide each sector into spherical triangles, with a fine physical seam.
    const divisions=5,at=(i,j)=>center.clone().multiplyScalar(1-(i+j)/divisions).addScaledVector(a,i/divisions).addScaledVector(b,j/divisions).normalize()
    const face=(p,q,r)=>{if(q.clone().sub(p).cross(r.clone().sub(p)).dot(center)<0)[q,r]=[r,q];push(p,col);push(q,col);push(r,col)}
    for(let i=0;i<divisions;i++)for(let j=0;j<divisions-i;j++){
     face(at(i,j),at(i+1,j),at(i,j+1))
     if(i+j<divisions-1)face(at(i+1,j),at(i+1,j+1),at(i,j+1))
    }
   }
  }
  ico.dispose();const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const shell=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:0}));ball.add(shell)

 }
 if(s===2){
  for(let dir of [-1,1]){let stripe=add(ball,new T.Mesh(new T.TorusGeometry(.786,.052,6,20),mat('#fff7dd')),dir*.625,0,0);stripe.rotation.y=pi/2}
  for(let n=-3;n<=3;n++)box(ball,'#fff9ed',n*.1,.981,0,.042,.039,.25)
 }
 if(s===1)for(let j=0;j<3;j++){let stripe=add(ball,new T.Mesh(new T.TorusGeometry(.994,.029,4,24),mat('#391b0c')),0,0,0);stripe.rotation.set(j===1?pi/2:0,j===2?pi/2:0,0)}
 ball.scale.multiplyScalar(s===1?.69:s===2?.68:.52);ball.castShadow=true;shadow.scale.multiplyScalar(s===0?.52:.68)
 // Dense, short curved leaves share the field colour and painted markings.
 // Wrap a fixed world-space lattice around the camera target instead of dragging
 // random spikes across the field. Leaves shrink at the edge and never cast shadows.
 let grassPatch=null,grassCentre={value:new T.Vector2()},grassSpan=new T.Vector2(10,8)
 if(s===0){
  const blade=new T.BufferGeometry(),vertices=[],normals=[]
  function leaf(x,z,angle,height,width,bend){
   const cs=Math.cos(angle),sn=Math.sin(angle)
   const v=(across,up,forward)=>[x+cs*across-sn*forward,up,z+sn*across+cs*forward]
   const a=v(-width,0,0),b=v(width,0,0),c=v(-width*.68,height*.55,bend*.30),d=v(width*.68,height*.55,bend*.30),e=v(0,height,bend)
   vertices.push(...a,...b,...c,...c,...b,...d,...c,...d,...e)
   // Mown leaf normals share the upwards bias of the baked canopy. Prevent dark,
   // oversized silhouettes from steep blades in hard directional light.
   for(let i=0;i<9;i++)normals.push(sn*.12,.993,-cs*.12)
  }
  leaf(-.007,0,.33,.027,.0018,.007);leaf(.005,.004,2.1,.021,.0016,.006)
  blade.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  blade.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.96})
  material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{turfTexture:{value:turf},turfSpan:{value:new T.Vector2(2*mw,2*mh)},fieldPaint:{value:surface.map},grassCentre,grassSpan:{value:grassSpan},pitchBounds:{value:new T.Vector2(L,W)}})
   shader.vertexShader='uniform vec2 grassCentre,grassSpan,pitchBounds; varying vec2 grassMetres; varying float grassHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 base=instanceMatrix[3].xyz;
    vec2 shift=floor((grassCentre-base.xz+.5*grassSpan)/grassSpan)*grassSpan;
    vec3 offset=vec3(shift.x,0.,shift.y);
    vec2 world=base.xz+shift;
    vec2 edge=.5*grassSpan-abs(world-grassCentre);
    vec2 boundary=pitchBounds-abs(world);
    float fade=smoothstep(0.,1.1,min(edge.x,edge.y))*smoothstep(0.,.15,min(boundary.x,boundary.y));
    transformed.y*=fade;
    // Convert the periodic world offset into the rotated/scaled instance space.
    transformed.x+=dot(instanceMatrix[0].xyz,offset)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
    transformed.z+=dot(instanceMatrix[2].xyz,offset)/dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz);
    grassMetres=world;
    grassHeight=position.y;
   `)
   shader.fragmentShader=turfGLSL+'uniform sampler2D fieldPaint; varying vec2 grassMetres; varying float grassHeight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 uv=vec2(.5+grassMetres.x/turfSpan.x,.5-grassMetres.y/turfSpan.y);
    vec3 paint=texture2D(fieldPaint,uv).rgb;
    diffuseColor.rgb=paintedTurf(paint,uv*turfSpan)*(.99+.12*clamp(grassHeight/.027,0.,1.));
   `).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
  }
  grassPatch=new T.InstancedMesh(blade,material,16000)
  let seed=9713;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),o=new T.Object3D()
  // Regular jittered spacing avoids sparse clumps; two leaves per instance.
  for(let i=0;i<grassPatch.count;i++){
   o.position.set(((i%160+rand())/160-.5)*grassSpan.x,.002,(((Math.floor(i/160)%50)*2+Math.floor(i/8000)+rand())/100-.5)*grassSpan.y)
   o.rotation.set(0,rand()*pi*2,0);o.scale.setScalar(.70+rand()*.61);o.updateMatrix();grassPatch.setMatrixAt(i,o.matrix)
  }
  grassPatch.name='Close range grass';grassPatch.receiveShadow=true;grassPatch.visible=false;grassPatch.frustumCulled=false;scene.add(grassPatch)
 }
 let target=s===2?box(scene,'#ffd52a',0,.035,0,.11,.04,W*2):null
 const animateFans=terraces(scene,seating,add,mw,mh,full,s)
 const drive=side?-1:1,labels=s===0?['Broadcast','Pitchside','Wide','End line','Tactical','Player close']:['Broadcast','Close','Wide',s===1?'Baseline':'Quarterback']
 let scrimmage=s===2?box(scene,'#1675ff',0,.032,0,.085,.04,W*2):null
 const heldBallPosition=new T.Vector3()
 let cx=g.ball.x,cz=g.ball.z,w,h,mode=s&&!local?3:0,zoom=full?.86:s===0?.98:1,previous=performance.now(),bx=cx,bz=cz,by=.16,quality=Math.min(devicePixelRatio,1.6),slow=0,limited=false,closeDistance=0
 return {label:labels[mode],orient(input){
  if(mode!==3)return input
  return {...input,x:-(input.z||0)*drive,z:(input.x||0)*drive}
 },camera(){mode=(mode+1)%labels.length
  if(s===0&&mode===5||s!==0&&mode===1){
   if(s===0)zoom=full?.17:.31
   closeDistance=0;const p=g.p[g.a[side]];if(p){cx=p.x;cz=p.z}
  }
  return labels[mode]},draw(state){
 g=state
 let now=performance.now(),dt=Math.max(1/300,Math.min(.075,(now-previous)/1000));previous=now
 if(dt>.035)slow++;else slow=Math.max(0,slow-1)
 if(slow>26){limited=true;if(quality>.9){quality=Math.max(.9,quality-.2);r.setPixelRatio(quality)}slow=0}
 if(w!==el.clientWidth||h!==el.clientHeight){w=el.clientWidth;h=el.clientHeight;r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 let b=g.ball;models.forEach(model=>model.animate(g,dt))
 let owner=g.p[g.o],tx=b.x,tz=b.z,ty=b.y
 if(owner&&s!==0){
  const anchor=models[g.o].ballAnchor(g,heldBallPosition);tx=anchor.x;tz=anchor.z;ty=anchor.y
 }else if(owner){
  const {root}=models[g.o],yaw=root.rotation.y,sc=Math.sin(yaw),cc=Math.cos(yaw)
  let forward=.30+Math.min(.34,Math.hypot(owner.vx,owner.vz)*.049)*(.5+.5*Math.sin(owner.stride*1.3)),lateral=.115
  tx=root.position.x+sc*forward+cc*lateral;tz=root.position.z+cc*forward-sc*lateral
  ty=.112+Math.min(.035,Math.hypot(owner.vx,owner.vz)*.004)*Math.max(0,Math.sin(owner.stride*2.6))
 }
 let ease=Math.hypot(bx-tx,bz-tz)>4||g.wait>0||owner&&s!==0&&g.age>.12?1:1-Math.exp(-(owner?39:70)*dt)
 const oldX=bx,oldZ=bz
 bx+=(tx-bx)*ease;bz+=(tz-bz)*ease;by+=(ty-by)*ease
 ball.position.set(bx,by,bz)
 if(s===0){
  const dx=bx-oldX,dz=bz-oldZ,d=Math.hypot(dx,dz)
  if(d>.0001&&d<1.2&&g.wait<=0)ball.rotateOnWorldAxis(new T.Vector3(dz/d,0,-dx/d),Math.min(1.6,d/.112)*(by>.18?.58:1))
 }else if(s===1)ball.rotation.set(bz*5,0,-bx*5)
 else ball.rotation.y=owner?Math.PI/2+owner.dir:g.tick*5
 shadow.position.set(bx,.03,bz)
 if(target){target.position.x=g.target;scrimmage.position.x=g.spot;scrimmage.visible=g.ready>0}
 for(let {d,pieces} of fixtures)for(let piece of pieces)piece.visible=!(mode===3&&d!==drive&&d*bx<L-3)
 for(let item of clocks){
  let n=Math.max(0,Math.ceil(g.shot)),t=Math.ceil(g.time),id=n+':'+t
  if(item.last!==id){
   item.last=id;let c=item.screen;c.fillStyle='#09121c';c.fillRect(0,0,128,92);c.textAlign='center'
   c.fillStyle='#ffc05b';c.font='bold 29px monospace';c.fillText(Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),64,28)
   c.fillStyle='#ff4935';c.font='bold 59px monospace';c.fillText(n,64,83);item.display.needsUpdate=true
  }
 }
 let portrait=w/h<1,pan=1-Math.exp(-(g.flight?10:6.8)*dt),wide=mode===2
 zoom+=((full?[.86,.42,1.72,1.1,2.15,.17]:[s===0?.98:1,.73,1.64,1,1.72,.31])[mode]-zoom)*(1-Math.exp(-5*dt))
 let dist=(full?34:s===1?14:s===2?21:18)*zoom*(portrait?(s===0&&mode===0?1.46:1.35):1)
 let lookX=bx+(owner?.vx||0)*.15,lookZ=bz+(owner?.vz||0)*.12
 if(s===0&&mode===5){const focus=g.p[g.a[side]];if(focus){lookX=focus.x+focus.vx*.12;lookZ=focus.z+focus.vz*.12}}
 if(mode===3&&s===1&&g.team===side)lookX+=drive*Math.min(1.75,(L-drive*bx)*.11)
 const limit=Math.max(L*.35,L-dist*.19*Math.min(w/h,2))
 if(!(s!==0&&mode===1)){cx+=((mode===3||mode===5?lookX:Math.max(-limit,Math.min(limit,lookX)))-cx)*pan;cz+=(lookZ*(mode===5?1:wide?.64:mode===3&&!portrait?.66:.86)-cz)*pan}
 let tilt=s===0&&mode===0?.38:.51+.12*zoom+Math.max(0,zoom-1)*.17
 if(!s&&mode===4)tilt=1.29
 if(!s&&mode===1)tilt=.17
 if(!s&&mode===5)tilt=.20
 if(s!==0&&mode===1){
  const points=closeAction(g,side,models,bx,by,bz),xs=points.map(p=>p.x),zs=points.map(p=>p.z)
  const aimX=(Math.min(...xs)+Math.max(...xs))/2,aimZ=(Math.min(...zs)+Math.max(...zs))/2
  // Smooth target motion, but bound lag after a switch or sudden turnover.
  const follow=1-Math.exp(-9*dt),lag=s===1?2.0:3.0
  cx= Math.max(aimX-lag,Math.min(aimX+lag,cx+(aimX-cx)*follow))
  cz= Math.max(aimZ-lag,Math.min(aimZ+lag,cz+(aimZ-cz)*follow))
  const angle=.46,sy=Math.sin(angle),co=Math.cos(angle),aimY=1.22
  const tan=Math.tan(camera.fov*pi/360),aspect=Math.max(.1,w/h)
  let needed=s===1?9.2:13.3
  // Fit the top and bottom of each athlete with screen margins. Perspective
  // depth matters: foreground bodies otherwise clip even when their feet fit.
  for(const p of points){
   const x=p.x-cx,y=p.y-aimY,z=p.z-cz,depth=y*sy+z*co
   needed=Math.max(needed,depth+(Math.abs(x)+.38)/(tan*aspect*.80),
    depth+(Math.abs(y*co-z*sy)+.32)/(tan*.70))
  }
  closeDistance=closeDistance?Math.max(needed,closeDistance+(needed-closeDistance)*(1-Math.exp(-3*dt))):needed
  camera.position.set(cx,aimY+closeDistance*sy,cz+closeDistance*co)
  camera.lookAt(cx,aimY,cz)
 }else if(mode===3){
  let hoops=s===1,away=g.team!==side,back=(full?20:hoops?10.6:12.7)*(portrait?1.38:1),height=(full?11.5:hoops?7.3:7.7)*(portrait?1.33:1)
  let advance=away?-.8:hoops?Math.min(5.55,(L-drive*cx)*.38):full?6.5:3.7
  camera.position.set(cx-drive*back,height,cz)
  camera.lookAt(cx+drive*advance,hoops?1.2:.76,cz)
 }else if(s===0&&mode===5){
  camera.position.set(cx+dist*.26,1.25+dist*.09,cz+dist*.97);camera.lookAt(cx,.99,cz)
 }else{
  camera.position.set(cx,dist*Math.sin(tilt)+.74,cz+dist*Math.cos(tilt));camera.lookAt(cx,s===0&&mode===0?1.75:.73,cz)
 }
 {
  const near=models.map((model,i)=>({i,dist:model.root.position.distanceTo(camera.position)})).sort((a,b)=>a.dist-b.dist)
  const soccerTight=s===0&&(mode===1||mode===5),tight=mode===1||soccerTight,budget=limited?(soccerTight?3:2):portrait?3:soccerTight?6:4
  const close=new Set(near.filter(a=>a.dist<(tight?35:27)).slice(0,budget).map(a=>a.i))
  if(tight&&!close.has(g.a[side])){
   if(s!==0&&close.size>=budget)close.delete([...close].at(-1))
   close.add(g.a[side])
  }
  for(let i=0;i<models.length;i++){models[i].setDetail(close.has(i));models[i].mesh.castShadow=near.find(a=>a.i===i).dist<73}
 }
 sun.position.set(cx-12,40,cz+11);sun.target.position.set(cx,0,cz)
 if(grassPatch){grassPatch.visible=mode===1||mode===5;grassCentre.value.set(Math.max(-L,Math.min(L,lookX)),Math.max(-W,Math.min(W,lookZ)));grassPatch.count=limited||portrait?8000:16000}
 animateFans?.(g,dt)
 for(let section of seating){
  const hide=section.axis?camera.position.x*section.d>mw-1:camera.position.z*section.d>mh-1
  if(section.fans)section.fans.visible=!hide
  if(section.seats)section.seats.visible=!hide
  if(section.structure)section.structure.visible=!hide
  section.tread.visible=!hide;section.wall.visible=false
 }
 for(let {axis,d,group} of canopies)group.visible=!(axis?camera.position.x*d>mw-1:camera.position.z*d>mh-1)
 r.render(scene,camera)
 },dispose(){models.forEach(m=>m.disposeDetail());sun.shadow.dispose();materialTextures.forEach(t=>t.dispose());scene.traverse(o=>{o.skeleton?.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});r.dispose();web.remove()}}
}
function flat(el,g,field,mw,mh){
 const c=canvas(1500,850),atlas=new Image();atlas.src='assets/team'+g.s+'.webp';el.replaceChildren(c.canvas)
 let mode=0,zoom=1,cx=g.ball.x,cz=g.ball.z,last=performance.now()
 const players=g.p.map(p=>({x:p.x,z:p.z,phase:0}))
 function circ(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
 return {camera(){mode=(mode+1)%3;return ['Broadcast','Close','Wide'][mode]},draw(g){
 let now=performance.now(),dt=Math.min(.075,(now-last)/1000),a=1-Math.exp(-dt*7);last=now
 const w=el.clientWidth,h=el.clientHeight,scale=Math.min(devicePixelRatio,1.6)
 if(c.canvas.width!==Math.round(w*scale)||c.canvas.height!==Math.round(h*scale)){c.canvas.width=Math.round(w*scale);c.canvas.height=Math.round(h*scale)}
 c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#0b1528';c.fillRect(0,0,w,h)
 zoom+=([1,1.45,.72][mode]-zoom)*a
 let full=!g.s&&g.n===11,k=Math.min(w/(full?56:g.s===1?22:32),h/(full?32:g.s===1?12:17))*zoom
 if(w<h)k=w*zoom/(full?28:g.s===1?13:16)
 cx+=(g.ball.x*.88-cx)*a;cz+=(g.ball.z*.8-cz)*a
 c.save();c.translate(w/2,h*.54);c.scale(k,k*.74);c.translate(-cx,-cz)
 c.drawImage(field,-mw,-mh,2*mw,2*mh)
 if(g.s===2){c.fillStyle='gold';c.fillRect(g.target,-g.W,.12,2*g.W)}
 for(let d of [-1,1]){if(!g.s){c.strokeStyle='white';c.lineWidth=.14;c.strokeRect(g.L*d,full?-3.66:-3.45,d*(full?2.15:1.3),full?7.32:6.9)}if(g.s===1){circ((g.L-1.55)*d,0,.43,'orange');circ((g.L-1.55)*d,0,.32,'#523717')}}
 let order=g.p.map((p,i)=>i).sort((a,b)=>g.p[a].z-g.p[b].z)
 for(let i of order){
  let p=g.p[i],m=players[i],v=Math.hypot(p.vx,p.vz),a=g.wait>0?1:1-Math.exp(-dt*35)
  m.x+=(p.x-m.x)*a;m.z+=(p.z-m.z)*a;m.phase+=dt*v/(1.65+v*.256)
  c.save();c.translate(m.x,m.z)
  c.fillStyle='#02142666';c.beginPath();c.ellipse(.18,0,.56,.24,-.24,0,2*pi);c.fill()
  if(g.a.includes(i)){c.strokeStyle=p.team?'#ff9c87':'#80ffff';c.lineWidth=.07;c.beginPath();c.arc(0,0,.57,0,2*pi);c.stroke()}
  const dir=(Math.round(p.dir*4/pi)%8+8)%8,frame=v<.35?0:1+Math.floor((m.phase%1)*12)
  c.scale(1,1/.74)
  if(atlas.complete&&atlas.naturalWidth)c.drawImage(atlas,frame*96,(dir+p.team*8)*112,96,112,-48/43,-83/43,96/43,112/43)
  c.restore()
 }
 circ(g.ball.x,g.ball.z,.18,'#07152377');circ(g.ball.x,g.ball.z-g.ball.y,.16,g.s?'#ff982f':'white');c.restore()
 },dispose(){c.canvas.remove()}}
}

// Each row shares one articulated fan mesh. Instance transforms and colors vary by seat.
function terraces(scene,sections,add,L,W,full=false,sport=0){
 const clock={value:0},roar={value:0},positions=[],normals=[],parts=[],indices=[]
 function oval(x,y,z,w,h,l,material,arm=0,leg=0){
  const sphere=new T.SphereGeometry(1,4,3),p=sphere.attributes.position,base=positions.length/3
  for(let j=0;j<p.count;j++){
   let a=p.getX(j),b=p.getY(j),c=p.getZ(j)
   positions.push(x+a*w,y+b*h,z+c*l)
   normals.push(a,b,c);parts.push(material,arm,leg)
  }
  for(let n of sphere.index.array)indices.push(n+base)
  sphere.dispose()
 }
 oval(0,1.09,0,.215,.38,.134,0)
 oval(0,1.59,.025,.101,.132,.107,1)
 oval(0,1.67,-.005,.109,.070,.112,2)
 for(let d of [-1,1]){
  oval(.108*d,.42,0,.099,.425,.119,3,0,1)
  oval(.24*d,1.16,.025,.079,.23,.08,0,d)
  oval(.25*d,.89,.113,.053,.154,.092,1,d)
  oval(.25*d,.763,.185,.052,.077,.054,1,d)
 }
 const geo=new T.BufferGeometry()
 for(const [key,array,n] of [['position',positions,3],['normal',normals,3],['part',parts,3]])geo.setAttribute(key,new T.Float32BufferAttribute(array,n))
 geo.setIndex(indices)
 // Nearest spectators use Blender-reduced anatomy; upper tiers keep
 // inexpensive individually animated silhouettes. No photographic crowd cards.
 const fanGeo=new T.BufferGeometry()
 {
  const verts=[],face=[],part=[]
  for(const [data,isHead] of [[LOD.crowd.b,false],[LOD.crowd.h,true]]){
   const offset=verts.length/3,count=isHead?data.tone.length:data.c.length
   for(let j=0;j<count;j++){
    const x=data.p[j*3]*.0001,y=data.p[j*3+1]*.0001,z=data.p[j*3+2]*.0001
    verts.push(x,y,z)
    if(isHead){
     const tone=data.tone[j],hair=y>1.735+Math.max(0,z)*.36
     part.push(hair?2:tone===2||tone===4||tone===5?4:1,0,0)
    }
    else{const tone=data.c[j],b=data.b[j],w=data.w[j]/255,signJoint=k=>k>=3&&k<=5?-1:k>=9&&k<=11?1:0
     const legJoint=k=>[6,7,8,12,13,14].includes(k)?1:0
     part.push(tone===0?1:tone>=4?3:0,signJoint(b>>4)*(1-w)+signJoint(b&15)*w,legJoint(b>>4)*(1-w)+legJoint(b&15)*w)}
   }
   for(const j of data.f)face.push(j+offset)
  }
  fanGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));fanGeo.setAttribute('part',new T.Float32BufferAttribute(part,3));fanGeo.setIndex(face);fanGeo.computeVertexNormals()
 }
 const mat=new T.MeshLambertMaterial()
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{fanTime:clock,cheer:roar})
  shader.vertexShader='attribute vec3 part; uniform float fanTime,cheer;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 seat=instanceMatrix[3].xyz;
   float seed=fract(sin(dot(seat,vec3(41.7,113.3,77.1)))*413.27);
   float phase=seed*62.8+fanTime*(2.0+seed*2.0);
   float response=smoothstep(.40,.92,fract(seed*7.31));
   float stand=smoothstep(.78,.92,fract(seed*12.53)+cheer*response*.65+.035*sin(phase*.45));
   float up=smoothstep(.76,.99,seed+cheer*response*.70+.07*sin(phase*.45))*stand;
   float clap=smoothstep(.35,.84,fract(seed*45.3))*(.28+cheer*.55);
   float sit=1.-stand;
   vec3 transformed=position;
   if(abs(part.y)>.01){
    float a=part.y*up*(2.64+.32*sin(phase*2.));
    vec2 shoulder=vec2(.21*sign(part.y),1.31);
    transformed.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*(position.xy-shoulder)+shoulder;
   }
   // Actual sitting posture: lower the pelvis onto the chair, rotate the
   // thighs forward and keep the lower legs and shoes near the concrete tread.
   // Unlike compressing the whole body, the seated torso retains its length.
   float thigh=clamp((.96-position.y)/.448,0.,1.)*part.z;
   float shin=clamp((.512-position.y)/.424,0.,1.)*part.z;
   transformed.y+=sit*(-.50+.43*thigh+.07*shin);
   transformed.z+=sit*(.39*thigh-.03*shin);
   if(abs(part.y)>.01){
    float forearm=clamp((1.24-position.y)/.40,0.,1.);
    // Rest the forearms above the lap, not through the seat or thigh.
    transformed.z+=sit*.25*forearm+clap*.15*forearm;
    transformed.y+=sit*.22*forearm+clap*.12*forearm;
    transformed.x-=sign(part.y)*clap*(.06+.04*sin(phase*2.7))*forearm;
   }
   // Different upper-body widths, seated lean and head inclination; feet
   // remain at their seat/tread. No extra meshes or material draw calls.
   float upper=smoothstep(.89,1.42,position.y);
   transformed.x*=1.+upper*(fract(seed*31.7)-.5)*.14;
   transformed.z+=upper*(fract(seed*19.1)-.38)*.12;
   transformed.x+=.029*sin(phase)*position.y;
   float glance=.10*sin(phase*.34+seed*39.);
   if(position.y>1.38) transformed.x+=glance*(position.y-1.38);
   transformed.y+=.014*sin(phase*2.)+up*.105*abs(sin(phase));

   if(part.x>.5){
    vec3 complexion=mix(vec3(.125,.056,.028),vec3(.82,.54,.37),fract(seed*9.));
    vColor.xyz=part.x<1.5?complexion:part.x<2.5?mix(vec3(.023,.016,.012),vec3(.19,.13,.065),fract(seed*7.)):part.x<3.5?mix(vec3(.025,.034,.055),vec3(.15,.15,.14),fract(seed*17.)):complexion*.42;
   }else{
    // Small variations in collars, sleeves and horizontal knit bands, all
    // authored from the instance seed with no texture or extra draw call.
    float style=fract(seed*23.);
    if(style>.67&&position.y>1.24&&position.y<1.29)vColor.xyz=mix(vColor.xyz,vec3(.54,.52,.48),.48);
    if(style<.20&&position.y>1.0&&position.y<1.34)vColor.xyz*=.86+.14*step(.52,fract(position.y*10.));
    if(style>.84&&position.y>1.35)vColor.xyz=mix(vColor.xyz,vec3(.22,.24,.27),.34);
   }
   
  `)
 }
 const colors=[0x194f91,0x94344a,0xc4c1b9,0x293344,0x657d93,0x754451,0x9c7846,0x22252c,0x52665c,0x666878,0x2b3b50,0x2b5267,0xb9ad99]
 const seatGeometry=new T.BoxGeometry(.49,.48,.095),seatMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.67})
 const seatBaseGeo=new T.BoxGeometry(.49,.10,.45),concreteGeo=new T.BoxGeometry(1,1,1)
 const concreteMat=new T.MeshStandardMaterial({color:0x475568,roughness:.95})
 const nosingMat=new T.MeshStandardMaterial({color:0xb7b3a5,roughness:.83})
 const railMat=new T.MeshStandardMaterial({color:0xadb5b9,metalness:.67,roughness:.43})
 let seed=296781;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(const section of sections){
  const {axis,d,tier,drop,back,width,depth,rows,landing,lift}=section,spacing=(sport===0?.72:.70)+tier*.07,span=width+(tier+.4)*back,n=Math.floor(span*2/spacing)
  const fans=new T.InstancedMesh(tier===0?fanGeo:geo,mat,n*rows),seats=new T.InstancedMesh(seatGeometry,seatMaterial,n*rows),bases=new T.InstancedMesh(seatBaseGeo,seatMaterial,n*rows),pose=new T.Object3D()
  const structure=new T.Group();scene.add(structure);structure.add(seats,bases)
  const steps=new T.InstancedMesh(concreteGeo,concreteMat,rows+(landing?1:0)),nosing=new T.InstancedMesh(concreteGeo,nosingMat,rows)
  const aisleEvery=sport===0?22:18,aisles=[]
  for(let col=Math.floor(aisleEvery/2);col<n-1;col+=aisleEvery)aisles.push(col)
  const aisleColumns=new Set(aisles.flatMap(col=>[col,col+1]))
  const rails=new T.InstancedMesh(concreteGeo,railMat,Math.max(1,aisles.length*(rows*2-1)))
  const stairSteps=new T.InstancedMesh(concreteGeo,concreteMat,Math.max(1,aisles.length*rows))
  const rowDepth=(back-landing)/rows,rowRise=drop/rows
  const aisleX=col=>(col+.5-(n-1)/2)*spacing
  function place(mesh,i,x,y,z,sx,sy,sz,rotation=0){
   pose.position.set(axis?d*z:x,y,axis?x:d*z);pose.rotation.set(0,rotation,0);pose.scale.set(sx,sy,sz);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
  }
  for(let row=0;row<rows;row++){
   const platform=depth+row*rowDepth
   const floor=lift+tier*drop+row*rowRise+.14
   // Solid risers fill the space below each tread; the former sloped backing
   // must remain hidden because it intersects the bent seated geometry.
   const thickness=sport===0?rowRise+.14:floor-lift
   place(steps,row,0,floor-thickness/2,platform+rowDepth*.5,axis?rowDepth:span*2,thickness,axis?span*2:rowDepth)
   place(nosing,row,0,floor+.01,platform+.035,axis?.065:span*2,.035,axis?span*2:.065)
  }
  if(landing){
   const floor=lift+tier*drop+(rows-1)*rowRise+.14
   place(steps,rows,0,lift+(floor-lift)/2,depth+rows*rowDepth+landing*.5,axis?landing:span*2,floor-lift,axis?span*2:landing)
   section.tread.position.y=floor+.012
  }
  let k=0,stairCount=0
  for(const col of aisles){
   const x=aisleX(col)
   for(let row=0;row<rows;row++){
    const floor=lift+tier*drop+row*rowRise+.14,platform=depth+row*rowDepth
    // Intermediate stair step halves the seating riser; rail stays at aisle edge.
    if(row||tier)place(stairSteps,stairCount++,x,floor-rowRise*.75,platform-rowDepth*.25,axis?rowDepth*.5:spacing*2,rowRise*.5,axis?spacing*2:rowDepth*.5)
    place(rails,k++,x+spacing*.89,floor+.40,platform+.22,.035,.80,.035)
    if(row<rows-1){
     // A continuous inclined handrail from post to post, not isolated rods.
     const u=x+spacing*.89,v=platform+.22+rowDepth/2
     pose.position.set(axis?d*v:u,floor+.80+rowRise/2,axis?u:d*v)
     const slope=new T.Vector3(axis?d*rowDepth:0,rowRise,axis?0:d*rowDepth)
     pose.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),slope.normalize())
     pose.scale.set(.038,Math.hypot(rowDepth,rowRise),.038);pose.updateMatrix();rails.setMatrixAt(k++,pose.matrix)
    }
   }
  }
  rails.count=k;stairSteps.count=stairCount
  steps.name='Solid seating risers';stairSteps.name='Aisle half steps';rails.name='Continuous aisle handrails'
  structure.add(steps,nosing,rails,stairSteps)
  seats.name='Spectator chairs';bases.name='Spectator seat bases'
  let seated=0,occupied=0
  for(let i=0;i<n*rows;i++){
   const row=Math.floor(i/n),col=i%n,x=(col-(n-1)/2)*spacing,platform=depth+row*rowDepth
   const floor=lift+tier*drop+row*rowRise+.14,at=platform+rowDepth*.66,aisle=aisleColumns.has(col)
   if(aisle)continue
   const empty=rand()<.085+(tier===2?.05:0)+.10*Math.max(0,Math.sin(col*.21+row*.56+tier)),rot=section.wall.rotation.y
   // The chair back faces the pitch, hips align above the seat, and seated
   // feet have room on the tread in front. Aisles contain no chair/fan instances.
   place(seats,seated,x,floor+.61,at+.24,.99,1,1,rot)
   place(bases,seated,x,floor+.41,at+.03,1,1,1,rot)
   const seatColor=new T.Color(tier===0?0x245385:tier===1?0x2d445e:0x36526d)
   seats.setColorAt(seated,seatColor);bases.setColorAt(seated++,seatColor)
   if(empty)continue
   const lateral=(rand()-.5)*.07,depthJitter=(rand()-.5)*.035
   pose.position.set(axis?d*(at-.03+depthJitter):x+lateral,floor,axis?x+lateral:d*(at-.03+depthJitter))
   pose.rotation.set(0,rot+(rand()-.5)*.40,0)
   pose.scale.set(.86+rand()*.20,.88+rand()*.14,.88+rand()*.12)
   pose.updateMatrix();fans.setMatrixAt(occupied,pose.matrix)
   fans.setColorAt(occupied++,new T.Color(colors[Math.floor(rand()*colors.length)]).multiplyScalar(.73+rand()*.27))
  }
  seats.count=bases.count=seated;fans.count=occupied
  fans.name='Animated supporter section';section.fans=fans;section.seats=seats;section.structure=structure;scene.add(fans)
 }
 let goals=0
 return (g,dt)=>{
  const total=g.score[0]+g.score[1]
  const excitement=g.flight?.points ? .18 : 0;
  clock.value+=dt;roar.value=total>goals?1:Math.max(excitement,roar.value-dt*.32);goals=total
 }
}
