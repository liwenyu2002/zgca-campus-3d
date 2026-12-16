import {campus} from '../src/site.js'
import {district} from '../src/context.js'
import {marks} from '../src/marks.js'

// Keep the normal geometry generation and collision data. No pixels are
// needed when checking connectivity, so omit the expensive canvas drawing.
globalThis.document={createElement(){
 const texts=[]
 const ctx=new Proxy({
  fillText(s){texts.push(String(s))},
  createImageData:()=>({data:new Uint8ClampedArray()}),
  getImageData:()=>({data:new Uint8ClampedArray()}),
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}})
 },{get:(o,k)=>o[k]??(()=>{})})
 return {texts,getContext:()=>ctx}
}}
for(const name of ['a','i','plaque','academy'])marks[name]={height:1,width:1}
campus()
district()
