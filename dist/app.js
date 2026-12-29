import {icon} from './icons.js'
import {sports,counts,match,step} from './engine.js'
import {createView} from './view.js?v=20261228-sport-architecture-v2'
import {room,validSnapshot} from './rooms.js'
const $=id=>document.getElementById(id),modal=$('modal'),levels=['Rookie','Pro','All-Star'],settings={time:180,level:1,soccerPlayers:11,sound:true,name:'Guest',history:[],cups:[null,null,null],trophies:[0,0,0]}
try{Object.assign(settings,JSON.parse(localStorage.proArena||'{}'))}catch{}
if(![5,11].includes(settings.soccerPlayers))settings.soccerPlayers=11
function save(){try{localStorage.proArena=JSON.stringify(settings)}catch{}}
let sport=0,audio,view,g,mode='solo',side=0,running=false,paused=false,remote={},send,stop,keys={},pad={},last=0,acc=0,frame=0,lastSync=0,events=0,lastHeard=0
const actions=['Shoot','Shoot','Juke']
function beep(freq=410){
 if(!settings.sound||!window.AudioContext)return
 try{audio??=new AudioContext();let o=audio.createOscillator(),gain=audio.createGain();o.connect(gain);gain.connect(audio.destination);o.frequency.value=freq;gain.gain.setValueAtTime(.07,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);o.start();o.stop(audio.currentTime+.17)}catch{}
}
function show(i){
 sport=(i+3)%3;let s=sports[sport]
 $('art').style.backgroundImage='url(assets/hero'+sport+'.webp)'
 $('title').innerHTML=s+' <em>27</em>';$('title').className=sport===1?'long':''
 let teamSize=sport===0?settings.soccerPlayers:counts[sport];$('format').textContent=teamSize+'v'+teamSize;$('duration').textContent=settings.time/60+' min';$('level').textContent=levels[settings.level]
 $('sound').innerHTML=icon(settings.sound?'sound':'mute',22);$('sound').setAttribute('aria-label',settings.sound?'Mute sound':'Enable sound')
 $('name').textContent=settings.name;$('avatar').textContent=settings.name[0].toUpperCase()
 ;[...$('cards').children].forEach((c,j)=>c.setAttribute('aria-pressed',j===sport))
}
sports.forEach((s,i)=>{
 let c=document.createElement('button');c.className='card';c.style.setProperty('--bg',['#0a2146','#401c14','#0b312a'][i]);c.style.setProperty('--image','url(assets/card'+i+'.webp)')
 c.innerHTML='<i>'+icon(s,30)+'</i><strong>'+s+'</strong><span class="check">'+icon('check',16)+'</span>'
 c.onclick=()=>{show(i);beep()};$('cards').append(c)
})
show(0)
$('prev').onclick=()=>show(sport-1);$('next').onclick=()=>show(sport+1)
$('sound').onclick=()=>{settings.sound=!settings.sound;save();show(sport);beep()}
function open(title,body,buttons=[]){
 $('content').innerHTML='<h3>'+title+'</h3>'+body
 buttons.forEach(([name,handler],i)=>{let btn=document.createElement('button');btn.className=i?'secondary':'primary';btn.textContent=name;btn.onclick=handler;$('content').append(btn)})
 if(!modal.open)modal.showModal()
}
function exitRoom(){stop?.();stop=send=null;mode='solo';side=0;remote={}}
function close(){if(running&&paused){resume();return}modal.close();if(!running)exitRoom()}
$('close').onclick=close;modal.oncancel=e=>{e.preventDefault();close()};modal.onclick=e=>{if(e.target===modal)close()}
$('playTab').onclick=()=>{if(modal.open)close();$('start').focus()}
$('profile').onclick=()=>open('Player profile','<label>Display name<input id="username" maxlength="16" autocomplete="off"></label><p>Your profile and match results are stored on this device.</p>',[['Save profile',()=>{settings.name=$('username').value.trim()||'Guest';save();show(sport);close()}]])
$('profile').addEventListener('click',()=>{$('username').value=settings.name})
$('settings').onclick=()=>{
 open('Match settings','<label>Match length<select id="minutes">'+[1,3,5,10].map(x=>'<option value="'+x*60+'">'+x+' min</option>').join('')+'</select></label><label>AI difficulty<select id="difficulty">'+levels.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></label><label>Soccer format<select id="soccerFormat"><option value="11">11 a side · full pitch</option><option value="5">5 a side · quick match</option></select></label><label>Sound effects<select id="fx"><option value="1">On</option><option value="0">Off</option></select></label>',[['Save settings',()=>{settings.time=+$('minutes').value;settings.level=+$('difficulty').value;settings.soccerPlayers=+$('soccerFormat').value;settings.sound=!!+$('fx').value;save();show(sport);close()}]])
 $('minutes').value=settings.time;$('difficulty').value=settings.level;$('soccerFormat').value=settings.soccerPlayers;$('fx').value=+settings.sound
}
function controls(){
 let lines=[['Move','W A S D'],['Sprint','Shift'],[sport===1?'Hold and release to shoot':sport===2?'Juke':'Shoot','Space'],['Pass / switch player','X'],[sport===2?'Diving tackle':'Steal','Space'],['Camera','C'],['Pause','Esc']]
 open(sports[sport]+' controls','<p>'+['Attack the opposite goal. Hold up or down when shooting to aim for a corner. Switch defenders to close down the ball.','Hold Shoot and release near 100% on the timing meter. Closer shots are easier. Shoot before the 24-second clock expires.','Move to snap the ball. Reach the yellow line in four downs. Run into the opposing end zone for six points. Juke to shake a tackle.'][sport]+'</p>'+lines.map(([a,b])=>'<div class="line">'+a+'<kbd>'+b+'</kbd></div>').join('')+'<p>Touch the joystick and action buttons on mobile. On a gamepad, use the left stick, A for action, B for pass and RT to sprint.</p>',[[running?'Resume':'Play Now',running?resume:()=>start()]])
}
$('help').onclick=controls
$('stats').onclick=()=>{
 let h=settings.history
 open('My Stats','<div class="line">Matches played<b>'+h.length+'</b></div><div class="line">Wins / draws / losses<b>'+[1,0,-1].map(n=>h.filter(m=>Math.sign(m.a-m.b)===n).length).join(' / ')+'</b></div>'+(h.length?'<p>Recent matches</p>'+h.slice(0,10).map(m=>'<div class="line">'+sports[m.s]+' · '+(m.solo?'Solo':'Friends')+'<b>'+m.a+' – '+m.b+'</b></div>').join(''):'<p>Finish a match to see your results here.</p>'),[['Play Now',()=>start()]])
}
const rounds=['Quarterfinal','Semifinal','Final'],rivals=levels
function cup(){
 let c=settings.cups[sport]
 let html='<p>'+sports[sport]+' • '+settings.trophies[sport]+' cups won</p><p>Win three matches to claim the cup. A draw means a replay. A loss ends the run. Progress saves on this device.</p>'
 for(let i=0;i<3;i++)html+='<div class="line">'+rounds[i]+' · '+rivals[i]+'<b>'+(c?.results[i]??(i===(c?.round||0)?'Up next':levels[i]))+'</b></div>'
 open('Arena Cup',html,[[c?'Continue cup':'Start cup',()=>{settings.cups[sport]??={round:0,results:[]};save();mode='cup';start()}]])
}
$('cup').onclick=cup
function friends(){
 exitRoom()
 open('Play with friends','<p>Challenge a friend in '+sports[sport]+'. Play on one keyboard or connect directly with a room code. Both players need site access.</p><label>Room code<input id="join" maxlength="6" placeholder="Enter 6 characters" autocomplete="off"></label><div id="error"></div>',[['Join room',()=>{let code=$('join').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code)){$('error').textContent='Enter a six-character room code.';return}connect(code,false)}],['Create room',()=>connect(Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n%31]).join(''),true)],['Two players on one keyboard',()=>open('Local match','<p>Blue attacks right. Use WASD to move, Space for action, X to pass or switch, and Shift to sprint.</p><p>Red attacks left. Use arrow keys to move, Enter for action, / to pass or switch, and . to sprint.</p>',[['Start match',()=>{mode='local';start()}]])]])
}
$('friends').onclick=friends
function connect(code,host){
 mode=host?'host':'guest';side=host?0:1
 open(host?'Private room':'Joining room','<div id="code">'+code+'</div><p id="status">Connecting…</p><p>Peer-to-peer play shares network information with your opponent. Only connect with people you trust.</p>',host?[['Copy invite link',async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname+'#room='+code);$('content').querySelector('button').textContent='Invite copied'}catch{$('status').textContent='Share the room code above.'}}]]:[])
 stop=room(code,host,fn=>{
 send=fn;lastHeard=performance.now()
 if(host){start();send({start:g})}
 },m=>{
 lastHeard=performance.now()
 if(!m)return
 if(m.quit)return disconnect('Your friend left the match.')
 if(host){if(m.input){let u=m.input;remote={x:Number.isFinite(u.x)?Math.max(-1,Math.min(1,u.x)):0,z:Number.isFinite(u.z)?Math.max(-1,Math.min(1,u.z)):0,action:!!u.action,pass:!!u.pass,run:!!u.run}}return}
 if(m.start&&!running){
  if(!validSnapshot(m.start,m.start.s))return disconnect('Invalid match. Ask your friend to reload the game.')
  show(m.start.s);start(m.start)
 }
 if(m.state&&running){
  if(!validSnapshot(m.state,sport)||m.state.n!==g.n)return disconnect('Match data could not be read. Please reconnect.')
  g=m.state;if(g.time<=0)finish()
 }
 },msg=>{if($('status'))$('status').textContent=msg},disconnect)
}
function disconnect(msg){if(running)cleanup();exitRoom();open('Room closed','<p>'+msg+'</p>',[['Play with friends',friends],['Back to lobby',close]])}
if(/^#room=[A-Z0-9]{6}$/.test(location.hash)){friends();$('join').value=location.hash.slice(6);history.replaceState(null,'',location.pathname)}
function start(initial){
 modal.close();if(settings.sound&&window.AudioContext){try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}}$('home').hidden=true;$('game').hidden=false
 g=initial||match(sport,settings.time,mode==='cup'?settings.cups[sport].round:settings.level,settings.soccerPlayers);if(settings.sound&&audio){stadium=stadiumAudio(audio,g)};view=createView($('arena'),g,side,mode==='local')
 $('game').dataset.sport=sport;$('radar').hidden=sport!==0
 $('camera').hidden=!view.camera;$('camera').textContent=view.label||'Broadcast'
 running=true;paused=false;events=0;last=lastSync=lastHeard=performance.now();acc=0;keys={};pad={}
 frame=requestAnimationFrame(loop)
}
$('start').onclick=()=>start()
function cleanup(){
 stadium?.stop();stadium=null;running=false;paused=false;cancelAnimationFrame(frame);view?.dispose();view=null;keys={};pad={};$('home').hidden=false;$('game').hidden=true
}
function leave(){send?.({quit:true});cleanup();exitRoom();modal.close()}
function finish(){
 let a=g.score[side],b=g.score[1-side],solo=mode==='solo'||mode==='cup',local=mode==='local',tournament=mode==='cup'
 settings.history.unshift({s:sport,a,b,solo});save();stadium?.finalWhistle();cleanup();exitRoom()
 if(tournament){
 let c=settings.cups[sport],round=c.round,won=a>b&&round===2
 if(a>b){c.results.push(a+' – '+b);c.round++}
 if(won)settings.trophies[sport]++
 if(won||a<b)settings.cups[sport]=null
 save()
 open(won?'Cup champions':a>b?'Round won':a===b?'Replay':'Eliminated','<p>'+rounds[round]+' vs '+rivals[round]+'</p><h2>'+a+' – '+b+'</h2>',[[won||a<b?'New cup':a>b?'Next round':'Replay match',cup],['Back to lobby',close]])
 return
 }
 open(a===b?'Draw':local?(a>b?'Blue wins':'Red wins'):a>b?'Victory':'Defeat','<p>'+sports[sport]+' • Final score</p><h2>'+a+' – '+b+'</h2>',[[solo||local?'Rematch':'New room',solo||local?()=>{mode=local?'local':'solo';start()}:friends],['Back to lobby',close]])
}
function pause(){
 if(!running||paused)return
 if(!send)stadium?.pause(true);paused=true;keys={};pad={}
 open(send?'Online match':'Paused',send?'<p>The online match continues while this menu is open.</p>':'',[['Resume',resume],['Controls',controls],['Leave match',leave]])
}
function resume(){stadium?.pause(false);paused=false;modal.close();last=performance.now()}
$('camera').onclick=()=>{if(view?.camera)$('camera').textContent=view.camera()};$('pause').onclick=pause;$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else $('game').requestFullscreen?.().catch(()=>{})}
if(!$('game').requestFullscreen)$('full').hidden=true
window.onkeydown=e=>{
 if(modal.open)return
 if(!running){if(['ArrowLeft','ArrowRight'].includes(e.code))show(sport+(e.code==='ArrowLeft'?-1:1));return}
 e.preventDefault();if(e.code==='KeyC'&&!e.repeat)$('camera').click();else if(e.code==='Escape')pause();else keys[e.code]=true
}
window.onkeyup=e=>{keys[e.code]=false}
window.onblur=()=>{keys={};pad={};if(running&&!send)pause()}
const stick=$('stick')
function drag(e){
 let r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/38,z=(e.clientY-r.top-r.height/2)/38,n=Math.max(1,Math.hypot(x,z));pad.x=x/n;pad.z=z/n;stick.firstElementChild.style.transform='translate('+pad.x*34+'px,'+pad.z*34+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);drag(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))drag(e)}
stick.onlostpointercapture=()=>{pad.x=pad.z=0;stick.firstElementChild.style.transform=''}
for(let [id,k] of [['mainAction','action'],['secondary','pass'],['run','run']]){
 $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);pad[k]=true}
 $(id).onlostpointercapture=()=>pad[k]=false
}
function input(second=false){
 let k=key=>+!!keys[key]
 if(second)return {x:k('ArrowRight')-k('ArrowLeft'),z:k('ArrowDown')-k('ArrowUp'),pass:k('Slash'),action:k('Enter'),run:k('Period')}
 let ctrl=navigator.getGamepads?.()?.[0],axis=i=>Math.abs(ctrl?.axes[i])>.2?ctrl.axes[i]:0,btn=i=>ctrl?.buttons[i]?.pressed
 return {x:pad.x||axis(0)||k('KeyD')-k('KeyA')||(mode!=='local'?k('ArrowRight')-k('ArrowLeft'):0),z:pad.z||axis(1)||k('KeyS')-k('KeyW')||(mode!=='local'?k('ArrowDown')-k('ArrowUp'):0),action:!!(pad.action||keys.Space||btn(0)),pass:!!(pad.pass||keys.KeyX||btn(1)),run:!!(pad.run||keys.ShiftLeft||keys.ShiftRight||btn(7))}
}
function hud(id,text){
 let node=$(id),next=String(text)
 if(node.textContent!==next)node.textContent=next
}
function radar(){
 const c=$('radar').getContext('2d')
 c.clearRect(0,0,328,182);c.lineWidth=2;c.strokeStyle='#ffffff92';c.strokeRect(6,6,316,170)
 const full=g.n===11,box=full?16.5/g.L*157:42,half=full?20.16/g.W*84:43
 c.strokeRect(6,91-half,box,half*2);c.strokeRect(322-box,91-half,box,half*2);c.beginPath();c.moveTo(164,6);c.lineTo(164,176);c.stroke()
 c.beginPath();c.ellipse(164,91,full?9.15/g.L*157:23,full?9.15/g.W*84:23,0,0,Math.PI*2);c.stroke()
 function dot(p,r,col,border){c.beginPath();c.arc(164+157*p.x/g.L,91+84*p.z/g.W,r,0,Math.PI*2);c.fillStyle=col;c.fill();c.strokeStyle=border;c.stroke()}
 g.p.forEach((p,i)=>dot(p,g.a.includes(i)?(full?6:8):(full?4.4:6),p.team?'#ff4561':'#378eff',g.a.includes(i)?'#fff':'#111d'))
 dot(g.ball,4,'#fff','#111')
}
function loop(now){
 if(!running)return
 frame=requestAnimationFrame(loop)
 let delta=Math.min(.1,(now-last)/1000);last=now
 if(paused&&!send)return
 if(send&&now-lastHeard>15000){disconnect('Connection timed out.');return}
 let orient=view.orient||((v)=>v),own=paused?{}:orient(input()),both=[own,mode==='local'?orient(input(true)):mode==='host'?remote:null]
 if(mode!=='guest'){acc+=delta;while(acc>=1/60){step(g,both,1/60);acc-=1/60}}
 if(send&&(now-lastSync>=(mode==='host'&&sport===0&&g.n===11?50:32)||g.time<=0)){send(mode==='guest'?{input:own}:{state:g});lastSync=now}
 if(g.time<=0){finish();return}
 if(stadium)stadium.update(g)
 view.draw(g);if(sport===0)radar()
 let secs=Math.ceil(g.time),att=g.team===side,p=g.p[g.a[side]],act=att?actions[sport]:sport===2?'Tackle':'Steal',sub=att?'Pass':'Switch'
 hud('homeScore','BLU  '+g.score[0]);hud('awayScore',g.score[1]+'  '+(mode==='cup'?rivals[g.level].toUpperCase():'RED'));hud('time',Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0'))
 hud('state',(mode==='cup'?rounds[g.level]+' | ':mode==='local'?'':side?'You • Red   |   ':'You • Blue   |   ')+(g.team?'Red':'Blue')+' '+(sport===2?['','1st','2nd','3rd','4th'][g.down]+' down':sport===1?'• '+Math.ceil(g.shot)+'s':'possession'))
 hud('notice',g.wait>0?g.msg:g.ready>0&&att?'Move to snap':p.charge>0?Math.round(Math.max(0,1-Math.abs(p.charge-.6)/.6)*100)+'%':'')
 hud('mainAction',act);hud('secondary',sub)
 let hints=mode==='local'?'Blue · WASD / Space / X / Shift &nbsp; &nbsp; Red · Arrows / Enter / Slash / Period':'<kbd>WASD</kbd> Move &nbsp; <kbd>Shift</kbd> Sprint &nbsp; <kbd>X</kbd> '+sub+' &nbsp; <kbd>Space</kbd> '+(sport===1&&att?'Hold & release to shoot':act)
 if($('tips').dataset.hint!==hints){$('tips').innerHTML=hints;$('tips').dataset.hint=hints}
}

let stadium
// Match sound uses reviewed local recordings. Missing files remain silent rather
// than falling back to artificial crowd noise. Browser speech is optional and
// distinctly not a recording of a human announcer.
const recordedBuffers=new Map()
function stadiumAudio(ctx,game){
 const bus=ctx.createGain(),crowd=ctx.createGain(),grass=ctx.createGain()
 bus.connect(ctx.destination);bus.gain.value=.77
 crowd.connect(bus);crowd.gain.value=.085
 grass.connect(bus);grass.gain.value=0
 const initialTime=game.time
 let active=true,paused=false,loops=[],effects=new Set(),buffers={},last=game.events,time=game.time,score=game.score[0]+game.score[1],next=8,team=game.team,lastFlight=!!game.flight,lastBeat=-1,lastSqueak=-10,lastHeading=0,lastSpeed=0
 function load(name){
  if(!recordedBuffers.has(name)){
   const promise=fetch('assets/'+name+'.mp3').then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{recordedBuffers.delete(name);return null})
   recordedBuffers.set(name,promise)
  }
  return recordedBuffers.get(name).then(buffer=>{if(buffer)buffers[name]=buffer;return buffer})
 }
 function loop(name,destination){
  return load(name).then(buffer=>{
   if(!buffer||!active)return
   const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true
   src.connect(destination);src.start();loops.push(src)
  })
 }
 function play(name,volume=1,rate=1,out=bus){
  if(!active||paused||!buffers[name])return
  const src=ctx.createBufferSource(),amp=ctx.createGain()
  src.buffer=buffers[name];src.playbackRate.value=rate;amp.gain.value=volume
  src.connect(amp).connect(out);effects.add(src)
  src.onended=()=>{effects.delete(src);src.disconnect();amp.disconnect()};src.start()
 }
 loop('crowd',crowd)
 if(game.s!==1)loop('steps',grass)
 if(game.s===0)load('kick')
 if(game.s===1){load('bounce');load('squeak')}
 if(game.s===2)load('catch')
 load('whistle').then(()=>{if(active&&time>initialTime-4)play('whistle',.27)})
 const voice=window.speechSynthesis
 function call(words,pa=false){
  if(!voice||!settings.sound||paused||!active)return
  voice.cancel()
  const line=new SpeechSynthesisUtterance(words)
  line.lang='en-US';line.rate=pa?.93:1.08;line.pitch=pa?.85:1.03
  voice.speak(line)
 }
 call('Welcome to Pro Arena. We are under way!')
 return {
  update(state){
   const t=ctx.currentTime,total=state.score[0]+state.score[1],p=state.p[state.o]||state.p[state.a[0]]
   const speed=p?Math.hypot(p.vx,p.vz):0
   if(state.s!==1)grass.gain.setTargetAtTime(paused||state.wait>0?0:Math.min(.42,speed*.048),t,.16)
   if(state.s===1&&p&&state.o>=0&&!state.flight&&state.wait<=0&&!p.charge){
    // Match the visible dribble animation's contact frequency.
    const beat=Math.floor(state.tick*8/Math.PI)
    if(beat!==lastBeat){play('bounce',.74+Math.min(.24,speed*.035));lastBeat=beat}
   }
   if(state.s===1&&p&&state.wait<=0&&state.tick-lastSqueak>.55){
    const delta=p.dir-lastHeading,turn=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))
    if(speed>2.4&&turn>.20||lastSpeed-speed>1.3){play('squeak',.38);lastSqueak=state.tick}
   }
   if(state.s===2&&lastFlight&&!state.flight&&state.o>=0&&state.wait<=0)play('catch',.96)
   lastFlight=!!state.flight;lastHeading=p?.dir||0;lastSpeed=speed
   if(total>score){
    crowd.gain.cancelScheduledValues(t);crowd.gain.setTargetAtTime(.68,t,.12);crowd.gain.setTargetAtTime(.085,t+2,.90)
    call(state.s===0?'Goal! '+(state.team?'Blue':'Red')+' score! '+state.score.join(' to '):(state.s===1?'Basket! ':'Touchdown! ')+'The score is '+state.score.join(' to '));score=total;next=state.tick+6
   }else if(last!==state.events&&state.flight&&state.s===0){
    play('kick',state.flight.points?1.45:1.02,.94+Math.random()*.12)
    if(state.flight.points&&state.tick>next){call('Goes for goal!');next=state.tick+5}
   }else if(last!==state.events&&state.wait>0){play('whistle',.32)}
   else if(state.s===0&&team!==state.team&&state.tick>next){call(state.team?'Red win it back.':'Blue take possession.');next=state.tick+12}
   for(const [at,line] of [[120,'Two minutes left to go.'],[60,'One minute remaining.'],[10,'Ten seconds left.']])if(time>at&&state.time<=at)call(line,true)
   last=state.events;team=state.team;time=state.time
  },
  pause(on){paused=on;bus.gain.value=on?0:.77;if(on)voice?.cancel()},
  finalWhistle(){if(buffers.whistle){const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffers.whistle;gain.gain.value=.21;src.connect(gain).connect(ctx.destination);src.onended=()=>{src.disconnect();gain.disconnect()};src.start()}},
  stop(){active=false;for(const src of [...loops,...effects])try{src.stop();src.disconnect()}catch{};effects.clear();bus.disconnect();crowd.disconnect();grass.disconnect();voice?.cancel()}
 }
}
