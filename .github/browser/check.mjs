import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'

const types={js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp',woff2:'font/woff2',txt:'text/plain',mp3:'audio/mpeg'}
const server=createServer(async (req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html')
  if(path==='/favicon.ico')return res.writeHead(204).end()
  if(!/^\/sa\/(?:index\.html|dist\/(?:assets\/)?[\w.-]+)$/.test(path))return res.writeHead(404).end()
  try{
    const data=await readFile(path.slice(4))
    res.writeHead(200,{'Content-Type':types[path.split('.').pop()]}).end(data)
  }catch{res.writeHead(404).end()}
})
const live=process.argv.includes('--live')
if(!live)await once(server.listen(0,'127.0.0.1'),'listening')
const base=live?'https://26emv.github.io/sa/':'http://127.0.0.1:'+server.address().port+'/sa/'
const browser=await chromium.launch({
  executablePath:process.env.CHROME || '/usr/bin/google-chrome',
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
})
const errors=[]
async function pageFor(touch,flat){
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:960,height:540},hasTouch:touch,isMobile:touch})
  page.setDefaultTimeout(20000)
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',e=>{
    if(e.type()==='error'&&!e.text().includes('favicon'))errors.push(e.text().slice(0,450))
  })
  page.on('response',r=>{
    if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.url()+' '+r.status())
  })
  if(flat)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:get.call(this,type,...args)
    }
  })
  await page.addInitScript(()=>{
    window.decodedClips=0
    const decode=AudioContext.prototype.decodeAudioData
    AudioContext.prototype.decodeAudioData=function(data,...args){
      return decode.call(this,data,...args).then(b=>{window.decodedClips++;return b})
    }
  })
  await page.goto(base)
  await page.waitForURL(base+'dist/')
  await page.locator('.card').last().waitFor()
  assert.equal(await page.locator('.card').count(),3)
  await page.evaluate(()=>document.fonts.ready)
  assert(await page.evaluate(()=>['Inter','Display'].every(f=>document.fonts.check('20px '+f))))
  return page
}
const button=(page,name)=>page.getByRole('button',{name,exact:true})
async function play(touch,flat){
  const page=await pageFor(touch,flat)
  const press=el=>touch?el.tap():el.click()
  const renderedAssets=new Set()
  page.on('response',r=>{if(r.ok())renderedAssets.add(new URL(r.url()).pathname.split('/').at(-1))})
  for(const [i,sport] of ['Soccer','Basketball','Gridiron'].entries()){
    await press(page.locator('.card').nth(i))
    assert((await page.locator('#title').innerText()).toLowerCase().includes(sport.toLowerCase()))
    if(!i)assert.equal(await page.locator('#format').innerText(),'11v11')
    await press(page.locator('#start'))
    await page.waitForFunction(s=>document.querySelector('#game').dataset.sport===String(s)
      && document.querySelector('#time').textContent && document.querySelector('#arena canvas')?.width>0,i)
    const canvas=page.locator('#arena canvas')
    assert(await canvas.evaluate((el,flat)=>!!el.getContext(flat?'2d':'webgl2'),flat))
    const before=await page.locator('#camera').innerText()
    await page.waitForFunction(n=>window.decodedClips>=n,[4,6,7][i])
    if(!i&&!flat){
      assert(await page.evaluate(()=>['player-body.js','player-lod.js'].every(name=>performance.getEntriesByType('resource').some(r=>new URL(r.name).pathname.endsWith('/assets/'+name)))),'Reviewed full and distance meshes must load locally')
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/Soccer-broadcast'+(touch?'-touch':'')+'.jpg'})
    }
    if(touch){
      await press(page.locator('#stick'))
      await press(page.locator('#mainAction'))
      await press(page.locator('#secondary'))
    }else{
      await page.keyboard.down('d')
      await page.keyboard.press('x')
      await page.keyboard.up('d')
    }
    await press(page.locator('#camera'))
    assert.notEqual(await page.locator('#camera').innerText(),before)
    const time=await page.locator('#time').innerText()
    // Gridiron deliberately stops the clock between downs until a new snap.
    // Hold a real input until the clock advances; a single fast tap can occur
    // entirely between rendered frames on software GPUs.
    if(i===2){
      if(touch){
        const b=await page.locator('#stick').boundingBox()
        await page.mouse.move(b.x+b.width*.78,b.y+b.height*.5)
        await page.mouse.down()
      }else await page.keyboard.down('d')
      try{await page.waitForFunction(t=>document.querySelector('#time').innerText!==t,time,{timeout:40000})}
      finally{if(touch)await page.mouse.up();else await page.keyboard.up('d')}
    }else await page.waitForFunction(t=>document.querySelector('#time').innerText!==t,time)
    if(!i&&!flat){
      assert(renderedAssets.has('turf.webp') && renderedAssets.has('weave.webp'),'Blender assets must load in soccer gameplay')
    }
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+sport+(flat?'-flat':touch?'-touch':'')+'.jpg'})
    if(!i&&!flat&&!touch){
      for(const label of ['Wide','End line','Tactical','Player close']){
        await press(page.locator('#camera'));assert.equal(await page.locator('#camera').innerText(),label)
      }
      await page.waitForTimeout(850)
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/Soccer-player-close.jpg'})
    }
    if(i>0&&!flat){
      await press(page.locator('#camera'))
      assert.equal(await page.locator('#camera').innerText(),'Close')
      await page.waitForTimeout(700)
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+sport+'-close'+(touch?'-touch':'')+'.jpg'})
      // Exercise close camera under actual input, not just the opening pose.
      if(touch){
        const stick=await page.locator('#stick').boundingBox()
        await page.mouse.move(stick.x+stick.width*.75,stick.y+stick.height*.45)
        await page.mouse.down()
        try{await page.waitForTimeout(450)}finally{await page.mouse.up()}
        await press(page.locator('#secondary'))
      }else{
        await page.keyboard.down('d')
        try{await page.waitForTimeout(450);await page.keyboard.press('x')}finally{await page.keyboard.up('d')}
      }
      await page.waitForTimeout(450)
      assert.equal(await page.locator('#camera').innerText(),'Close')
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+sport+'-close-action'+(touch?'-touch':'')+'.jpg'})
    }
    await press(page.locator('#pause'))
    await press(button(page,'Resume'))
    await press(page.locator('#pause'))
    await press(button(page,'Leave match'))
    await page.locator('#home').waitFor()
    assert.equal(await canvas.count(),0)
    assert.deepEqual(errors,[])
    console.log(sport,touch?'touch':'desktop',flat?'fallback':'WebGL 2','passed')
  }
  if(touch&&flat){
    await press(page.locator('.card').first());await press(page.locator('#settings'))
    await page.locator('#soccerFormat').selectOption('5');await press(button(page,'Save settings'))
    assert.equal(await page.locator('#format').innerText(),'5v5');await press(page.locator('#start'))
    await page.locator('#arena canvas').waitFor();await press(page.locator('#pause'));await press(button(page,'Leave match'))
    await page.locator('#home').waitFor();console.log('Quick soccer format and match passed')
  }
  if(!touch){
    await page.locator('#friends').click()
    await button(page,'Two players on one keyboard').click()
    await button(page,'Start match').click()
    await page.locator('#arena canvas').waitFor()
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('Escape')
    await button(page,'Leave match').click()
    console.log('Two-player keyboard mode passed')
  }
  await page.close()
}
// Identical, reproducible engine-state fixtures through the real WebGL view.
// Unlike the UI play test these fixtures guarantee a turnover and loose ball,
// with a matching wide composition to review row proportions and aisles.
async function cameraComparisons(){
  let page=await pageFor(false,false)
  for(const [sport,name] of [[1,'Basketball'],[2,'Gridiron']]){
    await page.setViewportSize({width:960,height:540})
    await page.evaluate(async sport=>{
      const {createView}=await import(new URL('view.js',location.href))
      const {match}=await import(new URL('engine.js',location.href))
      const g=match(sport),el=document.createElement('div')
      el.id='camera-comparison';el.style.cssText='position:fixed;inset:0;z-index:9999;background:#081425'
      document.body.append(el)
      g.wait=1;g.ready=0
      Object.assign(g.p[0],{x:-3,z:1});Object.assign(g.p[g.n],{x:1,z:2})
      Object.assign(g.p[1],{x:4,z:-2});g.o=0
      const view=createView(el,g,0)
      view.camera();view.camera()
      window.comparison={g,view,el}
      view.draw(g)
    },sport)
    await page.waitForTimeout(300)
    await page.evaluate(()=>window.comparison.view.draw(window.comparison.g))
    const capture=async label=>{
      if(process.env.SHOTS)await page.locator('#camera-comparison').screenshot({path:process.env.SHOTS+'/'+name+'-fixture-'+label+'.jpg'})
    }
    await capture('possession')
    await page.evaluate(()=>{
      const {g,view}=window.comparison
      g.team=1;g.o=g.n;g.a[0]=1
      view.draw(g)
    })
    await capture('defender')
    await page.setViewportSize({width:390,height:844})
    await page.evaluate(()=>{
      const {g,view}=window.comparison
      g.o=-1;g.loose=true;Object.assign(g.ball,{x:1,z:-1,y:.15})
      view.draw(g)
    })
    await capture('portrait-loose')
    await page.setViewportSize({width:960,height:540})
    await page.evaluate(()=>{
      const {g,view}=window.comparison
      view.camera();view.draw(g)
    })
    for(let i=0;i<7;i++){
      await page.waitForTimeout(75)
      await page.evaluate(()=>window.comparison.view.draw(window.comparison.g))
    }
    await capture('wide-seating')
    await page.evaluate(()=>{
      const {g,view}=window.comparison
      view.camera();view.camera()
      g.wait=1;g.o=0;g.a[0]=0
      Object.assign(g.p[0],{x:0,z:-g.W+1.8})
      Object.assign(g.p[g.n],{x:1.6,z:-g.W+2.8})
      Object.assign(g.ball,{x:0,z:-g.W+1.8,y:.2})
      view.camera();view.draw(g)
    })
    await page.evaluate(()=>window.comparison.view.draw(window.comparison.g))
    await capture('sideline-architecture')
    await page.evaluate(()=>{
      const {view,el}=window.comparison
      view.dispose();el.remove();delete window.comparison
    })
    assert.deepEqual(errors,[])
  }
  // Reproducible two-player contact at the regulation visual separation.
  // Give the heavier full-stadium soccer scene a fresh WebGL page so retired
  // basketball/gridiron contexts cannot delay its software-GPU capture.
  await page.close();page=await pageFor(false,false)
  await page.evaluate(async ()=>{
    const {createView}=await import(new URL('view.js',location.href))
    const {match}=await import(new URL('engine.js',location.href))
    const g=match(0),el=document.createElement('div')
    el.id='camera-comparison';el.style.cssText='position:fixed;inset:0;z-index:9999;background:#081425'
    document.body.append(el)
    Object.assign(g.p[0],{x:0,z:0,dir:0,vx:0,vz:0})
    Object.assign(g.p[g.n],{x:0,z:.63,dir:Math.PI,vx:0,vz:0})
    g.o=0;g.team=0;g.wait=0;g.ready=0;Object.assign(g.ball,{x:0,z:.28,y:.11})
    const view=createView(el,g,0)
    for(let i=0;i<5;i++)view.camera()
    window.comparison={g,view,el};view.draw(g)
  })
  for(let i=0;i<10;i++){
    await page.waitForTimeout(65)
    await page.evaluate(()=>window.comparison.view.draw(window.comparison.g))
  }
  // The fixed fixture spans the whole viewport. Avoid a redundant locator
  // scroll/stability wait on a busy software WebGL renderer.
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/Soccer-fixture-shield-contact.jpg',timeout:60000})
  await page.evaluate(()=>{const {view,el}=window.comparison;view.dispose();el.remove();delete window.comparison})
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Deterministic close possession, defender, portrait loose-ball and wide seating captures passed')
}
async function online(){
  // Two isolated browser profiles. Disallow local channels to require actual WebRTC.
  const host=await pageFor(false,true),guest=await pageFor(true,true)
  for(const p of [host,guest])await p.evaluate(()=>{delete window.BroadcastChannel})
  await host.locator('#friends').click()
  await button(host,'Create room').click()
  await host.locator('#status',{hasText:'Room open'}).waitFor()
  const code=await host.locator('#code').innerText()
  await guest.locator('#friends').tap()
  await guest.locator('#join').fill(code)
  await button(guest,'Join room').tap()
  await guest.locator('#state',{hasText:'You • Red'}).waitFor()
  await host.locator('#state',{hasText:'You • Blue'}).waitFor()
  const time=await guest.locator('#time').innerText()
  await guest.waitForFunction(t=>document.querySelector('#time').innerText!==t,time)
  await guest.locator('#pause').tap()
  await button(guest,'Leave match').tap()
  await host.getByText('Room closed',{exact:true}).waitFor()
  console.log('PeerJS signaling, WebRTC match updates and disconnect passed on one machine')
}
try{
  if(process.argv.includes('--online'))await online()
  else{
    await play(false,false)
    await play(true,true)
    if(process.argv.includes('--full')){await play(true,false);if(process.env.SHOTS)await cameraComparisons()}
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  server.close()
}
