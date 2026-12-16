import {test} from 'node:test'
import assert from 'node:assert/strict'
import {canalAxis} from '../src/canalPlan.js'
import {greenbelt} from '../src/greenbelt.js'
import {batches} from '../src/geometry.js'

test('The canal centreline bisects every water quad at both ends',()=>{
 greenbelt()
 const {p}=batches.get('West · canal|solid')
 function checkMidpoint(a,b,[x,z]){
  const u=(p[a]+p[b])/2,v=(p[a+2]+p[b+2])/2
  assert.ok(Math.hypot(x-u,z-v)<1e-8,'Canal diverges at '+[x,z])
 }
 assert.equal(canalAxis.length,13)
 let segment=0
 for(let i=0;i<p.length;i+=12){
  // The full-width water surface lies just below the asymmetric highlights.
  if(p[i+1]!==.136)continue
  checkMidpoint(i,i+9,canalAxis[segment])
  checkMidpoint(i+3,i+6,canalAxis[segment+1])
  segment++
 }
 assert.equal(segment,canalAxis.length-1)
})
