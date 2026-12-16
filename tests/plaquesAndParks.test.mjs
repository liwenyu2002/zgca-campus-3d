import {test} from 'node:test'
import assert from 'node:assert/strict'
import './setup.mjs'
import {batches,mats} from '../src/geometry.js'

function batchCenter(b){
 let x=0,y=0,z=0,n=b.p.length/3
 for(let i=0;i<b.p.length;i+=3){x+=b.p[i];y+=b.p[i+1];z+=b.p[i+2]}
 return [x/n,y/n,z/n]
}

test('C5 and C9 front facades carry matching municipal 17号院 5 and 9 plaques',()=>{
 let has5=false,has9=false
 for(const [,b] of batches){
  if(!b.k.startsWith('decal'))continue
  const texts=mats[b.k]?.map?.image?.texts??[]
  if(!texts.includes('17 号 院'))continue
  if(b.part==='C5-1'&&texts.includes('5'))has5=true
  if(b.part==='C9'&&texts.includes('9'))has9=true
 }
 assert.ok(has5,'Missing 17号院 5 plaque on C5-1')
 assert.ok(has9,'Missing 17号院 9 plaque on C9')
})

test('Skywalk "17号院 6" plaque North of C7 is mounted flush on the girder fascia below deck level',()=>{
 let skywalkPlaque=null
 for(const [,b] of batches){
  if(!b.k.startsWith('decal'))continue
  const texts=mats[b.k]?.map?.image?.texts??[]
  if(b.part==='Skywalk · main'&&texts.includes('17 号 院')&&texts.includes('6')){
   skywalkPlaque=batchCenter(b)
  }
 }
 assert.ok(skywalkPlaque,'Missing "17号院 6" plaque on Skywalk · main North fascia')
 assert.ok(skywalkPlaque[1]>8.55&&skywalkPlaque[1]<9.10,'Plaque Y outside 8.42..9.255 girder fascia band: '+skywalkPlaque[1])
 const skySolid=batches.get('Skywalk · main|solid')
 let minDist=Infinity
 for(let i=0;i<skySolid.p.length;i+=3){
  const d=Math.hypot(skySolid.p[i]-skywalkPlaque[0],skySolid.p[i+2]-skywalkPlaque[2])
  if(d<minDist)minDist=d
 }
 assert.ok(minDist<.9,'Skywalk C6 plaque is detached from the curved skywalk fascia: minDist='+minDist)
})
