import {test} from 'node:test'
import assert from 'node:assert/strict'
import './setup.mjs'
import {batches,mats,decals} from '../src/geometry.js'
import {places} from '../src/places.js'
import {buildingViews,mapBuildings,panoramaGroups,mx,mz,toGround} from '../src/mapLayout.js'

test('All 18 building shortcuts have a unique destination, including C4, C6 and C9',()=>{
 const codes=['C','D'].flatMap(zone=>Array.from({length:9},(_,i)=>zone+(i+1)))
 assert.deepEqual(mapBuildings.map(([code])=>code).sort(),codes)
 assert.equal(new Set(buildingViews.values()).size,18)
 for(const code of codes){
  const key=code.toLowerCase()
  assert.equal(buildingViews.get(key),({c4:'tea',c9:'c52'})[key]??key)
 }
})

test('The C6 leader and camera both point at the actual skywalk address plaque',()=>{
 const plaque=decals.find(k=>mats[k].map.image.texts.join(' ')==='大牛房二环路 17 号 院 6')
 assert.ok(plaque)
 const {p}=batches.get('Skywalk · main|'+plaque)
 const center=[0,1,2].map(i=>(p[i]+p[i+3]+p[i+6]+p[i+9])/4)
 const [,x,z,id]=mapBuildings.find(([code])=>code==='C6')
 const [,,,eye,aim]=places.find(place=>place[2]===id)
 assert.ok(Math.hypot(center[0]-x,center[2]-z)<.01)
 assert.ok(Math.hypot(...aim.map((n,i)=>n-center[i]))<.01)
 assert.ok(eye[1]<center[1])
})

test('Overview buttons have disjoint hit areas and leave the building pointers visible',()=>{
 // Half extents in the chart coordinate system, rounded up from the CSS percentages.
 const buttons=[
  ...mapBuildings.map(([name,,,,x,y])=>[name,x,y,41,31]),
  ...panoramaGroups.map(([name,x,y])=>[name,x,y,29,29])
 ]
 for(const [i,[name,x,y,w,h]] of buttons.entries()){
  assert.ok(x>w&&x+w<1220&&y>h&&y+h<720,name)
  for(const [other,a,b,u,v] of buttons.slice(i+1)){
   assert.ok(Math.abs(x-a)>w+u||Math.abs(y-b)>h+v,name+' overlaps '+other)
  }
  for(const [code,a,b] of mapBuildings){
   const dx=Math.abs(x-mx(a)),dy=Math.abs(y-mz(b))
   const clear=w===h?Math.hypot(dx,dy)>w+5:dx>w+5||dy>h+5
   assert.ok(clear,name+' hides '+code)
  }
 }
})

test('Ground clicks reverse the model projection without snapping to a nearby panorama',()=>{
 for(const [x,z] of [[-132,125],[0,0],[21.8,-5.2],[553,-276],[-481.3,-296]]){
  const [a,b]=toGround(mx(x),mz(z))
  assert.ok(Math.hypot(x-a,z-b)<1e-10)
 }
})
