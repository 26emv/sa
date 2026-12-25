import * as T from './assets/three.module.min.js'
import HEAD from './assets/player-head.js'
import BODY from './assets/player-body.js'
import LOD from './assets/player-lod.js'
import MOTION from './assets/player-motion.js'
const {sin,cos,PI,abs,min,max}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t
const tau=PI*2,angle=a=>Math.atan2(sin(a),cos(a)),smoothKick=t=>t*t*(3-2*t)
export function capturedGait(phase,running){
 const f=((phase/tau)%1+1)%1*48,i=Math.floor(f),t=f-i,j=(i+1)%48,w=MOTION.walk.frames,r=MOTION.run.frames
 return w[i].map((v,k)=>mix(mix(v,w[j][k],t),mix(r[i][k],r[j][k],t),running))
}
const names=['VEGA','KING','ROSSI','SANTOS','COLE','SILVA','BANKS','PARK','MILLS','CRUZ','REED','FLORES','BELL','VALE','MARIN','KIM','HAYES','RIVERA','SHAW','COSTA','STONE','LOPEZ']
function uniform(i,n,s){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,512,256)
 ctx.fillStyle='#000';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='900 86px Arial';ctx.fillText(n,384,122)
 ctx.font='bold 18px Arial';ctx.fillText(names[i%names.length],384,65)
 ctx.font='900 '+(s===0?32:62)+'px Arial';ctx.fillText(n,128,121)
 ctx.font='900 15px Arial';ctx.fillText('ARENA',128,78)
 const t=new T.CanvasTexture(c);t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t
}
// Cross-sections are specified in metres in the bind pose. Skin weights blend across joints.
export function athlete(scene,p,i,s,weave=null,distanceLOD=false){
 const keeper=s===0&&p.keeper,football=s===2,hoops=s===1
 const kit=keeper?(p.team?'#ff9c19':'#00a88e'):!s?(p.team?'#c51931':'#53aeec'):p.team?'#de183d':'#125bdf',trim=p.team?'#ffe7bc':'#eefaff'
 const pants=!s&&!keeper?(p.team?'#ac142c':'#f5f7fb'):hoops?kit:p.team?'#172442':'#f3f6ff',skin=['#ab6540','#80462b','#d19468','#603421','#cd8860','#82462f','#bf734e','#d69b76','#693621','#a05b38'][i%10]
 const hair=i%4===2?'#492d1d':'#201817',boot=['#f0f3f2','#ee5d16','#e2ff40','#151a27','#56e5f7'][i%5]
 const root=new T.Group();scene.add(root)
 const bones=[],rest=[]
 let positions=[],color=[],indices=[],weights=[],joints=[],uv=[],bodyParts=[],bodyStart=-1
 function bone(parent,x,y,z=0){
  let b=new T.Bone(),v=new T.Vector3(x,y,z);b.position.copy(v)
  if(parent!==null){b.position.sub(rest[parent]);bones[parent].add(b)}
  rest.push(v);return bones.push(b)-1
 }
 const hip=bone(null,0,.96),spine=bone(hip,0,1.07),head=bone(spine,0,1.57),sides=[]
 const width=football?1.12:1,shoulder=.198*width
 function blend(a,b,t){return [a,b,clamp(t)]}
 function loft(rows,col,bind,segments=16,style=''){
  const offset=positions.length/3,base=new T.Color()
  for(let j=0;j<rows.length;j++){
   let [y,rx,rz,x=0,z=0,tint=1]=rows[j]
   for(let k=0;k<=segments;k++){
    let u=k/segments,a=(u-.25)*tau,dx=sin(a),dz=cos(a),r=1,shade=tint
    let paint=typeof col==='function'?col(y,dx,dz,j):col
    if(style==='kit'||style==='shorts'){
     const fold=sin(a*7+y*16)+.6*cos(11*a-y*24)+.4*sin(14*a+y*5)
     r+=.013*fold;shade*=.94+.045*fold
     if(style==='kit'&&abs(dx)>.95)shade*=.72
    }
    if(style==='face'&&dz>.5){
     const eyes=Math.exp(-(((y-1.724)/.014)**2))*Math.exp(-(((abs(dx)-.42)/.19)**2))
     shade*=1-.47*eyes;r-=eyes*.05
    }
    if(style==='kit'&&!s&&!keeper){
     shade*=.958+.036*sin(42*dx+17*y)+.02*cos(91*y+dx*5)
     if(p.team&&dz>.5&&y>1.41+(dx+.5)*.055&&y<1.432+(dx+.5)*.055)paint='#e8c6b8'
    }
    if(style==='hair'){r+=.038*sin(k*643+j*85);shade*=.9+.1*cos(k*11+j)}
    positions.push(x+rx*dx*r,y,z+rz*dz*r)
    base.set(paint).multiplyScalar(shade);color.push(base.r,base.g,base.b)
    let b=typeof bind==='function'?bind(y):bind
    if(typeof b==='number')b=[b,0,0]
    joints.push(b[0],b[1],0,0);weights.push(1-b[2],b[2],0,0)
    if(style==='kit')uv.push(u,clamp((y-.97)/.6));else uv.push(.01,.01)
    if(j&&k){let q=offset+j*(segments+1)+k,h=q-segments-1;indices.push(h-1,h,q-1,h,q,q-1)}
   }
  }
 }
 function detail(b,col,x,y,z,rx,ry,rz,n=10){
  let rows=[];for(let j=0;j<=6;j++){let a=(j/6-.5)*PI;rows.push([y+sin(a)*ry,max(.0001,cos(a)*rx),max(.0001,cos(a)*rz),x,z])}
  loft(rows,col,b,n)
 }
 const chest=y=>blend(hip,spine,(y-.99)/.24)
 const trunk=[[.985,.154,.116,0,0,.65],[1.006,.179,.124],[1.04,.173,.126],[1.064,.177,.12],[1.11,.16,.112],[1.16,.159,.115],[1.21,.171,.12],[1.28,.189,.128],[1.35,.209,.136,0,.006],[1.405,.221,.143,0,.009],[1.45,.226,.138],[1.49,.222,.128],[1.51,.204,.115],[1.53,.164,.104],[1.547,.112,.094],[1.558,.081,.08],[1.559,.054,.055]]
 if(s!==0)loft(trunk.map(([y,x,z,...a])=>[y,x*width,z*width,...a]),(y,dx,dz)=>y>1.546||y>1.48&&abs(dx)>.85?trim:kit,chest,32,'kit')
 const neck=y=>blend(spine,head,(y-1.52)/.12)
 loft(s===0?[[1.52,.078,.072,0,-.014],[1.55,.068,.065,0,-.021],[1.58,.060,.062,0,-.026],[1.609,.057,.061,0,-.025],[1.628,.046,.050,0,-.025]]:[[1.52,.083,.08,0,0,.62],[1.57,.068,.072],[1.62,.062,.069,0,.006,.62],[1.665,.072,.075,0,.01]],skin,neck)
 const neckBase=[positions.slice(),color.slice(),indices.slice(),weights.slice(),joints.slice(),uv.slice()]
 function appendHead(data,scale=1){
  const start=positions.length/3,baseSkin=new T.Color(skin)
  for(let k=0;k<data.tone.length;k++){
   const x=data.p[k*3]*scale,y=data.p[k*3+1]*scale,z=data.p[k*3+2]*scale,tone=data.tone[k]
   // Small proportion differences preserve distinct fictional players.
   const sx=[1.04,.94,1.025,.97,1.02][i%5],sz=[1.0,1.03,.96,1.04,.98][i%5]
   const face=clamp((z+.01)/.11),jaw=clamp(1-Math.abs(y-1.648)/.044),cheek=clamp(1-Math.abs(y-1.701)/.035)*face
   const jawWidth=1+[.045,-.045,.02,-.018,.035][i%5]*jaw,cheekDepth=[.002,-.0025,.001,.003,-.001][i%5]*cheek
   // Close-fitting hair follows the actual anatomical scalp, not a spherical cap.
   // The taper varies across the temples, forehead, nape and each fictional haircut.
   const front=clamp((z+.015)/.10),side=clamp(abs(x)/.075),style=i%5
   const line=1.677+front*(.091+[.002,.014,-.009,.006,.019][style])+side*.018
   const hairMask=tone===0&&!(y<1.738&&abs(x)>.073&&z>-.044)?clamp((y-line+.004*sin(x*180+style))/.018):0
   const grain=.9+.10*sin(x*1293+y*2047+z*736)
   const fullness=[.002,.004,.0025,.003,.001][style]*hairMask
   positions.push(x*sx*jawWidth+x*fullness*8,y+fullness*clamp((y-1.72)/.11),z*sz+z*fullness*6+cheekDepth)
   const c=baseSkin.clone()
   if(tone===1)c.lerp(new T.Color('#80443b'),.38)
   if(tone===2)c.set('#30251e')
   if(tone===3)c.set('#e1ded1')
   if(tone===4)c.set(['#55412b','#46311d','#53604b','#392b1e','#685037'][i%5])
   if(tone===5)c.set('#181714')
   if(tone===0){
    // Independently varied cheek warmth, beard shadow and subtle skin pigmentation.
    const beard=i%4===1||i%4===3?face*clamp((1.680-y)*45)*clamp((y-1.615)*45):0
    c.lerp(new T.Color('#a55e45'),cheek*.06);c.multiplyScalar(1-.14*beard)
    c.multiplyScalar(.98+.026*sin(x*137+y*89+z*193))
   }
   if(hairMask>0)c.lerp(new T.Color(hair).multiplyScalar(grain),hairMask)
   color.push(c.r,c.g,c.b)
   joints.push(head,0,0,0);weights.push(1,0,0,0);uv.push(.01,.01)
  }
  for(const index of data.f)indices.push(start+index)
 }
 if(s===0)appendHead(distanceLOD?LOD.match.h:HEAD,distanceLOD?.0001:1)
 else{
 loft([[1.596,.018,.025,0,.074,.65],[1.605,.041,.052,0,.051,.8],[1.62,.06,.07,0,.034],[1.645,.074,.088,0,.018],[1.662,.08,.097,0,.01],[1.684,.085,.102,0,.009],[1.705,.089,.104,0,.008],[1.724,.09,.104,0,.005],[1.738,.091,.11,0,.006],[1.772,.089,.111,0,.003],[1.802,.078,.095],[1.827,.052,.074],[1.84,.008,.01]],skin,head,24,'face')
 loft([[1.673,.008,.013,0,.108],[1.681,.016,.017,0,.112],[1.688,.014,.021,0,.112],[1.715,.009,.008,0,.108],[1.738,.008,.005,0,.108]],skin,head,10)
 for(let side of [-1,1]){
  detail(head,skin,.088*side,1.69,-.002,.013,.028,.017)
  detail(head,'#281c19',.036*side,1.735,.105,.026,.004,.004)
  detail(head,'#b89580',.036*side,1.719,.102,.016,.005,.004)
  detail(head,'#251914',.036*side,1.719,.106,.006,.005,.002)
 }
 detail(head,'#62342a',0,1.65,.107,.027,.003,.003)
 }
 let extra=[.018,.042,.006,.029,.003][i%5]
 if(s!==0)loft([[1.654,.062,.049,0,-.047],[1.693,.088,.072,0,-.034],[1.735,.094,.094,0,-.017],[1.765,.095,.117],[1.79+extra,.095,.114],[1.822+extra,.076,.098],[1.84+extra,.052,.073],[1.85+extra,.001,.001]],hair,head,24,'hair')
 if(football){
  loft([[1.618,.114,.087,0,-.031],[1.67,.131,.107,0,-.031],[1.753,.137,.143],[1.79,.134,.155],[1.856,.103,.119],[1.886,.064,.077],[1.898,.001,.001]],(y,x)=>abs(x)<.13?trim:kit,head,24)
  for(let y of [1.631,1.685])detail(head,'#253041',0,y,.143,.129,.008,.014)
  for(let d of [-1,1])detail(head,'#202935',d*.087,1.67,.145,.007,.059,.009)
 }
 if(s!==0)loft([[.853,.143,.105],[.89,.174,.136],[.94,.185,.139],[1,.17,.118],[1.024,.158,.11]],pants,hip,24,'shorts')
 for(let side of [-1,1]){
  let sx=side*shoulder,hx=side*.096
  const upper=bone(spine,sx,1.47),elbow=bone(upper,sx,1.15),hand=bone(elbow,sx,.888)
  const thigh=bone(hip,hx,.96),knee=bone(thigh,hx,.512),ankle=bone(knee,hx,.088)
  sides.push({side,upper,elbow,hand,thigh,knee,ankle})
  if(s===0)continue
  const armWeights=y=>y<.98?blend(hand,elbow,(y-.85)/.075):y>1.425?blend(upper,spine,(y-1.425)*6):blend(elbow,upper,(y-1.08)/.14)
  let arm=[[.872,.032,.028],[.91,.033,.031],[.971,.039,.041],[1.035,.049,.053],[1.08,.052,.058],[1.116,.043,.048],[1.15,.042,.046],[1.182,.047,.049],[1.241,.057,.063],[1.295,.06,.068],[1.359,.058,.064],[1.405,.07,.076],[1.456,.081,.088],[1.495,.074,.077],[1.526,.052,.052],[1.54,.006,.006]]
  loft(arm.map(([y,x,z])=>[y,x,z,sx,y<1.15?.008:-.003]),(y)=>y>.91&&y<.98&&(i+side)%3===0?trim:skin,armWeights)
  if(!hoops)loft([[1.247,.069,.076],[1.258,.073,.08],[1.28,.071,.078],[1.345,.074,.084],[1.394,.088,.098],[1.45,.095,.102],[1.49,.09,.093],[1.524,.068,.078],[1.544,.029,.048],[1.55,.004,.005]].map(([y,x,z])=>[y,x*width,z*width,sx,0]),y=>y<1.265||football&&y>1.34&&y<1.4?trim:kit,armWeights,16,'shorts')
  const glove=keeper||football?trim:skin
  loft([[.733,.017,.026,sx,.028],[.754,.027,.039,sx,.016],[.81,.028,.047,sx,.006],[.849,.027,.046,sx,.004],[.886,.031,.03,sx,.009]],glove,hand,12)
  detail(hand,glove,sx-side*.022,.815,.046,.016,.045,.016)
  const legWeights=y=>y<.16?blend(ankle,knee,(y-.055)/.072):y>.84?blend(thigh,hip,(y-.84)/.19):blend(knee,thigh,(y-.439)/.142)
  const leg=[[.061,.036,.042],[.119,.035,.044],[.171,.033,.046],[.224,.039,.055,-.005],[.292,.054,.067,-.015],[.346,.063,.074,-.019],[.397,.061,.065,-.014],[.449,.051,.058],[.49,.054,.06,.007],[.511,.06,.068,.009],[.548,.063,.07,.011],[.608,.074,.084,.013],[.675,.086,.095,.007],[.747,.096,.106],[.82,.099,.115],[.9,.096,.117],[.956,.078,.095]]
  loft(leg.map(([y,x,z,o])=>[y,y>.57?x*.87:x,y>.57?z*.84:z,hx,o]),y=>football&&y>=.49?pants:skin,legWeights)
  let cuff=hoops?.57:football?.45:.693
  loft([[cuff,.1,.117],[cuff+.018,.101,.118],[cuff+.046,.099,.113],[.81,.108,.13],[.865,.108,.139],[.929,.098,.14],[.975,.082,.116]].map(([y,x,z])=>[y,x,z,hx,0]),(y,dx)=>dx*side>.89||y<cuff+.012?kit:pants,legWeights,20,'shorts')
  const sock=hoops?.247:.484
  loft([...leg.filter(row=>row[0]<sock),[sock-.018,hoops?.046:.057,.063],[sock,hoops?.047:.058,.063]].sort((a,b)=>a[0]-b[0]).map(([y,x,z,o])=>[y,x+.003,z+.004,hx,o]),y=>hoops||y>sock-.025||y<sock-.045&&y>sock-.064?trim:kit,legWeights)
  loft([[.006,.053,.143,.076],[.021,.059,.15,.076],[.036,.058,.151,.076],[.06,.057,.141,.067],[.081,.052,.108,.037],[.11,.049,.075,.009],[.126,.045,.059],[.132,.038,.046]].map(([y,x,z,o])=>[y,x,z,hx,o]),(y,x)=>y<.03?'#1a2030':abs(x)>.9&&y>.05&&y<.082?trim:boot,ankle,18)
 }
 function appendBody(data){
  const start=positions.length/3,base=new T.Color(),palette=[skin,kit,kit,trim,pants,kit,boot,'#22242a']
  bodyStart=start
  for(let k=0;k<data.c.length;k++){
   const x=data.p[k*3]*.0001,y=data.p[k*3+1]*.0001,z=data.p[k*3+2]*.0001,tone=data.c[k]
   positions.push(x,y,z)
   const glove=keeper&&tone===0&&y<.925&&abs(x)>.13&&y>.68
   base.set(glove?trim:palette[tone])
   if(tone===1||tone===2||tone===4){
    // Low-amplitude folds and shaded seams on the original kit.
    base.multiplyScalar(.95+.035*sin(x*81+y*56)+.021*sin(z*113+y*31))
    if(tone===1&&p.team&&z>.025&&y>1.41+x*.14&&y<1.435+x*.14)base.set('#e8c6b8')
   }
   if(tone===6){
    if(y<.048)base.lerp(new T.Color('#252a33'),.35)
    if(z>.05&&z<.12&&y>.075&&abs(Math.sin(z*390))>.8)base.multiplyScalar(.76)
   }
   color.push(base.r,base.g,base.b)
   const b=data.b[k],w=data.w[k]/255
   const arm=j=>[3,4,5,9,10,11].includes(j)
   bodyParts.push(1+((arm(b>>4)?1-w:0)+(arm(b&15)?w:0)))
   joints.push(b>>4,b&15,0,0);weights.push(1-w,w,0,0)
   if(tone===1){let u=.25+Math.atan2(x,z)/tau;uv.push(u<0?u+1:u,clamp((y-.97)/.6))}
   else uv.push(.01,.01)
  }
  for(const j of data.f)indices.push(start+j)
 }
 if(s===0)appendBody(distanceLOD?LOD.match.b:BODY)
 function buildGeometry(){
 const geometry=new T.BufferGeometry()
 for(let [k,v,n] of [['position',positions,3],['color',color,3],['skinWeight',weights,4],['skinIndex',joints,4],['uv',uv,2]])geometry.setAttribute(k,k==='skinIndex'?new T.Uint16BufferAttribute(v,n):new T.Float32BufferAttribute(v,n))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 if(s===0){const part=new Float32Array(positions.length/3);part.set(bodyParts,bodyStart);geometry.setAttribute('bodyPart',new T.BufferAttribute(part,1))}
 // Smooth duplicated seam normals so UV splits do not leave dark seams on the face or clothing.
 if(!s){
  const p=geometry.attributes.position,n=geometry.attributes.normal,groups=new Map()
  for(let j=0;j<p.count;j++){
   let key=[p.getX(j),p.getY(j),p.getZ(j)].map(x=>Math.round(x*100000)).join(',')
   let group=groups.get(key)
   if(!group){group=[];groups.set(key,group)}group.push(j)
  }
  for(const group of groups.values()){
   if(group.length<2)continue
   const average=new T.Vector3()
   for(const j of group)average.add(new T.Vector3(n.getX(j),n.getY(j),n.getZ(j)))
   average.normalize();for(const j of group)n.setXYZ(j,average.x,average.y,average.z)
  }
 }

 return geometry
 }
 const geometry=buildGeometry()
 let lowGeometry=distanceLOD?geometry:null,highGeometry=distanceLOD?null:geometry
 const shirtNumber=s===0?[9,11,7,10,8,6,3,4,5,2,1][p.j]||1:[10,7,12,4,1][p.j]||1
 let atlas=uniform(i,keeper?1:shirtNumber,s)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:s===0?.79:.76,map:atlas,bumpMap:weave,bumpScale:weave?.0035:0})
 const clothClock={value:0},clothSpeed={value:0}
 material.customProgramCacheKey=()=>s===0?'arena-soccer-tailored-v2':'arena-legacy-kit'
 material.onBeforeCompile=shader=>{
  if(s!==0){shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb = mix(vColor.rgb, vec3(0.96), 1.0-diffuseColor.r);');return}
  Object.assign(shader.uniforms,{clothClock,clothSpeed,kitColor:{value:new T.Color(kit)},trimColor:{value:new T.Color(trim)},shortsColor:{value:new T.Color(pants)},skinColor:{value:new T.Color(skin)},bootColor:{value:new T.Color(boot)},keeperKit:{value:keeper?1:0},redKit:{value:p.team?1:0}})
  shader.vertexShader='attribute float bodyPart; varying float vBody; varying vec3 vBind; uniform float clothClock, clothSpeed;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vBody=bodyPart; vBind=position;
   // Restrained fabric motion: sleeve and jersey edges move with exertion.
   float jersey=step(.5,bodyPart)*(1.-step(1.5,bodyPart))*smoothstep(.985,1.06,position.y)*(1.-smoothstep(1.42,1.53,position.y));
   float folds=sin(position.y*52.+position.x*41.+clothClock*8.)+sin(position.z*73.-clothClock*6.);
   transformed+=normal*folds*jersey*(.0012+.0019*clothSpeed);
   `)
  shader.fragmentShader='varying float vBody; varying vec3 vBind; uniform vec3 kitColor, trimColor, shortsColor, skinColor, bootColor; uniform float keeperKit, redKit;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec3 pigment=vColor.rgb;
   if(vBody>.5){
    float y=vBind.y;
    bool arm=vBody>1.5;
    bool cloth=false;
    if(arm){
     pigment=skinColor;
     if(y>1.29){pigment=kitColor;cloth=true;}
     else if(y>1.255){pigment=trimColor;cloth=true;}
     else if(keeperKit>.5&&y<.925&&y>.68){pigment=trimColor;}
    }else if(y>1.555){pigment=skinColor;}
    else if(y>1.531){pigment=trimColor;cloth=true;}
    else if(y>.98){pigment=kitColor;cloth=true;
     if(redKit>.5&&vBind.z>.025&&y>1.41+vBind.x*.14&&y<1.427+vBind.x*.14)pigment=vec3(.81,.56,.48);}
    else if(y>.686){pigment=shortsColor;cloth=true;}
    else if(y>.515){pigment=skinColor;}
    else if(y>.485){pigment=trimColor;cloth=true;}
    else if(y>.132){pigment=kitColor;cloth=true;}
    else if(y>.029){pigment=bootColor;
     if(y<.048)pigment=mix(pigment,vec3(.025,.028,.038),.35);}
    else pigment=vec3(.017,.019,.024);
    if(cloth)pigment*=.96+.035*sin(vBind.x*81.+y*56.)+.019*sin(vBind.z*113.+y*31.);
    else if(y>.50)pigment*=.982+.019*sin(vBind.x*235.+y*113.+vBind.z*214.);
   
   }
   diffuseColor.rgb=mix(pigment,vec3(.96),1.-diffuseColor.r);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   // Skin, performance textile and boots have different surface response.
   float skinRegion=1.-step(.5,vBody);
   if(vBody>.5){
    float y=vBind.y;
    if(vBody>1.5)skinRegion=1.-step(1.255,y);
    else skinRegion=step(.515,y)*(1.-step(.686,y))+step(1.555,y);
   }
   roughnessFactor=mix(.84,.55,clamp(skinRegion,0.,1.));
   if(vBody>.5&&vBind.y<.132)roughnessFactor=.58;
  `);
 }

 const mesh=new T.SkinnedMesh(geometry,material);mesh.add(bones[0]);root.add(mesh);mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=true;mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.65);mesh.castShadow=true;mesh.receiveShadow=true
 if(!s)mesh.scale.set([1.02,.94,1.065,.985,1.036][i%5],[1.012,.955,1.047,.986,1.024][i%5],[1.02,.96,1.035,.98,1.012][i%5])
 else mesh.scale.setScalar((hoops?1.071:1)*[1,.983,1.035,.994,1.02][i%5])
 function setDetail(high){
  if(!distanceLOD)return
  if(high&&!highGeometry){
   ;[positions,color,indices,weights,joints,uv]=neckBase.map(a=>a.slice());bodyParts=[];bodyStart=-1
   appendHead(HEAD);appendBody(BODY);highGeometry=buildGeometry()
   positions=[];color=[];indices=[];weights=[];joints=[];uv=[];bodyParts=[]
  }
  const wanted=high?highGeometry:lowGeometry
  if(wanted&&mesh.geometry!==wanted)mesh.geometry=wanted
 }
 function disposeDetail(){if(lowGeometry&&lowGeometry!==mesh.geometry)lowGeometry.dispose();if(highGeometry&&highGeometry!==mesh.geometry)highGeometry.dispose()}
 if(distanceLOD){positions=[];color=[];indices=[];weights=[];joints=[];uv=[];bodyParts=[]}
 const halo=new T.Mesh(new T.RingGeometry(.45,.492,56),new T.MeshBasicMaterial({color:p.team?0xff536a:0x62eaff,side:T.DoubleSide}));halo.rotation.x=-PI/2;halo.position.y=.018;root.add(halo)
 const marker=new T.Mesh(new T.ConeGeometry(.105,.15,4),new T.MeshBasicMaterial({color:p.team?0xff5467:0x5bddff}));marker.rotation.z=PI;marker.position.y=2.2;root.add(marker)
 const feet=sides.map(({side})=>({side,x:p.x,z:p.z,grounded:false,initialized:false}))
 const down=new T.Vector3(0,-1,0),forwardAxis=new T.Vector3(0,0,1)
 const inverseHip=new T.Quaternion(),inverseLeg=new T.Quaternion(),chain=new T.Quaternion(),basis=new T.Matrix4()
 // Two-link IK with a consistent forward knee pole, including lateral targets.
 function solveLeg(limb,target,toe){
  const {thigh,knee,ankle}=limb,h=bones[hip]
  const aim=new T.Vector3(target.x,target.y,target.z).sub(h.position).applyQuaternion(inverseHip).sub(bones[thigh].position)
  const len=clamp(aim.length(),.20,.869),d=aim.lengthSq()>1e-8?aim.normalize():down.clone()
  const pole=forwardAxis.clone().addScaledVector(d,-forwardAxis.dot(d)).normalize()
  if(pole.lengthSq()<.1)pole.set(0,0,1)
  const along=(.448**2+len**2-.424**2)/(2*len),rise=Math.sqrt(max(0,.448**2-along**2))
  const upper=d.clone().multiplyScalar(along).addScaledVector(pole,rise).normalize()
  const x=pole.clone().cross(d).normalize(),y=upper.clone().negate(),z=x.clone().cross(y).normalize()
  basis.makeBasis(x,y,z);bones[thigh].quaternion.setFromRotationMatrix(basis)
  const bend=Math.acos(clamp((len**2-.448**2-.424**2)/(2*.448*.424),-1,1))
  bones[knee].rotation.set(bend,0,0)
  // Planted soles stay level with the grass, while a swinging foot can roll.
  chain.copy(h.quaternion).multiply(bones[thigh].quaternion).multiply(bones[knee].quaternion)
  inverseLeg.copy(chain).invert()
  bones[ankle].quaternion.setFromEuler(new T.Euler(toe,0,0)).premultiply(inverseLeg)
 }
 let blocking=0,yaw=p.dir,phase=0,lean=0,speed=0,clock=i,raise=0,carry=0,def=0,previous=-1
 root.position.set(p.x,0,p.z)
 function animate(g,dt){
  let q=g.p[i],has=g.o===i,dx=q.x-root.position.x,dz=q.z-root.position.z
  let reset=previous<0||dx*dx+dz*dz>10||g.wait>0
  previous=g.tick
  const damp=h=>1-Math.exp(-h*dt),strideRate=damp(12),follow=reset?1:damp(39)
  root.position.x+=dx*follow;root.position.z+=dz*follow
  let v=Math.hypot(q.vx,q.vz),attack=g.team===q.team
  speed=mix(speed,v,strideRate);clock+=dt;clothClock.value=clock;clothSpeed.value=clamp(speed/7)
  const pace=clamp(speed/3.6),run=clamp((speed-2)/6),windup=hoops&&has?clamp(q.charge*3.8):0
  let heading=q.dir
  if(hoops&&!attack&&speed<4.8)heading=Math.atan2(g.ball.x-q.x,g.ball.z-q.z)
  if(!has&&speed<.7&&!g.ready)heading=Math.atan2(g.ball.x-q.x,g.ball.z-q.z)
  if(windup||q.kick>0&&g.flight)heading=Math.atan2((g.flight?.x??(q.team?-g.L:g.L))-q.x,(g.flight?.z??0)-q.z)
  let turn=angle(heading-yaw)
  yaw+=reset?turn:clamp(turn*damp(13),-dt*10,dt*10)
  root.rotation.y=yaw
  lean=mix(lean,clamp(turn,-1,1)*pace,damp(8))
  const gaitBlend=clamp((speed-1.6)/3.0),motionWeight=clamp((speed-.25)/1.0)
  const strideDistance=mix(MOTION.walk.distance,MOTION.run.distance,gaitBlend)
  phase+=dt*tau*clamp(speed/(s===0?strideDistance:1.65+speed*.256),0,s===0?3.1:2.61)
  const captured=capturedGait(phase,gaitBlend)
  let stride=sin(phase),bounce=cos(2*phase)
  let release=clamp(q.kick/.32),swing=sin(PI*release),jump=hoops&&q.shot?swing*.35:0
  carry=mix(carry,has?1:0,damp(18));def=mix(def,attack?0:1,damp(8))
  raise=mix(raise,windup||hoops&&q.shot&&release>0?1:0,damp(22))
  let set=football&&g.ready>0&&q.j>=3?1:0
  let contest=hoops&&!attack&&Math.hypot(q.x-g.ball.x,q.z-g.ball.z)<2.25&&((g.p[g.o]?.charge||0)>.12||g.flight?.points)?1:0
  blocking=mix(blocking,contest,damp(19));let reach=clamp((q.catchTime||0)/.32)
  let crouch=set*.24+def*(1-pace*.7)*.093+windup*.082
  let hipY=s===0?.912-crouch*.35+captured[6]*motionWeight-.012*run:.946-crouch+pace*(.014+.032*bounce-.029*run)+.008*sin(clock*3.7)
  const goals=[]
  if(s===0){
   const sc=sin(yaw),cc=cos(yaw),strideDuty=.55-.19*gaitBlend
   const local=(x,z)=>({x:(cc*(x-root.position.x)-sc*(z-root.position.z))/mesh.scale.x,z:(sc*(x-root.position.x)+cc*(z-root.position.z))/mesh.scale.z})
   const world=(x,z)=>({x:root.position.x+cc*x*mesh.scale.x+sc*z*mesh.scale.z,z:root.position.z-sc*x*mesh.scale.x+cc*z*mesh.scale.z})
   for(const f of feet){
    const cycle=((phase/tau+(f.side===1?0:.5))%1+1)%1,stance=cycle<strideDuty
    const neutral=world(f.side*.112,.015)
    const i=f.side===1?3:0,lead=.25+.08*gaitBlend,foot=world(f.side*.112,lead)
    if(reset||speed<.32||!f.initialized){f.x=neutral.x;f.z=neutral.z;f.grounded=false;f.initialized=true}
    let target,roll=0
    if(speed<.32){target={x:f.side*.112,y:.088,z:.015}}
    else if(stance){
     if(!f.grounded){f.x=foot.x;f.z=foot.z}
     f.grounded=true
     const a=local(f.x,f.z)
     // Release a stretched stance gradually instead of allowing hyperextension.
     const travel=Math.hypot(a.x-f.side*.096,a.z),limit=.39
     if(travel>limit){const scale=limit/travel,shift=world(f.side*.096+(a.x-f.side*.096)*scale,a.z*scale);f.x=shift.x;f.z=shift.z}
     const l=local(f.x,f.z);target={x:l.x,y:.088,z:l.z}
     hipY=min(hipY,.088+Math.sqrt(max(.63,.857**2-(l.z*l.z+(l.x-f.side*.096)**2))))
    }else{
     f.grounded=false
     const t=clamp((cycle-strideDuty)/(1-strideDuty)),u=t*t*(3-2*t)
     const back=local(f.x,f.z)
     target={x:mix(clamp(back.x,f.side*.112-.12,f.side*.112+.12),f.side*.112,u),z:mix(clamp(back.z,-.40,.25),lead,u),y:.088+sin(t*PI)*(.115+.13*run)}
     const seam=sin(t*PI),captureWeight=.75*motionWeight*clamp(seam*2)
     target.x=mix(target.x,captured[i]+f.side*.045,captureWeight)
     target.z=mix(target.z,clamp(captured[i+2],-.44,.37),captureWeight)
     target.y=mix(target.y,.088+clamp(captured[i+1],0,.42),captureWeight)
     roll=sin(t*PI)*(.18+.22*run)
    }
    // The release event remains immediate for responsive controls. Its first
    // animation frames place the right boot near the moving ball, then follow through.
    if(f.side===1&&q.kick>0){
     const t=1-clamp(q.kick/.32),hit=1-smoothKick(t)
     target.x=mix(target.x,.12,hit);target.z=mix(target.z,.31+.17*sin(PI*t),hit)
     target.y=mix(target.y,.114+.18*sin(PI*t),hit);roll=mix(roll,-.16-.4*sin(PI*t),hit)
     f.grounded=false
    }
    goals.push([target,roll])
   }
  }
  bones[hip].position.set(.026*stride*pace,hipY+jump,0)
  bones[hip].rotation.set(0,s===0?captured[8]*motionWeight:-stride*.14*pace,-lean*.21)
  bones[spine].rotation.set(.055+.42*set+(s===0?captured[7]*motionWeight:.25*run+.1*pace)+crouch*1.6+.005*sin(clock*3.8),(s===0?captured[9]*motionWeight:stride*.35*pace)+(football?.32*swing:0),-lean*.12+(q.bump||0))
  const lookBall=angle(Math.atan2(g.ball.x-q.x,g.ball.z-q.z)-yaw)
  const scan=s===0&&!has?clamp(lookBall,-.62,.62)*(.65-.32*run):0
  bones[head].rotation.set(-.05-.21*run-.38*set-.07*pace,-stride*.12*pace+clamp(turn,-.5,.5)+scan,lean*.16)
  inverseHip.copy(bones[hip].quaternion).invert()
  for(let limb of sides){
   const {side,upper,elbow,hand,thigh,knee,ankle}=limb
   const f=phase+(side===1?0:PI),a=sin(f),lift=max(0,cos(f)),drag=max(0,-sin(f))
   let z=.021+pace*(.24+.148*run)*a,footY=.088+pace*lift*(.14+.18*run+.13*drag)
   if(cos(f)<0){
    // Match ground speed through the planted part of the stride.
    const groundTravel=angle(f-PI)*(1.65+speed*.256)/tau
    z=mix(z,clamp(-groundTravel,-.435,.435),pace*clamp((-cos(f)-.1)*1.9))
   }
   let len=clamp(Math.hypot(hipY-footY,z),.19,.871)
   let bend=Math.acos(clamp((len*len-.448**2-.424**2)/(2*.448*.424),-1,1))
   let thighPitch=-Math.atan2(z,hipY-footY)-Math.atan2(.424*sin(bend),.448+.424*cos(bend))
   let kick=s===0&&side===1?swing:0
   thighPitch=mix(thighPitch,-1.23,kick);bend=mix(bend,.14,kick)
   bones[thigh].rotation.set(thighPitch,0,side*(.078+.14*def*(1-pace)-.052*pace))
   bones[knee].rotation.x=bend
   bones[ankle].rotation.x=-thighPitch-bend+lift*pace*(.36+.55*drag)+kick*.32
   if(s===0)solveLeg(limb,...goals[side===-1?0:1])
   let pump=a*pace,arm=.06+pump*(.55+.5*run),fore=-.26-pace*(1.08+.22*a)-def*.29
   let spread=.14+.07*pace+def*(1-pace*.6)*.76
   if(football&&side===1){arm=mix(arm,-.36,carry);fore=mix(fore,-1.97,carry)}
   if(football&&side===-1){arm=mix(arm,-1.93,swing);fore=mix(fore,-.48,swing)}
   if(hoops&&side===1){arm=mix(arm,-.31,carry);fore=mix(fore,-.37-.88*abs(sin(g.tick*8)),carry)}
   if(hoops){arm=mix(arm,-1.65-.94*swing,raise);fore=mix(fore,-1.27+.94*swing,raise);spread=mix(spread,.13,raise)}
   if(s===0){
    const a=side===1?13:10,m=motionWeight*.92
    arm=mix(arm,captured[a],m);fore=mix(fore,captured[a+1],m);spread=mix(spread,captured[a+2],m)
    spread+=.22*Math.abs(lean)+.32*kick;fore-=.12*run;arm+=.16*lean*side
   }
   if(keeper&&def)spread+=.28
   if(football&&set){arm=-.81;fore=-.16;spread=.21}
   if(hoops){arm=mix(arm,-2.65,blocking);fore=mix(fore,-.28,blocking);spread=mix(spread,.31,blocking)}
   if(reach>0&&s){arm=mix(arm,-1.37,reach);fore=mix(fore,-.43,reach)}
   bones[upper].rotation.set(arm,-side*.1,side*(spread+kick*.33))
   bones[elbow].rotation.set(fore,0,-side*.08)
   bones[hand].rotation.x=.12+raise*swing*.6
  }
  marker.visible=g.a.includes(i)&&s===0;halo.visible=g.a.includes(i)&&s!==0;marker.position.y=2.18+jump+.03*sin(clock*5)
 }
 return {animate,mesh,root,setDetail,disposeDetail}
}
