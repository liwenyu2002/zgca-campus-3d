import {avenues,atRoad} from './streetGrid.js'
import {joyVoid} from './joyPlan.js'
import {dVoids} from './dPlan.js'
import {roads} from './approach.js'
import {voids} from './courtPlan.js'
import {northVoid} from './lowerNorth.js'
import {canalAxis} from './canalPlan.js'
import {footprints,paths,PI,tau} from './geometry.js'
import {promenade,deckView} from './highline.js'
import {mapBuildings,panoramaGroups,scale,mx,mz} from './mapLayout.js'

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))

// Construct the static bitmap lazily, after the campus has been built.
// Only the live heading and the selected buttons change during a walk.
function baseMap(){
 const bitmap=document.createElement('canvas')
 bitmap.width=1220;bitmap.height=720
 const c=bitmap.getContext('2d')
 c.shadowBlur=0;c.fillStyle='#203548';c.fillRect(0,0,1220,720)
 c.strokeStyle='#9dcecf28';c.lineWidth=2
 for(let i=0;i<1220;i+=55){c.beginPath();c.moveTo(i,0);c.lineTo(i,720);c.moveTo(0,i);c.lineTo(1220,i);c.stroke()}
 c.lineCap='round';c.lineJoin='round'
 // Hongfengqu (宏丰渠) canal ribbon along the West flank of Zone D & Zone C.
 c.beginPath()
 for(let [x,z] of canalAxis)c.lineTo(mx(x),mz(z))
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

 for(const [,x,z,,u,v] of mapBuildings){
  const a=mx(x),b=mz(z)
  c.beginPath();c.moveTo(a,b);c.lineTo(u,v)
  c.strokeStyle='#122738c0';c.lineWidth=6;c.stroke()
  c.strokeStyle='#cce7ef';c.lineWidth=2.4;c.stroke()
  c.fillStyle='#122738';c.beginPath();c.arc(a,b,5,0,tau);c.fill();c.stroke()
 }
 c.textAlign='center';c.textBaseline='middle'
 function label(text,x,y,color,size,angle=0){
  c.save();c.translate(x,y);c.rotate(angle)
  c.font='650 '+size+'px system-ui';c.lineWidth=10;c.strokeStyle='#1b3142'
  c.strokeText(text,0,0);c.fillStyle=color;c.fillText(text,0,0);c.restore()
 }
 label('D 区 · 19号院',264,530,'#f7d8a6',34)
 label('C 区 · 17号院',630,553,'#f7d8a6',34)
 label('海淀大悦城',1035,370,'#f7d8a6',34)
 const [cx,cz]=canalAxis[6],[rx,rz,angle]=atRoad(avenues[1],160)
 label('宏丰渠',mx(cx),mz(cz),'#99ddec',29)
 label('大牛房二环路',mx(rx),mz(rz),'#b3cbd8',25,angle)
 // Top-right North Compass Rose.
 c.save();c.translate(1156,56)
 c.fillStyle='#102434dc';c.strokeStyle='#7eb0c488';c.lineWidth=2
 c.beginPath();c.arc(0,0,32,0,tau);c.fill();c.stroke()
 c.save();c.rotate(Math.atan2(-.34,.94)+PI/2)
 c.fillStyle='#f06449';c.beginPath();c.moveTo(0,-22);c.lineTo(6,0);c.lineTo(-6,0);c.closePath();c.fill()
 c.fillStyle='#9ec0d0';c.beginPath();c.moveTo(0,18);c.lineTo(5,0);c.lineTo(-5,0);c.closePath();c.fill()
 c.restore()
 c.font='800 20px system-ui';c.fillStyle='#fff4e2';c.fillText('N',21,-14)
 c.restore();c.textBaseline='alphabetic'
 return bitmap
}

// Touch devices use native scrolling. A mouse drag on a magnified map
// must not select whatever happens to be under the pointer on release.
function enableDrag(viewport){
 let start,dragged=false
 viewport.addEventListener('pointerdown',e=>{
  dragged=false
  if(e.pointerType!=='mouse'||e.button!==0||viewport.scrollWidth<=viewport.clientWidth)return
  start={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop}
 })
 viewport.addEventListener('pointermove',e=>{
  if(!start||!(e.buttons&1))return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  if(!dragged&&Math.hypot(dx,dy)<4)return
  if(!dragged)viewport.setPointerCapture(e.pointerId)
  dragged=true
  viewport.scrollTo(start.left-dx,start.top-dy)
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(event,()=>{start=null})
 viewport.addEventListener('click',e=>{
  if(dragged&&e.detail){e.preventDefault();e.stopPropagation()}
  dragged=false
 },true)
}

export function createOverview(spots,jump,pos){
 const $=id=>document.getElementById(id)
 const viewport=$('planViewport'),sheet=$('planSheet'),zoom=$('mapZoom')
 const pins=$('mapPins'),choices=$('mapChoices'),views=$('mapViews')
 const byId=new Map(spots.map((s,i)=>[s[2],i]))
 const targets=[]
 let opener,base,highlight,expanded=false
 function pin(x,y,ids,text,title){
  const b=document.createElement('button')
  b.style.left=x/1220*100+'%';b.style.top=y/720*100+'%'
  b.title=title;b.setAttribute('aria-label',title)
  b.textContent=text
  pins.append(b)
  targets.push([b,ids])
  return b
 }
 for(const [code,,,id,x,y] of mapBuildings){
  const i=byId.get(id),name=spots[i][0]
  const b=pin(x,y,[id],code,name.startsWith(code)?name:code+' · '+name)
  b.dataset.building=code;b.dataset.place=id
  b.onclick=()=>jump(i)
 }
 function dismiss(restoreFocus=true){
  if(!opener)return false
  choices.hidden=true;viewport.inert=false
  opener.setAttribute('aria-expanded','false')
  if(restoreFocus)opener.focus({preventScroll:true})
  opener=null
  return true
 }
 $('mapBack').onclick=()=>dismiss()
 for(const [name,x,y,list] of panoramaGroups){
  const ids=list.split(' ').filter(id=>window.pictures[id])
  if(!ids.length)continue
  const multi=ids.length>1
  const title=multi?name+' · '+ids.length+' 个全景':spots[byId.get(ids[0])][0]+' · 360°'
  const b=pin(x,y,ids,ids.length,title)
  b.dataset.views=ids.join(' ')
  if(!multi){b.onclick=()=>jump(byId.get(ids[0]));continue}
  b.setAttribute('aria-controls','mapChoices');b.setAttribute('aria-expanded','false')
  b.onclick=()=>{
   opener=b;b.setAttribute('aria-expanded','true')
   $('mapTitle').textContent=name+' · '+ids.length+' 处'
   views.replaceChildren()
   for(const id of ids){
    const i=byId.get(id),item=document.createElement('button')
    item.dataset.place=id;item.textContent=spots[i][0]
    if(id===highlight)item.setAttribute('aria-current','location')
    item.onclick=()=>jump(i)
    views.append(item)
   }
   choices.hidden=false;viewport.inert=true;views.scrollTop=0
   views.firstElementChild.focus({preventScroll:true})
  }
 }
 enableDrag(viewport)
 function magnify(on){
  if(on===expanded)return
  expanded=on
  zoom.textContent=on?'还原':'放大'
  $('mapHelp').textContent=on?'拖动地图 · 点空地步行':'楼号直达 · 点空地步行'
  zoom.setAttribute('aria-pressed',String(on))
  sheet.classList.toggle('magnified',on)
  if(on)viewport.scrollTo(
   mx(pos.x)/1220*sheet.offsetWidth-viewport.clientWidth/2,
   mz(pos.z)/720*sheet.offsetHeight-viewport.clientHeight/2)
  else viewport.scrollTo(0,0)
 }
 zoom.onclick=()=>{dismiss(false);magnify(!expanded)}
 function reset(){dismiss(false);magnify(false)}
 function setVisible(show){
  reset()
  $('mapLegend').hidden=pins.hidden=zoom.hidden=!show
 }
 function draw(c,id,yaw){
  if(!base)base=baseMap()
  c.drawImage(base,0,0)
  if(highlight!==id){
   highlight=id
   for(const [b,ids] of targets){
    if(ids.includes(id))b.setAttribute('aria-current','location')
    else b.removeAttribute('aria-current')
   }
  }
  c.save();c.translate(clamp(mx(pos.x),12,1208),clamp(mz(pos.z),12,708));c.rotate(-yaw)
  c.fillStyle='#fbe2a985';c.beginPath();c.moveTo(0,0);c.lineTo(-27,-47);c.lineTo(27,-47);c.closePath();c.fill()
  c.fillStyle='#ffd98d';c.strokeStyle='#1a2b39';c.lineWidth=4
  c.beginPath();c.arc(0,0,10,0,tau);c.fill();c.stroke();c.restore()
 }
 return {draw,dismiss,reset,setVisible}
}
