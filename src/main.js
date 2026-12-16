import {prepareViewer} from './viewerGeometry.js'
import {avenues} from './streetGrid.js'
import {joyVoid} from './joyPlan.js'
import {dVoids} from './dPlan.js'
import {floorPlan} from './directory.js'
import {escalator} from './grandStair.js'
import {bakeCourts} from './indirect.js'
import {places} from './places.js'
import {roads} from './approach.js'
import {voids} from './courtPlan.js'
import {northVoid} from './lowerNorth.js'
import {ground,hit} from './walking.js'
import * as pano from './panorama.js'
import {surfacesReady,region,preparePlaza} from './light.js'
import {marks,loadMarks} from './marks.js'
import * as T from 'three'
import {district} from './context.js'
import {draw} from './post.js'
import {cam,renderer,scene,materials,light,small} from './light.js'
import {finish,model,V,footprints,paths,PI,tau} from './geometry.js'
import {campus,wind} from './site.js'
import {promenade,deckView} from './highline.js'
import {leafMap} from './garden.js'
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const icons={
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 screen:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 hide:'M3 3l18 18M8 5.6A11 11 0 0 1 12 5c5 0 9.5 7 9.5 7a18 18 0 0 1-3 3.6M5.5 8.1a22 22 0 0 0-3 3.9s4.5 7 9.5 7c1 0 2-.2 3-.6',
 show:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 camera:'M3 7h5l2-3h4l2 3h5v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 play:'M6 4L20 12 6 20Z',pause:'M8 5v14M16 5v14',close:'M5 5l14 14M19 5L5 19',
 up:'M6 11l6-6 6 6M12 5v14',down:'M6 13l6 6 6-6M12 5v14',
 gate:'M3 20V5h18v15M3 9h18M7 20V9m10 11V9M1 20h22',
 air:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 door:'M3 20h18M5 20V4h14v16M12 4v16m-3-7v-2m6 2v-2',
 garden:'M3 7h18M4 7v12h16V7M7 7V4m5 3V4m5 3V4M4 14h4v2h4v3',
 bridge:'M2 15h20M4 20V5m16 15V5M4 7q8 10 16 0M8 11v4m4-3v3m4-4v4',
 pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
for(let button of document.querySelectorAll('[data-icon]')){button.insertAdjacentHTML('afterbegin',icon(button.dataset.icon));button.title=button.getAttribute('aria-label')||button.innerText}
const spots=[
 ['学院入口','gate','entry',[4.8,1.55,18.45],[0,6.85,2.1],68],
 ['C 区鸟瞰','air','aerial',[56,94,124],[0,2,-32],51],
 ['C5-1 门厅','door','c5',[23.8,1.69,8.5],[15.3,4.36,-1.4],68],
 ['彩绘连桥','pin','bridge',[-3.47,1.7,-39.88],[-11.8,1.48,-61.7],64],
 ['C5 下沉广场','garden','court',[7.75,-3.54,-45.51],[-7.5,-1.34,-54.22],62,'C5 · B1','庭院 底商'],
 ['C 区连廊','bridge','skywalk',[85.9,11.03,-29.6],[116,11,13],44],
 ['楼前长街','gate','avenue',[75,12.4,16],[37,7.8,-3.9],62],
 ['西侧足球场','air','field',[-72.54,19,-131.76],[-56,0,-165],52,'西侧公园','运动 球场 足球'],
 ['两院名牌','pin','sign',[-2.9,1.4,11.24],[0,1.41,4.5],48],
 ['C2 北庭','garden','c2',[79,12.3,-65],[120,8,-92],58],
 ['C3 内街','door','c3',[174,4,-55],[145,10,-62],59],
 ["D5 玻璃中庭", "door", "d5", [-359.52, 1.72, -59.89], [-331.19, 8.2, -79.11], 57,'D 区 · 北纬社区','展厅'],
 ["D3 楼前广场", "gate", "d3", [-288.37, 1.72, -145.08], [-282.21, 7.6, -169.67], 61],
 ["D2 玻璃连廊", "bridge", "dglass", [-251.52, 1.72, -79.81], [-253.79, 2.14, -104.2], 68],
 ['D 区连廊','bridge','dwalk',[-228.28,11.02,-149.08],[-273.24,11.7,-170.4],52],
 ["D 区鸟瞰", "air", "dair", [-494, 142, 16], [-312, 0, -100], 58],
 ['两区全景','air','park',[-93,300,345],[-107,1,-78],44],
 ['双檐主入口','door','joy',[484.3,1.76,107.8],[459,12.85,117],70],
 ['大悦城鸟瞰','air','joyair',[181,126,245],[360,2,110],56],
 ['迎风三旗','pin','flags',[5.1,8.1,13.27],[1.3,13.6,2.2],26],
 ['学院广场','gate','square',[9.0,1.88,24.75],[0,7.99,-3],61],
 ['红墙入口','gate','red',[232,13,2],[288,16,31],43],
 ['商街连桥','bridge','annex',[220,14,127],[333,10,119],54],
 ['跨街连廊','bridge','mallwalk',[205.4,11.02,85.6],[274,13.85,129],34],
 ['华为店前','door','stores',[246.5,11.02,116.7],[277,13,138],43],
 ['连廊分岔','air','fork',[203,55,88.5],[296,7.5,116],43],
 ['C5 接驳口','door','threshold',[87.6,11.03,-23.4],[69.4,11.3,-20.94],51],
 ...places
]
const ids=names=>names.split(' ').map(id=>spots.findIndex(spot=>spot[2]===id)).filter(i=>i>=0)
const groups=[
 ids('park dwalk skywalk mallwalk stores entry d5hall hall5301 c2 d3 joy flags bridge square court courtplan shops northplan tea lift ride'),
 ids('entry c52 tea lift teaplan liftfront teacorner teastairs backstair tearoom grand quanhui ride landing courtplan courtsteps vista northplan northside pingpong bars terrace skywalk threshold mallwalk aerial flags square bridge court shops c5 galbot galbot9 east circle hall5301 c7 assembly lecture studio c8 lounge posters meetup avenue field pitch sign c1 c2 c3'),
 ids('d5 d5hall d5stage d5gate d5water d5aisi d5court dwalk dair d1 d2 dglass d3 d3hall d3stage d4 d6 d7 d8 d9'),
 ids('stores mallwalk fork joy joycourt joystair joyupper sushiro bikes kkv southeast lawn ne sw red annex joyair'),
 ids('court courtplan courtsteps vista bridge dining library police harbor tims shops northplan northside terrace pool gym fitness salon printshop binghun d5stage d5court joycourt')
]
let group=1
function tabs(g,move=false){
 group=g
 for(let [i,b] of [...$('zones').children].entries()){
  b.classList.toggle('zoneOn',i===g);b.setAttribute('aria-pressed',String(i===g))
 }
 for(let [i,b] of [...nav.children].entries()){
  b.hidden=!groups[g].includes(i);b.style.order=groups[g].indexOf(i)
 }
 nav.scrollLeft=0
 if(move)jump(groups[g][0])
}
;[...$('zones').children].forEach((b,i)=>b.onclick=()=>tabs(i,true))
// WebGL cannot upload adjacent file:// images. Offline releases embed
// their panoramas as data URLs and remain fully navigable from disk.
if(location.protocol==='file:'&&window.pictures.entry?.startsWith('./'))window.pictures={}
const nav=$('spots')
spots.forEach(([n,k,hash],i)=>{
 const button=document.createElement('button');button.innerHTML=icon(k)+n;button.onclick=()=>jump(i);button.title=n;button.dataset.id=hash
 if(window.pictures[hash]){button.classList.add('hasPano');button.title+=' · 360° 光追全景'}
 nav.append(button)
})
nav.addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();nav.scrollBy({left:e.deltaY,behavior:'instant'})}
},{passive:false})
const view=renderer.domElement
$('stage').append(view)
let selected=0,yaw=0,pitch=0,targetFov=60,orbit=null,drag=null,mode=0,season=0,time=0,adaptive=1,running=false,paused=false,elapsed=0,started=false,moveStamp=0,transition=0,lastH=0
let walking=true,duo=new Map(),keys=new Set(),stick=[0,0],ascend=0,toastTimer,dirty=true
let pending=false
function display(q=true){
 if(pano.showing()){
  if(cam.near!==.105){cam.near=.105;cam.updateProjectionMatrix()}
  pano.render()
 }
 else {
  const near=clamp((pos.y-32)*.065,.105,14)
  if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}
  region(cam);draw(q)
 }
}
function toggleState(){
 const id=spots[selected]?.[2]
 $('renderMode').hidden=running||!window.pictures[id]
 $('renderMode').textContent=pending?'载入中…':pano.showing()?'360° 光追全景':'3D 自由漫游'
 $('renderMode').classList.toggle('enabled',pano.showing())
 $('renderMode').title=pano.showing()?'切换到自由漫游':'查看光线追踪全景'
}
function free(){
 if(!pano.showing()&&!pending)return
 pano.clear();pending=false;toggleState();dirty=true
}
function present(){
 const id=spots[selected]?.[2]
 if(!window.pictures[id]||time||season)return
 pending=true;toggleState()
 pano.enter(id).then(result=>{
  if(result){pending=false;dirty=true;toggleState()}
 }).catch(()=>{pending=false;toggleState();msg('全景加载失败，已使用实时漫游')})
}
$('renderMode').onclick=()=>{
 if(pano.showing()||pending)free()
 else{
  if(time||season){time=season=0;relight()}
  present()
 }
}
const pitchCap=PI*.49,pos=cam.position
cam.rotation.order='YXZ'
function orientation(){cam.rotation.set(pitch,yaw,0,'YXZ')}
function aspectFov(f){return f+clamp(1-cam.aspect,0,.6)*47}
function place(v,l,f){
 pos.fromArray(v)
 const d=new V(...l).sub(pos)
 yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
 targetFov=cam.fov=aspectFov(f);cam.updateProjectionMatrix();orientation()
}
// Keep both the door and the lift in the portrait frame. User zoom is
// relative to this framing, including across a change of orientation.
const minimumWidth={d3hall:.355,tea:.762,grand:.62,courtplan:.54,courtsteps:.83,northplan:.65,police:.7,vista:.68,teacorner:.64,teastairs:.62,shops:.62}
function framedFov(id,base){
 const width=minimumWidth[id]
 if(!width||cam.aspect>=1)return aspectFov(base)
 return Math.max(aspectFov(base),Math.min(121,2*Math.atan(width/cam.aspect)*180/PI))
}
function dimensions(){
 const spot=!running&&spots[selected]
 const before=spot&&framedFov(spot[2],spot[5])
 cam.aspect=innerWidth/innerHeight
 if(spot&&started&&before!==framedFov(spot[2],spot[5])){
  targetFov=cam.fov=clamp(targetFov+framedFov(spot[2],spot[5])-before,29,123)
 }
 cam.updateProjectionMatrix()
 const ratio=mode===1?Math.min(1,1200/innerWidth):mode===2?Math.min(devicePixelRatio,2,2750/innerWidth):Math.min(small?1.6:1.55,devicePixelRatio,2100/innerWidth)*adaptive
 renderer.setSize(Math.ceil(innerWidth*ratio),Math.ceil(innerHeight*ratio),false)
 dirty=true
}
function msg(s){
 clearTimeout(toastTimer);$('notice').textContent=s;$('notice').style.opacity=1
 toastTimer=setTimeout(()=>$('notice').style.opacity=0,1900)
}
function active(index){
 selected=index
 if(index>=0&&!groups[group].includes(index))tabs([4,1,2,3,0].find(n=>groups[n].includes(index)))
 toggleState()
 for(let [i,b] of [...nav.children].entries()){b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index))}
 if(index>=0){const b=nav.children[index];nav.scrollTo({left:b.offsetLeft-nav.offsetLeft-(nav.clientWidth-b.clientWidth)/2,behavior:'smooth'})}
}
function fade(fn,ms=195){
 let n=++transition;$('veil').style.opacity=1
 setTimeout(()=>{if(n!==transition)return;fn();dirty=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(n===transition)$('veil').style.opacity=0}))},ms)
}
function jump(i,animate=true){
 endTour();closePanels();keys.clear()
 function go(){
  const [name,kind,hash,p,t,f]=spots[i]
  free();active(i);place(p,t,f);walking=[0,2,3,4,5,8,11,12,13,14,17,20,23,24,26].includes(i)||i>=spots.length-places.length&&kind!=='air'
  if(i===0&&cam.aspect<.9)place(p,[.37,7,2],63)
  orbit=kind==='air'?{pt:new V(...t),r:pos.distanceTo(new V(...t)),min:hash==='field'?17:hash==='teaplan'?15:['courtsteps','vista'].includes(hash)?12:['courtplan','northplan'].includes(hash)?25:70}:null
  if(i===8&&cam.aspect<.9)place(p,t,66)
  if(i===19&&cam.aspect<.9)place(p,[1.09,13.45,2.32],clamp(2*Math.atan(.425/cam.aspect)*180/PI,48,100)-clamp(1-cam.aspect,0,.6)*47)
  if(cam.aspect<1&&hash==='tea')place(p,[88.21,6.5,11.93],f)
  if(cam.aspect<1&&minimumWidth[hash]){
   targetFov=cam.fov=framedFov(hash,f)
   cam.updateProjectionMatrix()
  }
  if(orbit&&cam.aspect<.9){orbit.r*=hash==='teaplan'?1.34:1.12;orbitCam()}
  try{history.replaceState(null,'','#'+hash)}catch{}
  present();dirty=true;updateUI()
 }
 if(animate)fade(go);else {transition++;$('veil').style.opacity=0;go()}
}
function orbitCam(){
 if(!orbit)return
 pitch=clamp(pitch,-1.52,-.13);orientation()
 pos.copy(orbit.pt).addScaledVector(cam.getWorldDirection(new V()),-orbit.r)
}
function look(x,y){
 if(running){
  if(alongBridge){
   swayYaw=clamp(swayYaw-x*.0036,-PI,PI)
   swayPitch=clamp(swayPitch-y*.0036,-1.4,1.4)
   moveStamp=performance.now()
   tour();dirty=true
  }
  return
 }
 yaw-=x*.003*cam.fov/60;pitch=clamp(pitch-y*.003*cam.fov/60,-pitchCap,pitchCap)
 if(orbit)orbitCam()
 dirty=true;moveStamp=performance.now()
}
function zoom(d){
 if(running)return
 if(orbit){orbit.r=clamp(orbit.r*Math.exp(d*.0011),orbit.min,780);orbitCam()}
 else targetFov=clamp(targetFov+d*.036,29,cam.aspect<1?123:99)
 dirty=true;moveStamp=performance.now()
}
function allowed(x,z){
 if(hit(x,z,pos.y))return false
 let current=ground(pos.x,pos.z,pos.y-1.69),next=ground(x,z,pos.y-1.69)
 if(walking&&Math.abs(current-next)>1.1)return false
 if(next>pos.y-.98)return false
 return true
}
function land(){
 free()
 orbit=null
 if(pos.x < -545||pos.x>552||pos.z < -330||pos.z>305||hit(pos.x,pos.z,1.7)||footprints.some(poly=>inside(poly,pos.x,pos.z))){msg('先移动到楼外空地');return}
 let h=ground(pos.x,pos.z,pos.y-1.69)
 pos.y=h+1.7;walking=true;dirty=true
}
function move(dt){
 let has=k=>keys.has(k)?1:0
 let f=has('w')+has('arrowup')-has('s')-has('arrowdown')-stick[1],r=has('d')+has('arrowright')-has('a')-has('arrowleft')+stick[0]
 let vert=has(' ')-has('shift')+ascend,turn=has('q')-has('e')
 if(!f&&!r&&!turn&&!vert){
  // Let the eye finish following a step even if the key was released
  // on the stair edge. Preserve the framing of fixed viewing positions.
  if(selected<0&&walking&&performance.now()-moveStamp<500){
   const y=ground(pos.x,pos.z,pos.y-1.69)+1.7
   if(Math.abs(y-pos.y)>.001&&Math.abs(y-pos.y)<1.1){
    pos.y=T.MathUtils.lerp(pos.y,y,1-Math.exp(-dt*21))
    dirty=true
   }
  }
  return
 }
 moveStamp=performance.now();dirty=true
 if(orbit&&turn&&!f&&!r&&!vert){yaw+=turn*dt;orbitCam();return}
 if(turn&&!f&&!r&&!vert&&pano.showing()){yaw+=turn*dt;return}
 free()
 if(orbit){
  if(pos.y>455)pos.y=455
 }
 orbit=null;if(selected!==-1)active(-1);yaw+=turn*dt*1.43
 const speed=(has('r')?3:1)*dt*(walking?4.1:5.3+Math.min(Math.max(pos.y,0)*.34,29)),len=Math.max(1,Math.hypot(f,r))
 const dx=(r*Math.cos(yaw)-f*Math.sin(yaw))*speed/len,dz=(-r*Math.sin(yaw)-f*Math.cos(yaw))*speed/len
 const edge=clamp((pos.y-28)*1.5,0,405)
 let x=clamp(pos.x+dx,-545-edge,552+edge),z=clamp(pos.z+dz,-330-edge,305+edge)
 if(allowed(x,pos.z))pos.x=x
 if(allowed(pos.x,z))pos.z=z
 let y=ground(pos.x,pos.z,pos.y-1.69)+1.7
 if(vert){
  walking=false
  let next=clamp(pos.y+vert*speed*.95,y,455)
  if(!hit(pos.x,pos.z,next))pos.y=next
  if(pos.y<=y+.002)walking=true
 }
 if(walking)pos.y=T.MathUtils.lerp(pos.y,y,1-Math.exp(-dt*21))
 else pos.y=Math.max(y,pos.y)
}
function closePanels(){
 for(let k of ['lightPanel','prefs','chart'])$(k).hidden=true
 for(let k of ['sun','settings','locate'])$(k).classList.remove('on')
}
const connectorStops=new Set(['threshold','tea','lift','teaplan','liftfront','backstair','tearoom','teacorner','teastairs','ride','grand','landing','pingpong','bars'])
function currentLayer(){
 const id=spots[selected]?.[2]
 if(pos.x>240){
  return pos.x<340&&pos.z>82&&pos.z<195&&pos.y<14?5:0
 }
 if(id?.startsWith('d5')||pos.x< -220&&pos.y<-.1)return 4
 if(['shops','terrace','northside','northplan'].includes(id))return 2
 if(['courtsteps','courtplan','vista','bridge'].includes(id))return 1
 if(connectorStops.has(id))return 3
 return pos.y<-.1?(pos.x>100?2:1):0
}
for(let [k,panel] of [['sun','lightPanel'],['settings','prefs'],['locate','chart']]){
 $(k).onclick=()=>{let show=$(panel).hidden;closePanels();$(panel).hidden=!show;$(k).classList.toggle('on',show)
  if(show&&panel==='chart'){
   $('chart').scrollTop=0
   layer(currentLayer())
  }
  dirty=true;updateUI()}
}
function markOptions(){
 $('hud').classList.toggle('daylight',time===0&&season===0)
 for(let [k,n] of [['times',time],['seasons',season],['quality',mode]])[...$(k).children].forEach((b,i)=>b.classList.toggle('active',i===n))
 $('lightName').textContent=['晴日','夕照','蓝调'][time]
}
function relight(){if(time||season)free();markOptions();light(time,season);if(running)preparePlaza();dirty=true}
for(let k of ['times','seasons','quality'])[...$(k).children].forEach((b,i)=>b.onclick=()=>{
 if(k==='times')time=i
 if(k==='seasons')season=i
 if(k==='quality'){mode=i;adaptive=1;dimensions();markOptions()}else relight()
})
$('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{msg('当前浏览器不支持全屏')}}
function hud(show){$('hud').hidden=!show;$('restore').hidden=show;closePanels()}
$('hide').onclick=()=>hud(false);$('restore').onclick=()=>hud(true)
$('save').onclick=()=>{
 display(true)
 const link=document.createElement('a');link.download='北京中关村学院-'+(spots[selected]?.[0]||'自由漫游')+'.png';link.href=view.toDataURL('image/png');link.click()
 closePanels()
}
window.addEventListener('resize',dimensions)
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target===query||e.isComposing)return
 let k=e.key.toLowerCase()
 if(e.target===seek&&k.startsWith('arrow'))return
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 if(k==='escape'){endTour();hud(true);return}
 if(e.repeat)return
 if(k==='h')hud($('hud').hidden)
 if(k==='l'){time=(time+1)%3;relight()}
 if(k==='f'&&!running){
  if(document.pointerLockElement)document.exitPointerLock()
  else {try{view.requestPointerLock()?.catch(()=>msg('按住画面拖动环视'))}catch{msg('按住画面拖动环视')}}
 }
 if(k==='g'&&!running)land()
 if(k===' '&&running){pause();return}
 if('123456789'.includes(k)&&k.length===1)jump(+k-1)
 keys.add(k)
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.onblur=()=>{keys.clear();ascend=0;stick=[0,0];drag=null;duo.clear()}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===view)look(e.movementX,e.movementY)})
view.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY)},{passive:false})
function pinch(){const [a,b]=duo.values();return Math.hypot(a.x-b.x,a.y-b.y)}
let gap=0
view.onpointerdown=e=>{
 closePanels();view.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY};duo.set(e.pointerId,drag)
 if(duo.size===2)gap=pinch()
}
view.onpointermove=e=>{
 if(!duo.has(e.pointerId)||document.pointerLockElement)return
 let p={x:e.clientX,y:e.clientY},q=duo.get(e.pointerId)
 duo.set(e.pointerId,p)
 if(duo.size===2){let d=pinch();zoom(3*(gap-d));gap=d}
 else if(duo.size===1)look(p.x-q.x,p.y-q.y)
}
view.onpointerup=view.onpointercancel=e=>duo.delete(e.pointerId)
const pad=$('stick')
function deflect(e){
 let a=pad.getBoundingClientRect(),x=e.clientX-a.x-a.width/2,y=e.clientY-a.y-a.height/2,d=Math.max(28,Math.hypot(x,y))
 stick=[x/d,y/d];pad.firstElementChild.style.transform='translate('+stick[0]*28+'px,'+stick[1]*28+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);deflect(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))deflect(e)}
pad.onlostpointercapture=()=>{stick=[0,0];pad.firstElementChild.style.transform=''}
for(let id of ['up','down']){
 let b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);ascend=id==='up'?1:-1}
 b.onlostpointercapture=()=>ascend=0
}
const scale=1.1,mx=x=>608+x*scale,mz=z=>358+z*scale
function inside(poly,x,z){
 let result=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)result=!result
 }
 return result
}
const listed=spots.flatMap((s,i)=>window.pictures[s[2]]?[i]:[])
let floor=0,pickRoom
const localResults=[
 [],
 ids('court courtsteps ride harbor police tims dining library bridge courtplan'),
 ids('shops terrace northside gym pool salon printshop binghun fitness northplan'),
 ids('tea lift teaplan teacorner tearoom teastairs landing grand ride threshold bars pingpong'),
 ids('d5hall d5stage d5water d5gate d5court d5aisi d5'),
 ids('joycourt joystair joyupper sushiro bikes kkv stores')
]
const query=$('query'),results=$('results')
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9一-龥]/g,'')
function search(){
 const value=normalize(query.value)
 const order=[...new Set([...(value?[]:localResults[floor]),...groups[4],...groups[1],...groups[2],...groups[3],...groups[0]])]
 const rank=([name,,id,,,,note='',aliases=''])=>{
  if(!value||normalize(name).includes(value)||id===value)return 0
  if(normalize(aliases).includes(value))return 1
  return normalize(note).includes(value)?2:3
 }
 const matched=order.filter(i=>rank(spots[i])<3).sort((a,b)=>rank(spots[a])-rank(spots[b]))
 $('count').textContent=matched.length+' 处'
 results.replaceChildren()
 for(const i of matched){
  const [name,,id,,,,note]=spots[i],item=document.createElement('button')
  const title=document.createElement('span'),detail=document.createElement('small')
  title.textContent=name
  detail.textContent=(note||(['全园','C 区','D 区','大悦城','下沉层'][[1,2,3,4,0].find(n=>groups[n].includes(i))]))+(window.pictures[id]?' · 360°':'')
  item.append(title,detail);item.dataset.place=id
  item.onclick=()=>jump(i)
  results.append(item)
 }
 if(!matched.length)results.textContent='没有匹配的地点，试试楼号或店名'
 results.scrollTop=0
}
query.oninput=search
query.onfocus=()=>keys.clear()
query.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Enter')results.firstElementChild?.click()
 if(e.key==='Escape'){e.preventDefault();closePanels();$('locate').focus()}
}
search()
function layer(n){
 const changed=floor!==n
 floor=n
 if(changed&&!query.value)search()
 for(const [i,b] of [...$('layers').children].entries()){
  b.classList.toggle('active',i===n)
  b.setAttribute('aria-pressed',String(i===n))
 }
 $('mapHelp').textContent=['点绿圈看全景，点空地移动','点名称进入 · 图书馆楼层估测','点名称进入 · 铺位估测','点名称查看 · 虚线为桥下','点名称查看 · 虚线为上层跨桥','虚线为上层连廊 · 位置估测'][n]
 map()
}
;[...$('layers').children].forEach((b,i)=>b.onclick=()=>{
 layer(i)
 $('plan').scrollIntoView({block:'nearest'})
})
const mapBuildings=[
 ['C1',219,-86,'c1'],['C2',142,-116,'c2'],['C3',146,-24,'c3'],
 ['C4',84,15,'tea'],['C5',40,-21,'c5'],['C6',61,-64.2,'quanhui'],
 ['C7',25,-92,'c7'],['C8',-46,-88,'c8'],['C9',-40,-21,'c52'],
 ['D1',-211,-38,'d1'],['D2',-224,-116,'d2'],['D3',-307,-186,'d3'],
 ['D4',-369,-173,'d4'],['D5',-312,-100,'d5'],['D6',-278,-21,'d6'],
 ['D7',-345,-5,'d7'],['D8',-390,-76,'d8'],['D9',-428,-126,'d9']
]
function map(){
 const c=$('plan').getContext('2d')
 c.shadowBlur=0;c.fillStyle='#203548';c.fillRect(0,0,1220,720)
 c.strokeStyle='#9dcecf28';c.lineWidth=2
 for(let i=0;i<1220;i+=55){c.beginPath();c.moveTo(i,0);c.lineTo(i,720);c.moveTo(0,i);c.lineTo(1220,i);c.stroke()}
 c.lineCap='round';c.lineJoin='round'
 if(floor){pickRoom=floorPlan(c,floor,pos,yaw,spots[selected]?.[2]);return}
 // Hongfengqu (宏丰渠) canal ribbon along the West flank of Zone D & Zone C.
 c.beginPath()
 for(let [x,z] of [[-520,-282],[-310,-268],[-135,-236],[-45,-222],[45,-214],[130,-208],[295,-190]])c.lineTo(mx(x),mz(z))
 c.lineWidth=14;c.strokeStyle='#274e5c';c.stroke()
 c.lineWidth=7;c.strokeStyle='#3f7989';c.stroke()
 for(let line of [...avenues.map(run=>run.route), ...roads]){
  c.beginPath();for(let [x,z] of line)c.lineTo(mx(x),mz(z))
  c.lineWidth=11;c.strokeStyle='#3d5567';c.stroke()
 }
 c.fillStyle='#152937'
 for(const region of [...voids,northVoid,...dVoids,joyVoid]){
  c.beginPath();for(let [x,z] of region)c.lineTo(mx(x),mz(z));c.closePath();c.fill()
 }
 for(let pts of footprints){
  const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length,cz=pts.reduce((s,p)=>s+p[1],0)/pts.length
  const offCampus=(cz>68&&cx<235)||cx<-520
  c.beginPath();for(let [x,z] of pts)c.lineTo(mx(x),mz(z))
  c.closePath();c.fillStyle=offCampus?'#3a5366':'#89aec0';c.fill()
  if(!offCampus){c.strokeStyle='#b6dae855';c.lineWidth=1.4;c.stroke()}
 }
 for(let p of paths){
  c.save();c.translate(mx(p.x),mz(p.z));c.rotate(Math.atan2(p.s,p.c));c.fillStyle=p.y>0?'#e1af74':'#a1cec0';c.fillRect(-p.w*scale,-p.d*scale,p.w*2*scale,p.d*2*scale);c.restore()
 }
 c.beginPath()
 for(const {p:[x,z]} of promenade[0].rows)c.lineTo(mx(x),mz(z))
 const [[endX,,endZ]]=deckView(1)
 c.lineTo(mx(endX),mz(endZ))
 c.lineWidth=12;c.strokeStyle='#a46932';c.stroke()
 c.lineWidth=7;c.strokeStyle='#ffcb84';c.stroke()
 for(let i of listed){
  let [x,,z]=spots[i][3]
  c.fillStyle=i===selected?'#d1ffa8':'#213947';c.strokeStyle='#c6ffc4';c.lineWidth=2.6
  c.beginPath();c.arc(mx(x),mz(z),8,0,tau);c.fill();c.stroke()
 }
 // Crisp pill badges for all 18 campus buildings (C1–C9 & D1–D9).
 c.textAlign='center';c.textBaseline='middle';c.font='700 20px system-ui'
 const activeId=spots[selected]?.[2]
 for(const [labelText,bx,bz,spotId] of mapBuildings){
  const px=mx(bx),pz=mz(bz),isOn=activeId===spotId
  const pw=labelText.length>2?27:21,ph=13
  c.fillStyle=isOn?'#baf4cc':'#0e2333e8'
  c.strokeStyle=isOn?'#ffffff':'#8cc4dad0';c.lineWidth=1.8
  c.beginPath();c.roundRect(px-pw,pz-ph,pw*2,ph*2,8);c.fill();c.stroke()
  c.fillStyle=isOn?'#102c3a':'#f6fbff'
  c.fillText(labelText,px,pz+1)
 }
 // District & landmark headers in warm gold.
 c.shadowColor='#0c1b29';c.shadowBlur=6;c.font='700 28px system-ui';c.fillStyle='#f7d8a6'
 for(const [s,x,z] of [['D 区 · 19号院',-318,-256],['C 区 · 17号院',78,-192],['海淀大悦城',366,128]]){
  c.fillText(s,mx(x),mz(z))
 }
 c.font='600 20px system-ui';c.fillStyle='#86c4d4'
 c.fillText('宏丰渠',mx(-38),mz(-222))
 c.fillStyle='#9db8c9'
 c.fillText('大牛房二环路',mx(-85),mz(69))
 c.shadowBlur=0
 // Top-right North Compass Rose.
 c.save();c.translate(1156,56)
 c.fillStyle='#102434dc';c.strokeStyle='#7eb0c488';c.lineWidth=2
 c.beginPath();c.arc(0,0,32,0,tau);c.fill();c.stroke()
 c.save();c.rotate(Math.atan2(-.34,.94)+PI/2)
 c.fillStyle='#f06449';c.beginPath();c.moveTo(0,-22);c.lineTo(6,0);c.lineTo(-6,0);c.closePath();c.fill()
 c.fillStyle='#9ec0d0';c.beginPath();c.moveTo(0,18);c.lineTo(5,0);c.lineTo(-5,0);c.closePath();c.fill()
 c.restore()
 c.font='800 16px system-ui';c.fillStyle='#fff4e2';c.fillText('N',21,-14)
 c.restore();c.textBaseline='alphabetic'
 c.save();c.translate(clamp(mx(pos.x),12,1208),clamp(mz(pos.z),12,708));c.rotate(-yaw)
 c.fillStyle='#c6ffc461';c.beginPath();c.moveTo(0,0);c.lineTo(-27,-47);c.lineTo(27,-47);c.closePath();c.fill()
 c.fillStyle='#b6ffac';c.beginPath();c.arc(0,0,8,0,tau);c.fill();c.restore()
}
$('plan').onclick=e=>{
 let r=e.currentTarget.getBoundingClientRect(),x=((e.clientX-r.x)*1220/r.width-608)/scale,z=((e.clientY-r.y)*720/r.height-358)/scale
 if(floor){
  const id=pickRoom(mx(x),mz(z))
  const index=spots.findIndex(s=>s[2]===id)
  if(index>=0)jump(index)
  return
 }
 let closest=-1,min=small?32:18
 for(let i of listed){
  const [u,,v]=spots[i][3],d=Math.hypot(x-u,z-v)
  if(d<min){closest=i;min=d}
 }
 if(closest>=0){jump(closest);return}
 if(x < -545||x>552||z < -330||z>305||hit(x,z,1.7)||footprints.some(poly=>inside(poly,x,z))){msg('请选择楼外空地');return}
 endTour();free();orbit=null;active(-1)
 fade(()=>{pos.set(x,ground(x,z)+1.7,z);pitch=.035;walking=true;dirty=true});closePanels()
}
function updateUI(){
 $('where').textContent=running?(alongBridge?'沿桥漫游':'自动导览'):spots[selected]?.[0]||(walking?'步行':'飞行')
 const label=spots[selected]?.[6]||''
 $('level').textContent=(!running&&/估测|示意|推算/.test(label))?label:pos.y.toFixed(1)+' m'
 if(!$('chart').hidden)map()
}
const takes=[
 ['C5 双翼',[-53,75,124],[65,64,101],[0,3,-30],[0,5,-24],54,9],
 ['学院入口',[10,2.8,24],[-3,1.9,18.5],[0,6.7,-1],[0,5,-2],68,8],
 ['格栅长廊',[7.85,2.75,5],[5.31,3.2,-24],[4,6,-19],[-2,6,-43],73,9],
 ['C5 下沉广场',[26,9.12,-45.08],[5,3.04,-49.06],[-10,-1.2,-54.4],[-10,-2.08,-54.4],54,7],
 ['彩绘连桥',[-9.05,1.7,-63],[-9.05,2.7,-44],[-6,5,-37],[4,7,-21],69,8],
 ['跨街连廊',[165,11.03,54.3],[228,11.03,102.5],[270,11.6,134.65],[270,11.6,134.65],58,8],
 ['桥下茶舍',[102.337,1.76,20.213],[92.181,1.765,15.53],[87.984,5.75,12.567],[87.69,4.75,14.61],65,8],
 ['玻璃电梯与天井',[92.181,1.765,15.53],[92.8,1.78,14.8],[95.66,5.23,10.24],[94.76,12.05,14.15],86,7],
 ['C2 北庭',[75,16,-60],[83,12.3,-66],[110,7,-96],[120,8,-92],58,7],
 ['D 区鸟瞰',[-466,137,31],[-378,124,58],[-312,1,-108],[-302,1,-108],56,9],
 ['D5 玻璃中庭',[-359.52,1.85,-59.89],[-350,2.4,-67],[-331.19,8.2,-79.11],[-330,8.3,-79],62,8],
 ['D3 楼前广场',[-293,2.2,-140],[-282.2,3.6,-153],[-282.21,7.6,-169.67],[-277,7.6,-169.67],66,7],
 ['海淀大悦城',[543,15,107],[510,3.3,113],[457,15,117],[459,14,117],55,8],
 ['双区全景',[-93,224,246],[-97,305,342],[-108,2,-81],[-107,0,-78],44,10]
]
const duration=takes.reduce((s,t)=>s+t[6],0)
let alongBridge=false,swayYaw=0,swayPitch=0,pace=4
const walkDuration=132
const chapters=[
 [0,'D9 西南端'],[.175,'D3 弯道'],[.28,'D5 岔口'],[.39,'两区连桥'],
 [.47,'C 区北段'],[.62,'C2 北庭'],[.72,'C5 接驳口'],[.81,'东侧分岔'],
 [.86,'跨街连廊'],[.967,'大悦城二层']
]
const seek=$('seek')
function showProgress(f,name){
 const value=Math.round(f*10000)
 if(!scrubbing)seek.value=value
 seek.style.setProperty('--progress',value/100+'%')
 const label=name+' '+Math.round(f*100)+'%'
 if(seek.getAttribute('aria-valuetext')!==label)seek.setAttribute('aria-valuetext',label)
 if($('sceneName').textContent!==name)$('sceneName').textContent=name
}
function tour(){
 if(alongBridge){
  const f=clamp(elapsed/walkDuration,0,1)
  const [eye,aim]=deckView(f)
  place(eye,aim,63)
  yaw+=swayYaw;pitch+=swayPitch;orientation()
  const chapter=chapters.filter(c=>c[0]<=f).at(-1)
  showProgress(f,chapter[1]+'　→　'+(chapter===chapters.at(-1)?'华为店前':'海淀大悦城'))
  $('veil').style.opacity=0
  if(f>=1&&!scrubbing)endTour()
  return
 }
 let t=elapsed
 for(let j=0;j<takes.length;j++){
  let [name,a,b,c,d,f,sec]=takes[j]
  if(t>sec){t-=sec;continue}
  let v=t/sec,s=.33*v+.67*v*v*(3-2*v),lerp=(u,w)=>u.map((p,i)=>p+(w[i]-p)*s)
  place(lerp(a,b),lerp(c,d),f)
  $('veil').style.opacity=paused||scrubbing?0:clamp(1-Math.min(t,sec-t)/.55,0,1)
  showProgress(elapsed/duration,String(j+1).padStart(2,'0')+'   /   '+takes.length+'　'+name)
  break
 }
 if(elapsed>duration){endTour();jump(0,false)}
}
function pause(){
 paused=!paused;$('pause').innerHTML=icon(paused?'play':'pause')
 if(paused)$('veil').style.opacity=0
}
let scrubbing=false
seek.onpointerdown=e=>{seek.setPointerCapture(e.pointerId);scrubbing=true}
seek.onlostpointercapture=()=>{scrubbing=false}
seek.oninput=()=>{
 elapsed=(alongBridge?walkDuration:duration)*seek.valueAsNumber/10000
 tour();dirty=true
}
for(let b of $('stops').children)b.onclick=()=>{
 swayYaw=swayPitch=0;elapsed=+b.dataset.start*walkDuration;tour();dirty=true
}
function endTour(){
 if(!running)return
 running=paused=scrubbing=false;$('timeline').hidden=true;nav.parentNode.hidden=false;$('hud').classList.remove('tour')
 $('veil').style.opacity=0;$('veil').style.transition='';walking=alongBridge;dirty=true
 if(alongBridge){
  try{history.replaceState(null,'','#'+(elapsed>=walkDuration?'stores':elapsed>walkDuration*.86?'mallwalk':elapsed>walkDuration*.43?'skywalk':'dwalk'))}catch{}
 }
 alongBridge=false
}
function startTour(bridge=false,offset=0){
 free();closePanels();transition++;keys.clear();preparePlaza()
 running=true;paused=scrubbing=false;elapsed=offset*walkDuration;alongBridge=bridge;active(-1);orbit=null
 if(bridge){
  try{history.replaceState(null,'','#'+(offset?'c5route':'skyroute'))}catch{}
 }
 swayYaw=swayPitch=0
 $('stops').hidden=$('pace').hidden=!bridge
 $('pause').innerHTML=icon('pause');$('timeline').hidden=false;nav.parentNode.hidden=true;$('hud').classList.add('tour')
 $('help').style.opacity=0;$('veil').style.transition='none';$('veil').style.opacity=1
 tour();dirty=true
}
$('pace').onclick=()=>{
 pace=pace===1?4:pace/2
 $('pace').textContent=pace+'×'
 $('pace').setAttribute('aria-label','漫游速度 '+pace+' 倍，点击切换')
}
$('play').onclick=()=>startTour()
$('walkTour').onclick=()=>startTour(true)
$('exit').onclick=endTour;$('pause').onclick=pause
const flagCentre=new V(0,12,2)
let animations,last=0,windAt=0,tally=0,ticks=0,slow=0,fast=0,nextIdleFrame=0
function frame(stamp){
 requestAnimationFrame(frame)
 let actual=last?(stamp-last)*.001:0,dt=Math.min(actual,.05)||.016;last=stamp
 if(running){
  if(!paused&&!scrubbing){
   if(alongBridge&&!duo.size&&stamp-moveStamp>1150){
    swayYaw*=Math.exp(-dt*3.5);swayPitch*=Math.exp(-dt*3.5)
   }
   elapsed+=dt*(alongBridge?pace/4:1)
   tour();dirty=true
  }
 }else move(dt)
 const moving=running&&!paused||stamp-moveStamp<225
 if(Math.abs(targetFov-cam.fov)>.035){cam.fov+=(targetFov-cam.fov)*(1-Math.exp(-dt*16));cam.updateProjectionMatrix();dirty=true}
 const idle=!dirty&&!moving
 if(idle&&stamp<nextIdleFrame)return
 orientation()
 const {cloth,treads}=animations(cam,pano.showing(),pano.liveCloth(),idle)
 const flagsDistance=pos.distanceToSquared(flagCentre)
 const live=cloth&&(pano.showing()||flagsDistance<4900)||treads
 // Finish one full-quality frame after movement, then sleep on a still view.
 // Keep fractional time for visible animations. Input always bypasses the cap.
 const interval=1000/42
 nextIdleFrame=idle?(live?Math.max(stamp-interval,nextIdleFrame)+interval:Infinity):stamp+interval
 if(cloth&&stamp-windAt>15&&(flagsDistance<22500||running)){wind(stamp*.001);windAt=stamp}
 if(treads)escalator(stamp*.001)
 display(mode===2||(mode===0&&(!small||!moving)&&adaptive>.64))
 if(stamp-lastH>95||dirty&&!moving){updateUI();lastH=stamp}
 dirty=false

 if(moving&&actual>0&&actual<.25&&!scrubbing&&!pano.showing()){
  tally+=actual;ticks++
  if(tally>.85){
   let fps=Math.round(ticks/tally)
   $('meter').textContent=fps+' FPS　'+view.width+' × '+view.height
   slow=fps<42?slow+1:0
   fast=fps>=55?fast+1:0
   if(!mode&&adaptive>.6&&slow>=2){
    adaptive=Math.max(.59,adaptive*.81);dimensions();slow=0
   }else if(!mode&&adaptive<1&&fast>=5){
    adaptive=Math.min(1,adaptive+.065);dimensions();fast=0
   }
   ticks=0;tally=0
  }
 }
}
async function start(){
 await Promise.all([loadMarks(),surfacesReady])
 $('wordmark').src=marks.academy.src
 dimensions();materials(leafMap());campus();district();finish();bakeCourts(model)
 animations=prepareViewer(model,renderer.getContext())
 tabs(1)
 function navigate(animate){
  const hash=location.hash==='#c9'?'c52':location.hash.slice(1)
  if(hash==='skyroute'||hash==='c5route')startTour(true,hash==='c5route'?.726:0)
  else jump(Math.max(0,spots.findIndex(p=>p[2]===hash)),animate)
 }
 navigate(false);started=true;relight();display(!small)
 window.addEventListener('hashchange',()=>navigate(true))
 $('loading').style.opacity=0
 setTimeout(()=>$('loading')?.remove(),550)
 setTimeout(()=>$('help').style.opacity=0,7500)
 requestAnimationFrame(frame)
}
requestAnimationFrame(()=>requestAnimationFrame(()=>start().catch(e=>{console.error(e);$('state').textContent='无法建立场景，请检查 WebGL 2 和硬件加速'})))
