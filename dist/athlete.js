import * as T from './assets/three.module.min.js'
import HEAD from './assets/player-head.js'
import BODY from './assets/player-body.js'
import LOD from './assets/player-lod.js?v=20261231-skin-weights'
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
 ctx.font='900 '+(s===2?107:s===1?92:90)+'px Arial';ctx.fillText(n,384,132)
 ctx.font='bold 21px Arial';ctx.fillText(names[i%names.length],384,55)
 ctx.font='900 '+(s===0?31:s===2?96:75)+'px Arial';ctx.fillText(n,128,130)
 ctx.font='700 15px Arial';ctx.fillText('PRO ARENA',128,62)
 ctx.fillRect(153,58,11,3);ctx.fillRect(153,63,8,3);ctx.fillRect(153,68,5,3)
 const t=new T.CanvasTexture(c);t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t
}
// Cross-sections are specified in metres in the bind pose. Skin weights blend across joints.
export function athlete(scene,p,i,s,weave=null,distanceLOD=false){
 const keeper=s===0&&p.keeper,football=s===2,hoops=s===1
 const kit=keeper?(p.team?'#ff9c19':'#00a88e'):!s?(p.team?'#b22c42':'#2169b4'):p.team?'#b72a42':'#205eb0',trim=p.team?'#f6e8d7':'#e8f3fb'
 const pants=!s&&!keeper?(p.team?'#762033':'#eff3ef'):hoops?kit:p.team?'#172442':'#f3f6ff',skin=['#ab6540','#80462b','#d19468','#603421','#cd8860','#82462f','#bf734e','#d69b76','#693621','#a05b38'][i%10]
 const hair=i%4===2?'#492d1d':'#201817',boot=['#f0f3f2','#ee5d16','#e2ff40','#151a27','#56e5f7'][i%5]
 const root=new T.Group();scene.add(root)
 const bones=[],rest=[]
 let positions=[],color=[],indices=[],weights=[],joints=[],uv=[],surfaces=[],bodyParts=[],bodyStart=-1
 function bone(parent,x,y,z=0){
  let b=new T.Bone(),v=new T.Vector3(x,y,z);b.position.copy(v)
  if(parent!==null){b.position.sub(rest[parent]);bones[parent].add(b)}
  rest.push(v);return bones.push(b)-1
 }
 const hip=bone(null,0,.96),spine=bone(hip,0,1.07),head=bone(spine,0,1.57),sides=[]
 const shoulder=.198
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
    positions.push(x+rx*dx*r,y,z+rz*dz*r);surfaces.push(style==='helmet'?4:style==='hardware'?5:0)
    base.set(paint).multiplyScalar(shade);color.push(base.r,base.g,base.b)
    let b=typeof bind==='function'?bind(y):bind
    if(typeof b==='number')b=[b,0,0]
    joints.push(b[0],b[1],0,0);weights.push(1-b[2],b[2],0,0)
    if(style==='kit')uv.push(u,clamp((y-.97)/.6));else uv.push(.01,.01)
    if(j&&k&&!(style==='helmet'&&y<1.79&&dz>.43)){let q=offset+j*(segments+1)+k,h=q-segments-1;indices.push(h-1,h,q-1,h,q,q-1)}
   }
  }
 }
 function detail(b,col,x,y,z,rx,ry,rz,n=10,style=''){
  let rows=[];for(let j=0;j<=6;j++){let a=(j/6-.5)*PI;rows.push([y+sin(a)*ry,max(.0001,cos(a)*rx),max(.0001,cos(a)*rz),x,z])}
  loft(rows,col,b,n,style)
 }
 const neck=y=>blend(spine,head,(y-1.52)/.12)
 loft([[1.52,.078,.072,0,-.014],[1.55,.068,.065,0,-.021],[1.58,.060,.062,0,-.026],[1.609,.057,.061,0,-.025],[1.628,.046,.050,0,-.025]],skin,neck)
 const neckBase=[positions.slice(),color.slice(),indices.slice(),weights.slice(),joints.slice(),uv.slice(),surfaces.slice()]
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
   const grain=.83+.17*sin(x*1293+y*2047+z*736)
   const curl=.0018*sin(x*350+y*440)*cos(z*410-y*320)
   const fullness=([.004,.010,.002,.007,.001][style]+curl)*hairMask
   positions.push(x*sx*jawWidth+x*fullness*8,y+fullness*clamp((y-1.72)/.11),z*sz+z*fullness*6+cheekDepth)
   const c=baseSkin.clone()
   if(tone===1)c.lerp(new T.Color('#80443b'),.38)
   if(tone===2)c.set('#30251e')
   if(tone===3)c.set('#bdbbb2')
   if(tone===4)c.set(['#55412b','#46311d','#53604b','#392b1e','#685037'][i%5])
   if(tone===5)c.set('#181714')
   if(tone===0){
    // Independently varied cheek warmth, beard shadow and subtle skin pigmentation.
    const beard=i%4===1||i%4===3?face*clamp((1.680-y)*45)*clamp((y-1.615)*45):0
    c.lerp(new T.Color('#a55e45'),cheek*.12);c.multiplyScalar(1-.26*beard)
    const lips=face*clamp(1-abs(y-1.653)/.008)*clamp(1-abs(x)/.040)
    c.lerp(new T.Color('#8e594c'),lips*.16)
    c.multiplyScalar(.98+.026*sin(x*137+y*89+z*193))
   }
   if(hairMask>0)c.lerp(new T.Color(hair).multiplyScalar(grain),hairMask)
   color.push(c.r,c.g,c.b);surfaces.push(tone===0?hairMask*2:tone>=3?3:0)
   joints.push(head,0,0,0);weights.push(1,0,0,0);uv.push(.01,.01)
  }
  for(const index of data.f)indices.push(start+index)
 }
 // Independently modeled protective equipment over the same anatomical head.
 function helmet(){
  if(!football)return
  loft([[1.62,.104,.087,0,-.032],[1.66,.125,.112,0,-.035],[1.72,.137,.144,0,-.020],[1.79,.137,.155],[1.85,.110,.125],[1.898,.063,.073],[1.916,.001,.001]],(y,x,z)=>abs(x)<.09&&z<.15?trim:kit,head,32,'helmet')
  // Continuous protective rails replace the previous chain of intersecting
  // ellipsoids. All rails are bound to the head in the existing skinned mesh.
  function rail(points,radius){
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   const tube=new T.TubeGeometry(curve,Math.max(4,points.length*2),radius,6,false)
   const p=tube.attributes.position,base=positions.length/3,c=new T.Color('#29333e')
   for(let k=0;k<p.count;k++){
    positions.push(p.getX(k),p.getY(k),p.getZ(k));color.push(c.r,c.g,c.b)
    joints.push(head,0,0,0);weights.push(1,0,0,0);uv.push(.01,.01);surfaces.push(5)
   }
   for(const j of tube.index.array)indices.push(j+base)
   tube.dispose()
  }
  for(let y of [1.635,1.676,1.712]){
   const points=[]
   for(let k=-7;k<=7;k++){
    const a=k*.19;points.push([.135*sin(a),y+.012*abs(sin(a)),.103+.085*cos(a)])
   }
   rail(points,.007)
  }
  for(let d of [-1,1]){
   rail([[d*.123,1.72,.141],[d*.101,1.68,.167],[d*.092,1.635,.17]],.008)
   detail(head,'#212a34',d*.131,1.691,.012,.009,.027,.031,10,'hardware')
  }

 }
 appendHead(distanceLOD?LOD.match.h:HEAD,distanceLOD?.0001:1);helmet()
 for(let side of [-1,1]){
  let sx=side*shoulder,hx=side*.096
  const upper=bone(spine,sx,1.47),elbow=bone(upper,sx,1.15),hand=bone(elbow,sx,.888)
  const thigh=bone(hip,hx,.96),knee=bone(thigh,hx,.512),ankle=bone(knee,hx,.088)
  sides.push({side,upper,elbow,hand,thigh,knee,ankle})
 }
 function appendBody(data){
  const start=positions.length/3,base=new T.Color(),palette=[skin,kit,kit,trim,pants,kit,boot,'#22242a']
  bodyStart=start
  for(let k=0;k<data.c.length;k++){
   let x=data.p[k*3]*.0001,y=data.p[k*3+1]*.0001,z=data.p[k*3+2]*.0001,tone=data.c[k]
   // Tailor the same licensed topology to different sports. Leave joint
   // centres and skin weights intact, and share the transform between LODs.
   const side=x<0?-1:1,ax=abs(x)
   if(football){
    // Sculpt the protective shoulder yoke, upper chest and padded knees
    // into the uniform rather than attaching separate rigid toys.
    const yoke=clamp((y-1.26)/.11)*clamp((1.56-y)/.08)
    const shoulderPad=yoke*clamp((ax-.09)/.12)
    if(tone===1||tone===2||tone===3&&y>1.29){
     x+=side*(.034*shoulderPad+.009*yoke*clamp(ax/.1))
     z*=1+.18*yoke
     y+=.025*shoulderPad
    }
    if(y>.48&&y<.98&&ax>.035){
     const pad=clamp((y-.48)/.10)*clamp((.98-y)/.10)
     x=side*.096+(x-side*.096)*(1+.18*pad);z+=.025*pad*clamp((z+.01)/.10)
    }
   }else if(hoops){
    if(tone===2){x=side*.198+(x-side*.198)*.76;z*=.88}
    // Relaxed, longer basketball shorts with a slight hem flare.
    if(tone===4){const hem=clamp((.94-y)/.25);y-=.075*hem;x=side*.096+(x-side*.096)*(1+.12*hem);z*=1+.09*hem}
   }
   positions.push(x,y,z);surfaces.push(0)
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
 appendBody(distanceLOD?LOD.match.b:BODY)
 function buildGeometry(){
 const geometry=new T.BufferGeometry()
 for(let [k,v,n] of [['position',positions,3],['color',color,3],['skinWeight',weights,4],['skinIndex',joints,4],['uv',uv,2],['surfaceKind',surfaces,1]])geometry.setAttribute(k,k==='skinIndex'?new T.Uint16BufferAttribute(v,n):new T.Float32BufferAttribute(v,n))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 {const part=new Float32Array(positions.length/3);part.set(bodyParts,bodyStart);geometry.setAttribute('bodyPart',new T.BufferAttribute(part,1))}
 // Smooth duplicated seam normals so UV splits do not leave dark seams on the face or clothing.
 {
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
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,map:atlas,bumpMap:weave,bumpScale:weave?.0008:0})
 const clothClock={value:0},clothSpeed={value:0}
 material.customProgramCacheKey=()=> 'arena-sport-specific-v5-'+s
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{clothClock,clothSpeed,kitColor:{value:new T.Color(kit)},trimColor:{value:new T.Color(trim)},shortsColor:{value:new T.Color(pants)},skinColor:{value:new T.Color(skin)},bootColor:{value:new T.Color(boot)},keeperKit:{value:keeper?1:0},redKit:{value:p.team?1:0},sportKind:{value:s}})
  shader.vertexShader='attribute float bodyPart,surfaceKind; varying float vBody,vSurface; varying vec3 vBind; uniform float clothClock, clothSpeed;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vBody=bodyPart; vSurface=surfaceKind; vBind=position;
   // Restrained fabric motion: sleeve and jersey edges move with exertion.
   float jersey=step(.5,bodyPart)*(1.-step(1.5,bodyPart))*smoothstep(.985,1.06,position.y)*(1.-smoothstep(1.42,1.53,position.y));
   float folds=sin(position.y*35.+position.x*24.+clothClock*4.)+.45*sin(position.z*41.-clothClock*3.);
   transformed+=normal*folds*jersey*(.0011+.0013*clothSpeed);
   `)
  shader.fragmentShader='varying float vBody,vSurface; varying vec3 vBind; uniform vec3 kitColor, trimColor, shortsColor, skinColor, bootColor; uniform float keeperKit, redKit, sportKind;\n'+shader.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
   vec3 pigment=vColor.rgb;
   float y=vBind.y, ax=abs(vBind.x), z=vBind.z;
   float textile=0., skinRegion=(1.-step(.5,vBody))*(1.-smoothstep(.2,1.6,vSurface)), bootRegion=0.;
   float shell=smoothstep(3.5,4.,vSurface)*(1.-smoothstep(4.2,4.8,vSurface));
   float hardware=smoothstep(4.3,4.9,vSurface),hairRegion=smoothstep(.7,1.7,vSurface)*(1.-smoothstep(2.1,2.8,vSurface));
   if(vBody>.5){
    bool arm=vBody>1.5;
    skinRegion=0.;
    if(arm){
     pigment=skinColor;skinRegion=1.;
     if(sportKind!=1.&&y>1.29){pigment=kitColor;textile=1.;skinRegion=0.;
      if(sportKind==2.){float stripe=step(1.30,y)*step(y,1.323);pigment=mix(pigment,trimColor,stripe*.88);}
     }
     else if(sportKind!=1.&&y>1.277){pigment=kitColor*.55;textile=1.;skinRegion=0.;}
     else if((keeperKit>.5||sportKind==2.)&&y<.925&&y>.68){pigment=trimColor;textile=1.;skinRegion=0.;}
    }else if(y>1.555){pigment=skinColor;skinRegion=1.;}
    else if(y>1.535){pigment=kitColor*.62;textile=1.;}
    else if(y>.98){
     pigment=kitColor;textile=1.;
     // Distinct jersey panels and narrow, restrained contrast piping.
     float sidePanel=smoothstep(.12,.20,ax)*(1.-smoothstep(1.40,1.49,y));
     pigment=mix(pigment,kitColor*.60,sidePanel*.72);
     float piping=1.-smoothstep(.002,.007,abs(ax-.151));
     pigment=mix(pigment,trimColor,.44*piping*smoothstep(1.05,1.12,y)*(1.-smoothstep(1.42,1.49,y)));
     if(sportKind==2.){
      float yoke=smoothstep(1.39,1.45,y)*smoothstep(.10,.17,ax);
      pigment=mix(pigment,kitColor*.55,yoke*.72);
      float accent=(1.-smoothstep(.005,.012,abs(y-1.414)))*smoothstep(.11,.17,ax);
      pigment=mix(pigment,trimColor,accent*.72);
     }
     if(sportKind==1.){
      // Genuine sleeveless top: exposed shoulder/neck and contrast binding.
      float neckLine=1.505+.28*ax;
      float armHole=1.414-.21*max(0.,ax-.14);
      float neck=step(neckLine,y)*(1.-smoothstep(.065,.105,ax));
      float hole=step(armHole,y)*smoothstep(.166,.212,ax);
      float exposed=max(neck,hole);
      float binding=max((1.-smoothstep(.004,.012,abs(y-neckLine)))*(1.-smoothstep(.065,.105,ax)),
        (1.-smoothstep(.005,.013,abs(y-armHole)))*smoothstep(.166,.212,ax));
      pigment=mix(mix(pigment,trimColor,binding*.85),skinColor,exposed);
      skinRegion=exposed;textile=1.-exposed;
     }
     if(y<1.001)pigment*=.68;
    }else if(y>(sportKind==1.?.62:sportKind==2.?.48:.686)){
     pigment=shortsColor;textile=1.;
     float edge=1.-smoothstep(.006,.013,abs(ax-.175));
     pigment=mix(pigment,kitColor,.80*edge);
     if(sportKind==1.){
      float hem=1.-smoothstep(.006,.015,abs(y-.624));
      pigment=mix(pigment,trimColor,max(edge*.65,hem*.85));
     }
     if(sportKind==2.){
      float panel=smoothstep(.13,.17,ax);
      pigment=mix(pigment,kitColor,panel*.74);
     }
    }else if(y>(sportKind==1.?.20:sportKind==2.?.45:.515)){pigment=skinColor;skinRegion=1.;}
    else if(y>(sportKind==1.?.17:.485)&&sportKind!=2.){pigment=trimColor;textile=1.;}
    else if(y>.132){pigment=sportKind==1.?trimColor:kitColor;textile=1.;}
    else if(y>.029){pigment=bootColor;bootRegion=1.;
     if(y<.048)pigment=mix(pigment,vec3(.025,.028,.038),.35);
     float lace=1.-smoothstep(.0015,.004,abs(sin(z*420.))*.01);
     pigment=mix(pigment,trimColor,.55*lace*step(.07,y)*step(.04,z)*step(z,.14));}
    else {pigment=vec3(.017,.019,.024);bootRegion=1.;}
   }
   if(vBody<.5&&(shell+hardware)>.1)skinRegion=0.;
   // Bind-space grain stays with the deforming surface; derivative fades
   // subpixel detail instead of creating noisy glitter at broadcast distance.
   float detailFade=1.-smoothstep(.003,.017,length(fwidth(vBind)));
   float micro=sin(vBind.x*540.+y*296.+z*517.)*sin(y*610.-vBind.x*301.+z*297.);
   float grain=sin(vBind.x*161.+y*216.+z*137.)*sin(y*255.+z*117.);
   float fold=.94+.055*sin(vBind.x*43.+y*49.)+.032*sin(z*69.-y*36.);
   pigment*=mix(1.,fold*(.99+.055*micro*detailFade),textile);
   pigment*=mix(1.,.995+.031*grain+.014*micro*detailFade,skinRegion);
   pigment*=mix(1.,.92+.14*grain*detailFade,hairRegion);
   // Project front/back lettering onto the torso, independent of UV seams.
   float front=step(0.,z);
   vec2 numberUV=vec2(mix(.75,.25,front)+mix(-vBind.x,vBind.x,front)*1.15,clamp((y-.97)/.60,0.,1.));
   float printMask=(1.-texture2D(map,numberUV).r)*step(.5,vBody)*(1.-smoothstep(1.25,1.6,vBody));
   printMask*=smoothstep(.055,.085,abs(z))*(1.-smoothstep(.15,.20,ax))*step(.995,y)*step(y,1.53);
   diffuseColor.rgb=mix(pigment,trimColor,.92*printMask);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(.80,.66,skinRegion);
   roughnessFactor=mix(roughnessFactor,.93,hairRegion);
   roughnessFactor=mix(roughnessFactor,.91,textile);
   roughnessFactor=mix(roughnessFactor,.54,bootRegion);
   roughnessFactor=mix(roughnessFactor,.29,shell);
   roughnessFactor=mix(roughnessFactor,.47,hardware);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float relief=(textile*.0006*micro+skinRegion*.00013*grain)*detailFade;
   normal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.)*.65);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.045,.036,.030)*skinRegion;
  `);

 }

 const mesh=new T.SkinnedMesh(geometry,material);mesh.add(bones[0]);root.add(mesh);mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=true;mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.65);mesh.castShadow=true;mesh.receiveShadow=true
 if(!s)mesh.scale.set([1.02,.94,1.065,.985,1.036][i%5],[1.012,.955,1.047,.986,1.024][i%5],[1.02,.96,1.035,.98,1.012][i%5])
 else mesh.scale.set((football?1.10:.99)*[1,.95,1.045,1.08,.98][i%5],(hoops?1.075:1)*[.97,1.025,1.045,.955,1.015][i%5],football?1.09:1)
 function setDetail(high){
  if(!distanceLOD)return
  if(high&&!highGeometry){
   ;[positions,color,indices,weights,joints,uv,surfaces]=neckBase.map(a=>a.slice());bodyParts=[];bodyStart=-1
   appendHead(HEAD);helmet();appendBody(BODY);highGeometry=buildGeometry()
   positions=[];color=[];indices=[];weights=[];joints=[];uv=[];surfaces=[];bodyParts=[]
  }
  const wanted=high?highGeometry:lowGeometry
  if(wanted&&mesh.geometry!==wanted)mesh.geometry=wanted
 }
 function disposeDetail(){if(lowGeometry&&lowGeometry!==mesh.geometry)lowGeometry.dispose();if(highGeometry&&highGeometry!==mesh.geometry)highGeometry.dispose()}
 if(distanceLOD){positions=[];color=[];indices=[];weights=[];joints=[];uv=[];surfaces=[];bodyParts=[]}
 const halo=new T.Mesh(new T.RingGeometry(.45,.492,56),new T.MeshBasicMaterial({color:p.team?0xff536a:0x62eaff,side:T.DoubleSide}));halo.rotation.x=-PI/2;halo.position.y=.018;root.add(halo)
 const marker=new T.Mesh(new T.ConeGeometry(.073,.115,4),new T.MeshBasicMaterial({color:p.team?0xff5467:0x5bddff}));marker.rotation.z=PI;marker.position.y=2.04;root.add(marker)
 const feet=sides.map(({side})=>({side,x:p.x,z:p.z,grounded:false,initialized:false,lastX:p.x,lastZ:p.z,lastY:.088}))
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
 let blocking=0,yaw=p.dir,phase=0,lean=0,speed=0,clock=i,raise=0,carry=0,def=0,previous=-1,contact=0,contactSide=0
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
  // A shoulder-side shielding stance for close soccer challenges. This
  // remains a visual pose: authoritative player locations and ball rules
  // are unchanged, and the bias fades away as running speed increases.
  let near=0,bias=0
  if(s===0&&speed<4.5&&!g.ready&&!q.kick){
   let nearest=null,best=1.24
   for(let j=0;j<g.p.length;j++)if(g.p[j].team!==q.team){
    const other=g.p[j],d=Math.hypot(other.x-q.x,other.z-q.z)
    if(d<best&&(has||g.o===j||Math.hypot(g.ball.x-q.x,g.ball.z-q.z)<1.3)){nearest=other;best=d}
   }
   if(nearest){
    const relative=angle(Math.atan2(nearest.x-q.x,nearest.z-q.z)-heading)
    near=clamp((1.24-best)/.61)*(1-clamp((speed-1.1)/3.4))
    bias=Math.abs(relative)>.10?Math.sign(relative):p.team?1:-1
    heading-=bias*near*(has?.42:.25)
   }
  }
  contact=mix(contact,near,damp(12));contactSide=mix(contactSide,bias*near,damp(10))
  if(windup||q.kick>0&&g.flight)heading=Math.atan2((g.flight?.x??(q.team?-g.L:g.L))-q.x,(g.flight?.z??0)-q.z)
  let turn=angle(heading-yaw)
  yaw+=reset?turn:clamp(turn*damp(13),-dt*10,dt*10)
  root.rotation.y=yaw
  lean=mix(lean,clamp(turn,-1,1)*pace,damp(8))
  const gaitBlend=clamp((speed-1.6)/3.0),motionWeight=clamp((speed-.25)/1.0)
  const strideDistance=mix(MOTION.walk.distance,MOTION.run.distance,gaitBlend)
  phase+=dt*tau*clamp(speed/(s===0?strideDistance:1.65+speed*.256),0,s===0?3.1:2.61)
  const captured=capturedGait(phase,gaitBlend)
  // Use the previously approved captured gait in all forward locomotion,
  // but blend out for shuffling/backpedalling and sport-specific actions.
  const alignment=v>.2?(sin(yaw)*q.vx+cos(yaw)*q.vz)/v:0
  const forwardMotion=s===0?motionWeight:motionWeight*clamp((alignment-.40)/.50)*.72
  let stride=sin(phase),bounce=cos(2*phase)
  let release=clamp(q.kick/.32),swing=sin(PI*release),jump=hoops&&q.shot?swing*.35:0
  carry=mix(carry,has?1:0,damp(18));def=mix(def,attack?0:1,damp(8))
  raise=mix(raise,windup||hoops&&q.shot&&release>0?1:0,damp(22))
  let set=football&&g.ready>0&&q.j>=3?1:0
  const idle=(1-pace)*(1-set),readyAthlete=hoops||football?idle*(.48+.52*def):idle*.30
  let contest=hoops&&!attack&&Math.hypot(q.x-g.ball.x,q.z-g.ball.z)<2.25&&((g.p[g.o]?.charge||0)>.12||g.flight?.points)?1:0
  blocking=mix(blocking,contest,damp(19));let reach=clamp((q.catchTime||0)/.32)
  let crouch=set*.24+def*(1-pace*.7)*.093+windup*.082+readyAthlete*.040+contact*.055
  let hipY=s===0?.912-crouch*.35+captured[6]*motionWeight-.012*run:.946-crouch+pace*(.014+.032*bounce-.029*run)+.008*sin(clock*3.7)
  const goals=[]
  {
   const sc=sin(yaw),cc=cos(yaw),strideDuty=s===0?.55-.19*gaitBlend:.62-.20*gaitBlend
   // Basketball defenders can face the ball while shuffling sideways; lead the
   // planted foot along actual travel rather than whichever way the torso faces.
   const moveX=v>.32?(cc*q.vx-sc*q.vz)/v:0,moveZ=v>.32?(sc*q.vx+cc*q.vz)/v:1
   const baseWidth=s===0?.112+.027*contact:.125+.066*def*(1-pace)+.045*set
   const local=(x,z)=>({x:(cc*(x-root.position.x)-sc*(z-root.position.z))/mesh.scale.x,z:(sc*(x-root.position.x)+cc*(z-root.position.z))/mesh.scale.z})
   const world=(x,z)=>({x:root.position.x+cc*x*mesh.scale.x+sc*z*mesh.scale.z,z:root.position.z-sc*x*mesh.scale.x+cc*z*mesh.scale.z})
   for(const f of feet){
    const cycle=((phase/tau+(f.side===1?0:.5))%1+1)%1,stance=cycle<strideDuty
    const baseX=f.side*baseWidth,baseZ=.015+set*f.side*.095+idle*f.side*(s===0?.035+.06*contact:.075)
    const neutral=world(baseX,baseZ)
    const i=f.side===1?3:0,lead=.25+.08*gaitBlend
    const leadX=s===0?baseX:baseX+moveX*lead*.72,leadZ=s===0?lead:baseZ+moveZ*lead
    const foot=world(leadX,leadZ)
    if(reset||!f.initialized||jump>.015){f.x=neutral.x;f.z=neutral.z;f.lastX=neutral.x;f.lastZ=neutral.z;f.lastY=.088;f.grounded=false;f.initialized=true}
    let target,roll=0
    if(jump>.015){target={x:baseX,y:.088+jump+.03*sin(PI*release),z:baseZ+.035}}
    else if(speed<.32||set){
     // Ease to a stable stance instead of teleporting the feet when input
     // is released. Lift the recovering foot just enough to clear the floor.
     const a=local(f.lastX,f.lastZ),distance=Math.hypot(a.x-baseX,a.z-baseZ)
     const blend=reset?1:damp(set?14:8)
     const x=mix(a.x,baseX,blend),z=mix(a.z,baseZ,blend),next=world(x,z)
     f.x=next.x;f.z=next.z;f.grounded=false
     target={x,y:mix(f.lastY,.088+Math.min(.045,distance*.12)*(set?0:1),blend),z}
    }
    else if(stance){
     if(!f.grounded){f.x=foot.x;f.z=foot.z}
     f.grounded=true
     const a=local(f.x,f.z)
     // Release a stretched stance gradually instead of allowing hyperextension.
     const travel=Math.hypot(a.x-f.side*.096,a.z),limit=s===0?.39:.43
     if(travel>limit){const scale=limit/travel,shift=world(f.side*.096+(a.x-f.side*.096)*scale,a.z*scale);f.x=shift.x;f.z=shift.z}
     const l=local(f.x,f.z);target={x:l.x,y:.088,z:l.z}
     hipY=min(hipY,.088+Math.sqrt(max(.63,.857**2-(l.z*l.z+(l.x-f.side*.096)**2))))
    }else{
     f.grounded=false
     const t=clamp((cycle-strideDuty)/(1-strideDuty)),u=t*t*(3-2*t)
     const back=local(f.x,f.z)
     target={x:mix(clamp(back.x,baseX-(s===0?.12:.27),baseX+(s===0?.12:.27)),leadX,u),z:mix(clamp(back.z,-.43,.35),leadZ,u),y:.088+sin(t*PI)*(.115+.13*run)}
     if(forwardMotion>.001){
      const seam=sin(t*PI),captureWeight=.75*forwardMotion*clamp(seam*2)
      target.x=mix(target.x,captured[i]+f.side*.045,captureWeight)
      target.z=mix(target.z,clamp(captured[i+2],-.44,.37),captureWeight)
      target.y=mix(target.y,.088+clamp(captured[i+1],0,.42),captureWeight)
     }
     roll=sin(t*PI)*(.18+.22*run)
    }
    // The release event remains immediate for responsive controls. Its first
    // animation frames place the right boot near the moving ball, then follow through.
    if(s===0&&f.side===1&&q.kick>0){
     const t=1-clamp(q.kick/.32),hit=1-smoothKick(t)
     target.x=mix(target.x,.12,hit);target.z=mix(target.z,.31+.17*sin(PI*t),hit)
     target.y=mix(target.y,.114+.18*sin(PI*t),hit);roll=mix(roll,-.16-.4*sin(PI*t),hit)
     f.grounded=false
    }
    const rendered=world(target.x,target.z);f.lastX=rendered.x;f.lastZ=rendered.z;f.lastY=target.y
    goals.push([target,roll])
   }
  }
  bones[hip].position.set(.026*stride*pace+idle*.016*sin(clock*1.6),hipY+jump,-readyAthlete*.022)
  bones[hip].rotation.set(0,s===0?captured[8]*motionWeight:mix(-stride*.14*pace,captured[8],forwardMotion),-lean*.21)
  bones[spine].rotation.set(.055+.42*set+(s===0?captured[7]*motionWeight:mix(.25*run+.1*pace,captured[7],forwardMotion))+crouch*1.6+.012*idle*sin(clock*2.8),(s===0?captured[9]*motionWeight:mix(stride*.35*pace,captured[9],forwardMotion))+(football?.32*swing:0),-lean*.12+(q.bump||0)-contactSide*.065)
  const lookBall=angle(Math.atan2(g.ball.x-q.x,g.ball.z-q.z)-yaw)
  const scan=!has?clamp(lookBall,-.62,.62)*(.65-.32*run):0
  bones[head].rotation.set(-.05-.21*run-.38*set-.07*pace,-stride*.12*pace+clamp(turn,-.5,.5)+scan,lean*.16)
  inverseHip.copy(bones[hip].quaternion).invert()
  for(let limb of sides){
   const {side,upper,elbow,hand,thigh,knee,ankle}=limb
   const f=phase+(side===1?0:PI),a=sin(f),kick=s===0&&side===1?swing:0
   solveLeg(limb,...goals[side===-1?0:1])
   let pump=a*pace,arm=.06+pump*(.55+.5*run),fore=-.26-pace*(1.08+.22*a)-def*.29
   let spread=.14+.07*pace+def*(1-pace*.6)*.66+readyAthlete*.10
   arm-=readyAthlete*(.20+.045*sin(clock*1.8+side));fore-=readyAthlete*.33
   if(s!==0&&forwardMotion>.001){
    const channel=side===1?13:10,m=forwardMotion*.90
    arm=mix(arm,captured[channel],m);fore=mix(fore,captured[channel+1],m);spread=mix(spread,captured[channel+2],m)
   }
   if(football&&side===1){arm=mix(arm,-.36,carry);fore=mix(fore,-1.97,carry)}
   if(football&&side===-1){arm=mix(arm,-1.93,swing);fore=mix(fore,-.48,swing)}
   if(hoops&&side===1){const beat=abs(sin(g.tick*8));arm=mix(arm,-.21-.29*beat,carry);fore=mix(fore,-.36-.87*beat,carry)}
   if(hoops){arm=mix(arm,-1.65-.94*swing,raise);fore=mix(fore,-1.27+.94*swing,raise);spread=mix(spread,.13,raise)}
   if(s===0){
    const a=side===1?13:10,m=motionWeight*.92
    arm=mix(arm,captured[a],m);fore=mix(fore,captured[a+1],m);spread=mix(spread,captured[a+2],m)
    spread+=.22*Math.abs(lean)+.32*kick;fore-=.12*run;arm+=.16*lean*side
    spread=mix(spread,.18+.12*contact,contact);fore=mix(fore,-.68,contact);arm-=.12*contact
   }
   if(keeper&&def)spread+=.28
   if(football&&set){arm=-.81;fore=-.16;spread=.21}
   if(hoops){arm=mix(arm,-2.65,blocking);fore=mix(fore,-.28,blocking);spread=mix(spread,.31,blocking)}
   if(reach>0&&s){arm=mix(arm,-1.37,reach);fore=mix(fore,-.43,reach)}
   bones[upper].rotation.set(arm,-side*.1,side*(spread+kick*.33))
   bones[elbow].rotation.set(fore,0,-side*.08)
   bones[hand].rotation.x=.12+raise*swing*.6
  }
  marker.visible=g.a.includes(i)&&s===0;halo.visible=g.a.includes(i)&&s!==0;marker.position.y=2.04+jump+.03*sin(clock*5)
 }
 // Ball presentation follows the actual animated palms, not estimated offsets
 // from player origin. This is independent of authoritative match/online physics.
 const rightPalm=new T.Vector3(),leftPalm=new T.Vector3()
 function ballAnchor(g,out){
  const q=g.p[i],sc=sin(yaw),cc=cos(yaw)
  bones[sides[1].hand].localToWorld(rightPalm.set(0,-.072,.018))
  out.copy(rightPalm)
  if(hoops){
   if(q.charge>0){
    bones[sides[0].hand].localToWorld(leftPalm.set(0,-.072,.018))
    out.add(leftPalm).multiplyScalar(.5);out.x+=sc*.08;out.z+=cc*.08;out.y+=.045
   }else{
    // A continuous court-to-palm bounce using the same cadence as the
    // existing recorded bounce trigger. At the apex, the ball touches the palm.
    const beat=abs(sin(g.tick*8)),floor=.145,top=max(floor+.20,rightPalm.y-.13)
    out.x+=sc*.065;out.z+=cc*.065;out.y=floor+(top-floor)*beat*(2-beat)
   }
  }else if(football){
   // The oval nests slightly inward from the carrying hand and against the chest.
   out.x+=sc*.045-cc*.09;out.z+=cc*.045+sc*.09;out.y+=.065
  }
  return out
 }
 return {animate,mesh,root,setDetail,disposeDetail,ballAnchor}
}
