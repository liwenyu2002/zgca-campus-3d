// [code, model x, model z, destination, badge x, badge y]. The last two
// coordinates are on the 1220 × 720 chart. Leader lines point back to the
// actual building, courtyard or sign, independently of where its view starts.
export const mapBuildings=[
 ['C1',219,-86,'c1',905,207],['C2',142,-116,'c2',808,146],
 ['C3',146,-24,'c3',864,355],['C4',84,15,'tea',740,456],
 ['C5',40,-21,'c5',586,467],['C6',70.14,-72.38,'c6',696,119],
 ['C7',25,-92,'c7',592,113],['C8',-46,-88,'c8',489,121],
 ['C9',-40,-21,'c52',488,384],
 ['D1',-211,-38,'d1',392,387],['D2',-224,-116,'d2',391,125],
 ['D3',-307,-186,'d3',267,98],['D4',-369,-173,'d4',158,123],
 ['D5',-312,-100,'d5',296,286],['D6',-278,-21,'d6',291,418],
 ['D7',-345,-5,'d7',186,407],['D8',-390,-76,'d8',74,315],
 ['D9',-428,-126,'d9',65,198]
]

// Nearby viewpoints, including different storeys, share one chooser.
// These are schematic touch targets, never coordinates for the walk camera.
export const panoramaGroups=[
 ['D3 · 广场与报告厅',245,187,'d3 d3hall'],
 ['D 区连廊',318,203,'dwalk'],
 ['D5 · 中庭与庭院',211,258,'d5hall d5stage d5court'],
 ['D5 · 入口与水景',173,330,'d5 d5water'],
 ['C8 · 交流空间',487,221,'meetup lounge posters'],
 ['C7 · 教学空间',576,217,'assembly lecture studio'],
 ['C5 · 下沉广场',537,295,'court bridge police harbor tims library dining'],
 ['C5 · 阶梯与楼内',620,295,'grand ride landing quanhui hall5301'],
 ['学院入口',569,386,'entry square flags c52'],
 ['C4 · 茶舍与电梯',751,375,'tea teastairs teacorner tearoom lift'],
 ['C2 · 北庭与运动区',727,228,'c2 bars pingpong'],
 ['公寓下沉广场',806,266,'shops terrace pool'],
 ['C 区连廊',722,300,'skywalk'],
 ['跨街连廊',823,438,'mallwalk'],
 ['华为店前',877,509,'stores'],
 ['大悦城 · 下沉广场',966,477,'joystair joycourt'],
 ['自行车店',950,578,'bikes'],
 ['双檐主入口',1141,477,'joy']
]

export const scale=1.1,mx=x=>608+x*scale,mz=z=>358+z*scale
export const toGround=(x,y)=>[(x-mx(0))/scale,(y-mz(0))/scale]
export const buildingViews=new Map(mapBuildings.map(([code,,,id])=>[code.toLowerCase(),id]))
