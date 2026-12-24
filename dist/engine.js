export const sports=['Soccer','Basketball','Gridiron'],counts=[11,5,5],lengths=[52.5,14,30],widths=[34,7.5,14]
export const matchSize=(s,n=counts[s])=>s===0&&n===5?{n:5,L:24,W:13}:{n:counts[s],L:lengths[s],W:widths[s]}
export const keeperSlot=g=>g.n-1
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),sign=t=>t?-1:1
export function match(s=0,time=180,level=1,soccerPlayers=11){
 let g={s,time,level,...matchSize(s,soccerPlayers),score:[0,0],tick:0,msg:'',wait:0,down:1,events:0,shot:24}
 reset(g,0);return g
}
function reset(g,t,spot,down=1){
 let {s,L,W,n}=g,d=sign(t),x=spot??(s===2?-18*d:s===1?-10*d:0)
 g.ready=s===2?2.2:0;g.down=down;g.spot=x;g.target=down===1?d*Math.min(L,d*x+6):g.target;g.shot=24;g.p=[];g.a=[0,n];g.hold=s===2?1.02:.7;g.team=t;g.flight=null;g.loose=false;g.was=[{},{}]
 for(let team=0;team<2;team++){
 let dir=sign(team),own=t===team
 for(let j=0;j<n;j++){
 let pos=s===2?(own?[[0,0],[2.8,-8],[2.8,8],[3,-1.35],[3,1.35]]:[[6,0],[6,-8],[6,8],[4.6,-1.4],[4.6,1.4]]):s===1?[[own?-10:-2,0],[-5,5.7],[-5,-5.7],[-2,2.5],[-2,-2.5]]:n===11?[[own?0:-10.5,0],[-8,-22],[-8,22],[-17,0],[-22,-13],[-22,13],[-34,-24],[-38,-8],[-38,8],[-34,24],[-50.4,0]]:[[own?0:-6,0],[-8,-8],[-8,8],[-15,0],[-22.8,0]]
 let [u,z]=pos[j]
 g.p.push({x:s===2?clamp(x+d*u,-29.6,29.6):dir*u,z,team,j,keeper:s===0&&j===n-1,vx:0,vz:0,dir:dir===1?Math.PI/2:-Math.PI/2,stride:0,cool:0,dash:0,kick:0,charge:0,energy:1})
 }}
 g.o=g.a[t];g.ball={x,z:0,y:s===2?1.25:s===0?.112:.2};g.age=0
}
function announce(g,msg){g.msg=msg;g.wait=1.25;g.events++}
function score(g,t,n){g.score[t]+=n;reset(g,1-t);announce(g,['Goal!',n+' points!','Touchdown!'][g.s])}
function tackle(g,p){
 if(g.s===2){
 let d=sign(p.team),first=d*(p.x-g.target)>=0,turn=!first&&g.down===4
 reset(g,turn?1-p.team:p.team,clamp(p.x,-29,29),first||turn?1:g.down+1)
 announce(g,turn?'Turnover on downs':first?'First down!':['','1st','2nd','3rd','4th'][g.down]+' down')
 }}
function own(g,i){g.flight=null;g.loose=false;g.o=i;let p=g.p[i];if(g.team!==p.team)g.shot=24;g.team=p.team;g.a[p.team]=i;g.hold=.58;g.age=0;p.charge=0;g.events++}
function release(g,p,pass,aim=0,accuracy=.85){
 let {s,L,W}=g,d=sign(p.team),x=d*(L-(s===1?1.55:0)),z=0,distance=Math.hypot(x-p.x,p.z)
 let duration,points=0,target=-1,hit=true
 if(pass){
 let options=g.p.filter(q=>q!==p&&q.team===p.team&&!(s===0&&q.j===4))
 const rank=q=>(q.x-p.x)*d*.65+aim*(q.z-p.z)-dist(p,q)*.22
 let q=options.sort((a,b)=>rank(b)-rank(a))[0];target=g.p.indexOf(q)
 duration=.14+dist(q,p)/34;x=clamp(q.x+q.vx*duration*.45,-L+.25,L-.25);z=clamp(q.z+q.vz*duration*.45,-W+.2,W-.2)
 }else if(s===0){
 duration=Math.max(.17,distance/27);z=(aim?Math.sign(aim)*2.5:-Math.sign(p.z||Math.random()-.5)*2.1)+(Math.random()-.5)*distance*.14;points=1;hit=Math.abs(z)<3.45
 }else{
 duration=.62+distance/29;points=distance>6.75?3:2
 let pressure=g.p.some(q=>q.team!==p.team&&dist(q,p)<1.55)
 hit=Math.random()<clamp(1.08-distance*.045-(1-accuracy)*.73-(pressure?.2:0),.04,.98)
 if(!hit)z=Math.random()<.5?-.55:.55
 }
 let heading=Math.atan2(x-p.x,z-p.z),reach=s===0?.43:.33
 g.flight={t:0,duration,x,z,fromX:p.x+reach*Math.sin(heading),fromZ:p.z+reach*Math.cos(heading),target,hit,points,team:p.team};g.o=-1;p.shot=!pass;p.kick=.32;p.charge=0;g.events++
}
function airborne(g,dt){
 let f=g.flight,b=g.ball,s=g.s,u=Math.min(1,(f.t+=dt)/f.duration)
 b.x=f.fromX+(f.x-f.fromX)*u;b.z=f.fromZ+(f.z-f.fromZ)*u
 let startHeight=s===0?.112:s===1&&f.points?2.09:s===2?1.62:1.32
 let endHeight=s===1&&f.points?3.05:s===0?.112:1.19
 b.y=startHeight+(endHeight-startHeight)*u+4*u*(1-u)*(f.points?(s===1?1.25+f.duration*.62:1.08):s===2?1.68:s===0?.035:.25)
 if(u>.1&&b.y<2.15&&(s!==1||!f.points)){
 let i=g.p.findIndex(p=>p.team!==f.team&&dist(p,b)<(p.j===4&&s===0?1.23:.67))
 if(i>=0){if(s===2){reset(g,1-f.team,b.x);announce(g,'Interception!')}else own(g,i);return}
 }
 if(u<1)return
 if(f.points&&f.hit){score(g,f.team,f.points);return}
 if(f.target!==-1){own(g,f.target);g.p[f.target].catchTime=.32;return}
 if(s===0){reset(g,1-f.team);announce(g,'Wide');return}
 let nearest=g.p.reduce((a,p)=>dist(p,b)<dist(a,b)?p:a);own(g,g.p.indexOf(nearest))
}
export function step(g,inputs,dt){
 if(g.s===0)return soccerStep(g,inputs,dt)
 if(g.time<=0)return
 g.tick+=dt
 if(g.wait>0){g.wait-=dt;return}
 if(g.ready>0){
 let u=inputs[g.team];g.ready-=dt*(u?1:2.5)
 if(!u||!(u.action||u.pass||u.x||u.z))return
 g.ready=0
 }
 g.time=Math.max(0,g.time-dt);g.hold-=dt;g.age+=dt
 let {s,L,W,p:players,team,ball:b}=g,owner=players[g.o],d=sign(team)
 if(s===1&&!g.flight&&(g.shot-=dt)<=0){reset(g,1-team);announce(g,'Shot clock');return}
 for(let t=0;t<2;t++){
 if(!inputs[t]||t===team)continue
 if(inputs[t].pass&&!g.was[t].pass){
 let list=players.filter((p,i)=>p.team===t&&i!==g.a[t]&&(s!==0||p.j!==4)).sort((a,c)=>dist(a,b)-dist(c,b));g.a[t]=players.indexOf(list[0])
 }}
 const chase=players.filter(p=>p.team!==team&&(s!==0||p.j!==4)).sort((a,c)=>dist(a,b)-dist(c,b))
 for(let i=0;i<players.length;i++){
 let p=players[i],t=p.team,dir=sign(t),has=i===g.o,att=team===t,cpu=!inputs[t],input=g.a[t]===i&&inputs[t],ux=0,uz=0,speed=[6.6,5.1,8.7][s],defending=!att&&owner
 p.catchTime=Math.max(0,(p.catchTime||0)-dt);p.bump=(p.bump||0)*Math.exp(-8*dt);p.cool-=dt;p.dash-=dt;p.kick-=dt
 if(input){
 ux=input.x||0;uz=input.z||0
 if(input.run&&p.energy>.02){speed*=1.4;p.energy-=dt*.22}else p.energy=Math.min(1,p.energy+dt*.12)
 let action=input.action&&!g.was[t].action
 if(has){
 if(input.pass&&!g.was[t].pass)release(g,p,true,uz)
 else if(s===1){
 if(input.action)p.charge+=dt
 if((!input.action&&p.charge>0)||p.charge>1.1)release(g,p,false,0,clamp(1-Math.abs(p.charge-.6)*1.65,0,1))
 }else if(action&&s===0)release(g,p,false,uz)
 else if(action&&s===2&&p.cool<=0){p.dash=.34;p.cool=2.1}
 }else if(action&&p.cool<=0){p.dash=.24;p.cool=.84;if(!ux&&!uz){ux=b.x-p.x;uz=b.z-p.z}}
 }else{
 speed*=cpu?[.69,.83,.99][g.level]:.86
 let x,z,side=p.j%2?-1:1
 if(has){
 x=dir*L;z=Math.sin(g.tick*1.7)*W*.32
 if(s===1)z*=.45
 if(s===2){z=Math.sin(g.tick*1.3)*7;if(chase[0]&&dist(p,chase[0])<4&&g.age>1.2&&Math.random()<dt*2)release(g,p,true,-Math.sign(p.z))}
 else if((L-dir*p.x<(s?6:10)||p.j===4)&&g.age>.42){release(g,p,p.j===4,0,.68+g.level*.12)}
 else if(g.age>1.3&&chase[0]&&dist(p,chase[0])<2.8&&Math.random()<dt*1.3)release(g,p,true,side)
 }else if(s===0&&p.j===4){x=-dir*(L-1.15);z=clamp(b.z*.39,-2.65,2.65)}
 else if(att){
 let lead=s===2?(p.j<3?12:4):p.j===3?-9:5
 if(s===1){
 let carrier=players[g.o>=0?g.o:g.flight?.target>=0?g.flight.target:g.a[t]].j,lane=p.j===0?carrier:p.j
 let slot=[[0,0],[10,-6.1],[10,6.1],[10.3,-2.6],[7,3.6]][lane]
 x=dir*clamp(dir*b.x+7+(slot[0]-6),-L+2,slot[0]);z=slot[1]+.35*Math.sin(g.tick+p.j)
 }else if(s===2){
 x=clamp(g.spot+dir*(p.j<3?4+g.age*7:3+g.age*4),-L+.2,L-.2)
 z=side*(p.j<3?Math.max(3,8-Math.max(0,g.age-1.2)*3):Math.min(11,1.5+g.age*2.3))
 }else{
 x=clamp(b.x+dir*lead,-L+1,L-1);z=side*W*(p.j<3?.67:.32)+Math.sin(g.tick+p.j)
 }
 if(g.flight?.target===i){x=g.flight.x;z=g.flight.z}
 }else if(p===chase[0]||(s===2&&p===chase[1])){
 x=b.x+d*(s===2?1.25:s===1?1.13:.15);z=b.z
 }else{
 let opponent=p.j
 if(s===1){
  const handler=owner?.j??players[g.a[team]].j
  if(p.j===handler)opponent=chase[0].j
 }
 let mark=players[team*counts[s]+(s===1?opponent:(p.j+1)%counts[s])]
 x=clamp(mark.x+d*(s===2?4:2.2),-L+.7,L-.7);z=mark.z*.78
 if(s===1){x=d*Math.max(d*x,4.4);z=mark.z*.89}
 }
 ux=x-p.x;uz=z-p.z
 if(Math.hypot(ux,uz)<.13)ux=uz=0
 }
 if(s===1&&!input&&!has)for(const mate of players){
  if(mate===p||mate.team!==t)continue
  let r=dist(mate,p)
  if(r<2.6&&r>.01){let force=(2.6-r)*1.9/r;ux+=(p.x-mate.x)*force;uz+=(p.z-mate.z)*force}
 }
 if(p.dash>0)speed*=1.65
 let norm=Math.max(1,Math.hypot(ux,uz)),blend=1-Math.exp(-dt*(ux||uz?9:12))
 p.vx+=(ux/norm*speed-p.vx)*blend;p.vz+=(uz/norm*speed-p.vz)*blend
 p.x=clamp(p.x+p.vx*dt,-L,L);p.z=clamp(p.z+p.vz*dt,-W+.25,W-.25)
 let v=Math.hypot(p.vx,p.vz);if(v>.35){let turn=Math.atan2(p.vx,p.vz)-p.dir;p.dir+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*21));p.stride+=v*dt*2.05}
 if(defending&&g.o>=0&&g.hold<=0&&dist(p,owner)<(p.dash>0?1.95:s===2?1.03:.93)){
 if(s===2&&owner.dash<=0){tackle(g,owner);return}
 if(s!==2&&(p.dash>0||(!input&&Math.random()<dt*(s===1?1.35:3)))){own(g,i);break}
 }}
 // Resolve shoulders and preserve movement through glancing contact.
 for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){
  let a=players[i],q=players[j],dx=q.x-a.x,dz=q.z-a.z,dd=Math.hypot(dx,dz),gap=s===2?.76:.62
  if(dd>=gap)continue
  if(dd<.001){dx=.001;dd=.001}
  let push=(gap-dd)*.5/dd
  for(let [pl,m] of [[a,-1],[q,1]]){
   pl.x=clamp(pl.x+dx*push*m,-L,L);pl.z=clamp(pl.z+dz*push*m,-W+.25,W-.25)
   if(a.team!==q.team&&dd<gap-.035)pl.bump=m*Math.sign(dx*Math.cos(pl.dir)-dz*Math.sin(pl.dir))*.27
  }
 }
 g.was=inputs.map(a=>({...a}))
 if(g.flight){airborne(g,dt);return}
 let p=players[g.o];if(!p)return
 if(s===2&&sign(p.team)*p.x>=L-.05){score(g,p.team,6);return}
 let forward=s===0?.37+.15*Math.abs(Math.sin(p.stride)):.36
 b.x=p.x+Math.sin(p.dir)*forward;b.z=p.z+Math.cos(p.dir)*forward;b.y=s===0?.112:s===1?.22+Math.abs(Math.sin(g.tick*8))*1.02:1.19
}

// Original association-football tactics. Distances are metres. Both formats share
// the same controls and ball rules; the short format keeps the quick-play option.
const soccerGoal=g=>g.n===11?3.66:3.45
function soccerAnchor(g,p,att){
 const {L,W,n,ball:b}=g,d=sign(p.team),u=d*b.x,wing=b.z
 if(p.j===n-1){
  const shot=g.flight?.points&&g.flight.team!==p.team
  const advance=clamp((L+u<16?2.8:0)+1.35,1.35,4.15)
  return {x:-d*(L-advance),z:clamp(shot?g.flight.z*.92:wing*.19,-soccerGoal(g)+.35,soccerGoal(g)-.35)}
 }
 if(n===5){
  let lead=p.j===0?6:p.j===3?-12:4
  return {x:d*clamp(u+(att?lead:lead-5),-L+3,L-2),z:p.j===0||p.j===3?wing*.38:(p.j===1?-1:1)*W*.66+wing*.18}
 }
 // Four defenders, three midfielders, three forwards. Each line follows
 // the ball at a different offset, rather than sending everyone to chase it.
 const offset=[9,5,5,-3,-11,-11,-24,-30,-30,-24][p.j]
 const lane=[0,-.72,.72,0,-.39,.39,-.77,-.25,.25,.77][p.j]
 const defending=att?0:p.j<3?9:6
 let x=clamp(u+offset-defending,-L+5,L-(p.j===0?3:5))
 if(p.j>=6)x=Math.min(x,att?L*.30:L*.16)
 if(p.j===7||p.j===8)x=Math.min(x,att?L*.16:0)
 if(p.j<3&&!att)x=Math.max(x,-L*.38)
 const narrow=att?(u>L*.67?.76:1):.78
 let z=lane*W*narrow+wing*(p.j>=6?.17:.23)
 z=clamp(z,-W+2,W-2)
 return {x:d*x,z}
}
function soccerRelease(g,p,pass,ax=0,az=0){
 const {L,W,n}=g,d=sign(p.team),mouth=soccerGoal(g)
 let x=d*L,z=0,target=-1,hit=true,points=pass?0:1,duration,height=.112
 const enemies=g.p.filter(q=>q.team!==p.team)
 const pressure=enemies.reduce((m,q)=>Math.min(m,dist(p,q)),Infinity)
 if(pass){
  let options=g.p.filter(q=>q!==p&&q.team===p.team)
  const mag=Math.hypot(ax,az),dx=mag>.14?ax/mag:Math.sin(p.dir),dz=mag>.14?az/mag:Math.cos(p.dir)
  const rank=q=>{
   const vx=q.x-p.x,vz=q.z-p.z,r=Math.max(.1,Math.hypot(vx,vz))
   const alignment=(vx*dx+vz*dz)/r
   let nearest=Infinity,lane=Infinity
   for(let e of enemies){
    nearest=Math.min(nearest,dist(e,q))
    const t=clamp(((e.x-p.x)*vx+(e.z-p.z)*vz)/(r*r),.08,.92)
    lane=Math.min(lane,Math.hypot(e.x-p.x-t*vx,e.z-p.z-t*vz))
   }
   return alignment*8+vx*d*.10-Math.abs(r-(n===11?11:7))*.16-r*.045+Math.min(nearest,6)*.24+Math.min(lane,3)*.72-(q.j===n-1&&alignment<.92?3:0)
  }
  let q=options.reduce((best,a)=>rank(a)>rank(best)?a:best)
  target=g.p.indexOf(q);duration=.10+dist(q,p)/20
  x=clamp(q.x+q.vx*duration*.55,-L+.25,L-.25);z=clamp(q.z+q.vz*duration*.55,-W+.25,W-.25)
 }else{
  const distance=Math.hypot(x-p.x,p.z)
  duration=Math.max(.16,distance/29)
  const aim=Math.abs(az)>.2?Math.sign(az)*mouth*.76:-Math.sign(p.z||Math.random()-.5)*mouth*.55
  z=aim+(Math.random()-.5)*(1.0+distance*.092+(pressure<1.8?1.7:0))
  const accuracy=clamp(1.17-distance*.019-Math.abs(p.z)*.009-(pressure<1.4?.17:0),.06,.99)
  hit=Math.abs(z)<mouth-.113&&Math.random()<accuracy
  if(!hit&&Math.abs(z)<mouth)z=Math.sign(z||1)*(mouth+.4+Math.random()*2.5)
  height=.25+Math.random()*1.72
 }
 const heading=Math.atan2(x-p.x,z-p.z)
 g.flight={t:0,duration,x,z,fromX:p.x+.43*Math.sin(heading),fromZ:p.z+.43*Math.cos(heading),target,hit,points,team:p.team,height}
 g.o=-1;g.loose=false;p.shot=!pass;p.kick=.32;p.charge=0;g.events++
}
function soccerRestart(g,t,msg,x,z,keeper=false){
 let team=g.p.filter(p=>p.team===t&&(keeper?p.j===g.n-1:p.j!==g.n-1))
 const spot={x,z},p=team.reduce((a,b)=>dist(a,spot)<dist(b,spot)?a:b)
 p.x=clamp(x,-g.L+.18,g.L-.18);p.z=clamp(z,-g.W+.18,g.W-.18);p.vx=p.vz=0;p.dir=sign(t)*Math.PI/2
 own(g,g.p.indexOf(p));g.ball={x:p.x,z:p.z,y:.112};announce(g,msg)
}
function goalLineRestart(g,last,x,z){
 const defending=x>0?1:0,mouth=soccerGoal(g)
 if(last!==defending&&Math.abs(z)<mouth-.112){score(g,last,1);return}
 if(last===defending)soccerRestart(g,1-defending,'Corner kick',Math.sign(x)*(g.L-.65),Math.sign(z||1)*(g.W-.65))
 else soccerRestart(g,defending,'Goal kick',Math.sign(x)*(g.L-(g.n===11?5.5:2.8)),clamp(z*.25,-3.2,3.2),true)
}
function soccerFlight(g,dt){
 const f=g.flight,b=g.ball,u=Math.min(1,(f.t+=dt)/f.duration)
 b.x=f.fromX+(f.x-f.fromX)*u;b.z=f.fromZ+(f.z-f.fromZ)*u
 b.y=.112+(f.height-.112)*u+4*u*(1-u)*(f.points?.72+Math.min(.45,f.duration*.16):.035)
 if(u>.07&&b.y<2.38){
  let candidates=g.p.filter(p=>p.team!==f.team&&dist(p,b)<(p.j===g.n-1?(f.points?.88+g.level*.13:1.12):.63))
  if(candidates.length){
   const p=candidates.reduce((a,c)=>dist(a,b)<dist(c,b)?a:c)
   own(g,g.p.indexOf(p));p.catchTime=.32
   if(p.j===g.n-1&&f.points){g.msg='Save!';g.events++}
   return
  }
 }
 if(u<1)return
 if(f.points){if(f.hit&&Math.abs(b.z)<soccerGoal(g)-.112&&b.y<=2.44)score(g,f.team,1);else soccerRestart(g,1-f.team,'Goal kick',sign(f.team)*(g.L-(g.n===11?5.5:2.8)),clamp(b.z*.2,-3,3),true);return}
 const target=g.p[f.target]
 if(target&&dist(target,b)<(g.n===11?1.8:2.1)){own(g,f.target);target.catchTime=.32;return}
 g.flight=null;g.loose=true;g.o=-1;b.y=.112
}
function soccerStep(g,inputs,dt){
 if(g.time<=0)return
 g.tick+=dt
 if(g.wait>0){g.wait=Math.max(0,g.wait-dt);return}
 g.time=Math.max(0,g.time-dt);g.hold=Math.max(0,g.hold-dt);g.age+=dt
 const {L,W,n,ball:b,p:players}=g
 const teams=[players.slice(0,n),players.slice(n)]
 const closest=teams.map(list=>list.filter(p=>p.j!==n-1).sort((a,c)=>dist(a,b)-dist(c,b)))
 for(let t=0;t<2;t++){
  if(!inputs[t]&&(g.o<0||g.team!==t))g.a[t]=players.indexOf(closest[t][0])
  if(inputs[t]?.pass&&!g.was[t].pass&&(g.team!==t||g.o<0)){
   const q=closest[t].find(p=>players.indexOf(p)!==g.a[t])||closest[t][0];g.a[t]=players.indexOf(q)
  }
 }
 for(let i=0;i<players.length;i++){
  const p=players[i],t=p.team,d=sign(t),has=g.o===i,att=g.team===t,isKeeper=p.j===n-1,input=g.a[t]===i?inputs[t]:null
  p.catchTime=Math.max(0,(p.catchTime||0)-dt);p.bump=(p.bump||0)*Math.exp(-8*dt);p.cool-=dt;p.dash-=dt;p.kick=Math.max(0,p.kick-dt)
  let ux=0,uz=0,speed=isKeeper?5.5:6.5
  if(input){
   ux=input.x||0;uz=input.z||0
   if(input.run&&p.energy>.015){speed*=1.38;p.energy=Math.max(0,p.energy-dt*.20)}else p.energy=Math.min(1,p.energy+dt*.13)
   const action=input.action&&!g.was[t].action
   if(has){
    if(input.pass&&!g.was[t].pass)soccerRelease(g,p,true,ux,uz)
    else if(action)soccerRelease(g,p,false,ux,uz)
   }else if(action&&p.cool<=0){p.dash=.22;p.cool=.72;if(!ux&&!uz){ux=b.x-p.x;uz=b.z-p.z}}
  }else{
   speed*=inputs[t]==null?[.76,.87,1][g.level]:.87
   let goal=soccerAnchor(g,p,att)
   if(has){
    const opp=closest[1-t][0],near=dist(p,opp),remaining=L-d*p.x
    goal={x:d*(L-1),z:clamp(p.z*.55+(near<4?Math.sign(p.z-opp.z||1)*W*.18:0),-W+2,W-2)}
    if(isKeeper&&g.age>.5)soccerRelease(g,p,true,d,0)
    else if(!isKeeper&&g.age>.55&&remaining<(n===11?20:9)&&Math.abs(p.z)<(n===11?23:10))soccerRelease(g,p,false,d,-Math.sign(p.z)*.6)
    else if(!isKeeper&&g.age>.65&&((near<3.5&&Math.random()<dt*2.4)||(g.age>3.3&&Math.random()<dt*.8)))soccerRelease(g,p,true,d,Math.sign(p.z-opp.z||0)*.45)
   }else if(g.flight?.target===i)goal={x:g.flight.x,z:g.flight.z}
   else if(!isKeeper&&(g.loose||!att)&&(p===closest[t][0]||(!att&&p===closest[t][1]&&dist(p,b)<6&&dist(closest[t][0],b)<4)))goal={x:b.x+(att?0:d*.35),z:b.z}
   let dx=goal.x-p.x,dz=goal.z-p.z,r=Math.hypot(dx,dz)
   if(r>.10){let effort=Math.min(1,r/2.5);ux=dx/r*effort;uz=dz/r*effort}
  }
  if(p.dash>0)speed*=1.38
  let m=Math.max(1,Math.hypot(ux,uz)),blend=1-Math.exp(-dt*(ux||uz?8.4:12))
  p.vx+=(ux/m*speed-p.vx)*blend;p.vz+=(uz/m*speed-p.vz)*blend
  p.x=clamp(p.x+p.vx*dt,-L,L);p.z=clamp(p.z+p.vz*dt,-W,W)
  const v=Math.hypot(p.vx,p.vz)
  if(v>.28){const turn=Math.atan2(p.vx,p.vz)-p.dir;p.dir+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*17));p.stride+=v*dt*2.05}
 }
 // Lightweight body-to-body contact resolution, with no ball teleports.
 for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){
  const a=players[i],p=players[j];let dx=p.x-a.x,dz=p.z-a.z,r=Math.hypot(dx,dz)
  if(r>=.63)continue
  if(r<.001){dx=.001;dz=0;r=.001}
  const push=(.63-r)*.5/r
  a.x=clamp(a.x-dx*push,-L,L);a.z=clamp(a.z-dz*push,-W,W);p.x=clamp(p.x+dx*push,-L,L);p.z=clamp(p.z+dz*push,-W,W)
  if(a.team!==p.team&&r<.57){a.bump=.15*Math.sign(dz||1);p.bump=-a.bump}
 }
 g.was=inputs.map(a=>({...a}))
 if(g.flight){soccerFlight(g,dt);return}
 if(g.loose){
  let near=players.reduce((a,p)=>dist(a,b)<dist(p,b)?a:p)
  if(dist(near,b)<.88)own(g,players.indexOf(near))
  else return
 }
 let p=players[g.o];if(!p)return
 if(g.hold<=0){
  const enemy=teams[1-p.team].reduce((a,q)=>dist(a,p)<dist(q,p)?a:q)
  const input=g.a[enemy.team]===players.indexOf(enemy)&&inputs[enemy.team]
  const reach=enemy.dash>0?1.48:enemy.j===n-1?1.08:.89
  if(dist(enemy,p)<reach&&(enemy.dash>0||(!input&&Math.random()<dt*(enemy.j===n-1?5:2.65)))){
   own(g,players.indexOf(enemy));p=enemy
  }
 }
 const forward=.37+.15*Math.abs(Math.sin(p.stride))
 b.x=p.x+Math.sin(p.dir)*forward;b.z=p.z+Math.cos(p.dir)*forward;b.y=.112
 if(Math.abs(b.z)>W+.112){soccerRestart(g,1-p.team,'Touchline restart',clamp(b.x,-L+1,L-1),Math.sign(b.z)*(W-.48));return}
 if(Math.abs(b.x)>L+.112){goalLineRestart(g,p.team,b.x,b.z)}
}
