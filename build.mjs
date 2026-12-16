import {build} from 'esbuild'
import {buildingViews,panoramaGroups} from './src/mapLayout.js'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const result = await build({entryPoints:['src/main.js'],minify:true,write:false,bundle:true,target:['es2020'],legalComments:'none',charset:'utf8'})
let html=fs.readFileSync('src/page.html','utf8').replace('/*CSS*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*APP*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
const offline=process.argv.includes('--offline')
const pictures={}
const panoramas=[
 'd3hall','d5hall','hall5301','joycourt','assembly','lounge','posters','meetup',
 'd5stage','d5water','d5court','bikes','joystair','quanhui','bars','pingpong',
 'terrace','tims','harbor','landing','ride','grand','teastairs','teacorner',
 'lift','dining','library','pool','tearoom','lecture','studio','c52',
 'court','shops','police','tea','entry','square','bridge','flags',
 'c2','d3','d5','skywalk','dwalk','mallwalk','stores','joy'
]
// Keep the overview in sync with the independent release allowlist.
const mapped=panoramaGroups.flatMap(([, , ,ids])=>ids.split(' ')).sort()
if(mapped.join(' ')!==panoramas.sort().join(' '))throw Error('Check overview for duplicate or missing panorama IDs')
// Only the 2:1 images are viewable panoramas. A missing station fails the
// build instead of leaving an unexplained gap in the navigation.
for(const id of panoramas){
 const path='media/'+id+'.jpg', data=fs.readFileSync(path)
 pictures[id]=offline?'data:image/jpeg;base64,'+data.toString('base64'):'./'+path+'?v='+createHash('sha256').update(data).digest('hex').slice(0,10)
}
const resultPath=offline?(process.argv[process.argv.indexOf('--offline')+1]||'ZGCA-Campus.html'):'index.html'
html=html.replace('<script>window.onerror',()=>'<script>window.pictures='+JSON.stringify(pictures)+'</script>\n<script>window.onerror')
if(!offline)html=html.replace('</head>',`<script>
const key=location.hash.slice(1).toLowerCase()||'entry'
const initial=new Map(${JSON.stringify([...buildingViews])}).get(key)||key
const files=${JSON.stringify(pictures)}
if(location.protocol!=="file:"&&Object.hasOwnProperty.call(files,initial)){
 const hint=document.createElement('link')
 hint.rel='preload';hint.as='image';hint.href=files[initial]
 document.head.append(hint)
}
</script></head>`)
fs.writeFileSync(resultPath,html)
