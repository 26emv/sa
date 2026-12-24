// A direct peer channel carries remote input and host snapshots. No account data is sent.
import {counts,lengths,widths} from './engine.js'
const finite=(obj,keys)=>keys.every(key=>Number.isFinite(obj?.[key]))
const pair=a=>Array.isArray(a)&&a.length===2
export function validSnapshot(g,sport){
 if(!g||![0,1,2].includes(g.s)||g.s!==sport)return false
 const n=counts[sport]
 return g.L===lengths[sport]&&g.W===widths[sport]&&[0,1].includes(g.team)
  &&finite(g,['time','tick','shot','target','spot','ready','wait','down','events'])&&g.time>=0&&g.time<=600
  &&typeof g.msg==='string'&&g.msg.length<=64
  &&pair(g.score)&&g.score.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=9999)
  &&pair(g.a)&&g.a.every((i,t)=>Number.isInteger(i)&&i>=t*n&&i<(t+1)*n)
  &&Number.isInteger(g.o)&&g.o>=-1&&g.o<2*n&&finite(g.ball,['x','y','z'])
  &&Array.isArray(g.p)&&g.p.length===2*n
  &&g.p.every((p,i)=>finite(p,['x','z','dir','vx','vz','stride','dash','kick','charge'])&&p.team===Math.floor(i/n)&&p.j===i%n
     &&Number.isFinite(p.bump??0)&&Number.isFinite(p.catchTime??0))
}
let script
function loadPeer(){
 return script??=new Promise((ok,no)=>{let s=document.createElement('script');s.src='assets/peerjs.min.js';s.onload=ok;s.onerror=no;document.head.append(s)})
}
export function room(code,host,ready,receive,status,fail){
 let link,peer,closed=false,timer,local,online=false,connected=false,id='parena-v1-'+code,uid=crypto.randomUUID(),other
 function stop(){if(closed)return;closed=true;clearTimeout(timer);local?.close();link?.close();peer?.destroy()}
 function send(data){if(online){if(link?.open)link.send(data)}else local?.postMessage({uid,other,data})}
 function open(net){if(closed||connected)return;connected=true;online=net;clearTimeout(timer);ready(send)}
 function error(msg){if(closed)return;if(connected||!host||!local){stop();fail(msg)}else status('Online connection unavailable. This code works between tabs in this browser.')}
 if(window.BroadcastChannel){
 local=new BroadcastChannel(id)
 local.onmessage=e=>{let m=e.data;if(online||m.uid===uid||m.other&&m.other!==uid)return
 if(host&&m.hello&&!connected){other=m.uid;local.postMessage({uid,other,accept:true});open(false)}
 else if(!host&&m.accept){other=m.uid;open(false)}
 else if(connected&&m.uid===other&&m.data)receive(m.data)}
 if(!host)local.postMessage({uid,hello:true})
 }
 function attach(c){
 if(connected){c.close();return}
 c.on('open',()=>{if(connected){c.close();return}link=c;open(true)})
 c.on('data',d=>{if(link===c)receive(d)})
 c.on('close',()=>{if(link===c)error('Your friend disconnected.')})
 c.on('error',()=>{if(!link||link===c)error('Connection lost. Please try again.')})
 }
 timer=setTimeout(()=>{if(!connected)error('Room unavailable. Check the code or try another network.')},14000)
 loadPeer().then(()=>{
 if(closed||connected)return
 peer=host?new Peer(id):new Peer()
 peer.on('open',()=>{if(closed||connected)return;if(host){clearTimeout(timer);status('Room open. Waiting for a friend…')}else attach(peer.connect(id,{reliable:false,serialization:'json'}))})
 peer.on('disconnected',()=>{if(!closed&&!connected)error('Room server disconnected. Please create a new room.')})
 peer.on('connection',c=>host?attach(c):c.close())
 peer.on('error',()=>{if(!connected)error('Could not reach this room. Check the code and network.')})
 }).catch(()=>error('Unable to start online play.'))
 return stop
}
