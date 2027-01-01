import {grid,avenues,streets} from './roads.js'

const low=grid[0],high=grid.at(-1),step=grid[1]-low
const peach='#ffad71',ink='#171c21'
const tiles=new WeakMap()

function line(ctx,points,color,width){
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 ctx.strokeStyle=color
 ctx.lineWidth=width
 ctx.stroke()
}
function circle(ctx,x,y,r,color){
 ctx.beginPath()
 ctx.arc(x,y,r,0,Math.PI*2)
 ctx.fillStyle=color
 ctx.fill()
}

// A continuous street plan with quieter inner courtyards and more densely
// built frontage along Peachtree. All features are fixed in world space.
function streetscape(ctx,project,road){
 const {width:w,height:h}=ctx.canvas
 ctx.fillStyle='#2a3036'
 ctx.fillRect(0,0,w,h)
 const [x0,y0]=project(low,low),[x1,y1]=project(low+step,low+step)
 const dx=x1-x0,dy=y1-y0
 for(let i=-2;i<=grid.length;i++)for(let j=-2;j<=grid.length;j++){
   const x=x0+i*dx+road*.68,y=y0+j*dy+road*.68
   if(x>w||y>h||x+dx<0||y+dy<0)continue
   const seed=(i+8)*47+(j+7)*31
   ctx.save()
   ctx.translate(x,y)
   ctx.scale((dx-road*1.36)/100,(dy-road*1.36)/100)
   ctx.translate(50,50)
   ctx.rotate(Math.PI*.5*(seed%4))
   ctx.translate(-50,-50)
   const rect=(x,y,w,h,color,r=1.7)=>{
     ctx.fillStyle=color
     ctx.beginPath()
     ctx.roundRect(x,y,w,h,r)
     ctx.fill()
   }
   const park=(x,y,w,h)=>{
     rect(x,y,w,h,'#314a40',4)
     ctx.save()
     ctx.translate(x,y)
     ctx.scale(w/100,h/100)
     ctx.beginPath()
     ctx.moveTo(1,77)
     ctx.bezierCurveTo(58,84,25,21,97,18)
     ctx.strokeStyle='#466355'
     ctx.lineWidth=2
     ctx.stroke()
     for(const [a,b,r] of [[23,22,14],[66,78,16],[28,39,9],[83,69,11],[53,66,8]])
       circle(ctx,a,b,r,'#3a5849')
     ctx.restore()
   }
   const building=(a,b,u,v,k)=>{
     rect(a,b+1.6,u,v,'#20272c')
     rect(a,b,u,v,['#41484f','#3a4148','#3b454b','#434b50'][k%4])
     if(u>20&&v>18)rect(a+3,b+3,u*.45,3,'#4b5359',.8)
   }
   rect(0,0,100,100,'#353c40',5)
   if(seed%5===0){
     park(2,2,58,96)
     building(64,4,31,29,seed)
     building(64,36,23,20,seed+1)
     building(64,64,31,31,seed+3)
   }else{
     for(let a=0;a<2;a++)for(let b=0;b<2;b++){
       const k=(seed*seed+a*103+b*47+a*b*15)%127,x=3+51*a,y=3+51*b
       if(k%6===0){park(x,y,43,43);continue}
       if(k%4===1){
         building(x,y,43,18,k)
         rect(x,y+14,16,28,'#20272c')
         rect(x,y+12,16,28,'#3a4148')
         building(x+23,y+25,18,16,k+1)
       }else if(k%3){
         building(x,y,43,18+k%6,k)
         building(x,y+27,23+k%11,16,k+1)
       }else{
         building(x,y,17,43,k)
         building(x+21,y+k%5,22,30+k%9,k+1)
       }
     }
   }
   ctx.restore()
 }
 const roads=[]
 for(const v of grid){
   const [x,y]=project(v,v)
   roads.push([[x,0],[x,h]],[[0,y],[w,y]])
 }
 for(const [color,extra] of [['#1e262d',7],['#606970',2],['#515b64',0]]){
   for(const points of roads)line(ctx,points,color,road+extra)
 }
 ctx.setLineDash([road*.24,road*.27])
 for(const points of roads)line(ctx,points,'#737c83',1.6)
 ctx.setLineDash([])
 ctx.fillStyle='#515b64'
 for(const x of grid)for(const z of grid){
   const [a,b]=project(x,z)
   ctx.fillRect(a-road*.54,b-road*.54,road*1.08,road*1.08)
 }
}

// Reuse a raster of the whole district while panning on every driving frame.
function backdrop(ctx,project,large,road,scale){
 const canvas=ctx.canvas
 if(large||!canvas.ownerDocument)return streetscape(ctx,project,road)
 const start=low-2*step
 const size=Math.ceil((high-low+4*step)*scale)
 let tile=tiles.get(canvas)
 if(!tile||tile.width!==size){
   tile=canvas.ownerDocument.createElement('canvas')
   tile.width=tile.height=size
   streetscape(tile.getContext('2d'),(x,z)=>[(x-start)*scale,(z-start)*scale],road)
   tiles.set(canvas,tile)
 }
 const [left,top]=project(start,start)
 ctx.drawImage(tile,Math.round(left),Math.round(top))
}

function route(ctx,points,cars,large,unit){
 if(points.length<2)return
 const width=large?unit*7.8:Math.min(unit*7.5,19)
 ctx.lineJoin=ctx.lineCap='round'
 ctx.beginPath()
 ctx.moveTo(...points[0])
 for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i],[u,v]=points[i-1]
   ctx.arcTo(x,y,...points[i+1],Math.min(width*1.1,Math.hypot(x-u,y-v)*.45))
 }
 ctx.lineTo(...points.at(-1))
 ctx.strokeStyle=ink
 ctx.lineWidth=width*1.62
 ctx.stroke()
 ctx.strokeStyle=peach
 ctx.lineWidth=width
 ctx.stroke()
 if(!large){
   const [x,y]=points.at(-1)
   circle(ctx,x,y,width*1.49,ink)
   circle(ctx,x,y,width*1.12,peach)
   circle(ctx,x,y,width*.52,'#fff')
   return
 }
 // The overview pins belong to the page. Place only direction marks on
 // the route, avoiding vehicles at the middle of a block.
 for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y
   if(Math.hypot(dx,dy)<width*7.7)continue
   for(const t of [.5,.68,.32]){
     const u=x+t*dx,v=y+t*dy
     if(cars.some(([a,b])=>Math.hypot(a-u,b-v)<width*1.5))continue
     ctx.save()
     ctx.translate(u,v)
     ctx.rotate(Math.atan2(dy,dx))
     ctx.scale(width,width)
     line(ctx,[[-.18,-.39],[.17,0],[-.18,.39]],'#804425',.25)
     ctx.restore()
     break
   }
 }
}

function labels(ctx,project,route,actors,large,unit){
 const {width:w,height:h}=ctx.canvas
 const compact=large&&w/unit<540
 if(!large&&ctx.canvas.clientWidth&&ctx.canvas.clientWidth<134)return
 const size=unit*(large?compact?Math.min(11.5,w/unit/28):12:10.7)
 ctx.font='550 '+size+'px Geist'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 ctx.lineJoin='round'
 ctx.strokeStyle='#273038'
 ctx.lineWidth=size*.27
 ctx.fillStyle='#e5e9eb'
 const draw=(name,x,y,vertical=false)=>{
   ctx.save()
   ctx.translate(x,y)
   if(vertical)ctx.rotate(-Math.PI/2)
   ctx.strokeText(name,0,0)
   ctx.fillText(name,0,0)
   ctx.restore()
 }
 const [firstX,firstY]=project(low,low),[nextX,nextY]=project(low+step,low+step)
 for(const vertical of [false,true]){
   const names=vertical?avenues:streets
   const gap=vertical?nextY-firstY:nextX-firstX
   for(const [i,title] of names.entries()){
     const [x,y]=project(grid[i],grid[i])
     if(vertical&&compact){
       draw(title.replace(/ N[EW]$/,''),x,firstY*.34)
       continue
     }
     const across=vertical?x:y
     if(!large&&(across<10||across>(vertical?w:h)-10))continue
     const maxWidth=gap-unit*33
     const name=ctx.measureText(title).width<=maxWidth?title:title.replace(/ N[EW]$/,'')
     const half=ctx.measureText(name).width/2
     let best=Infinity,point
     for(let j=large?0:-1;j<(large?3:4);j++){
       const along=(vertical?firstY:firstX)+(j+.5)*gap
       const inLane=([u,v])=>[vertical?u:v,vertical?v:u]
       const occupied=actors.some(p=>{
         const [a,b]=inLane(p)
         return Math.abs(a-across)<size&&Math.abs(b-along)<half+unit*9
       })
       const active=route.some((p,k)=>{
         if(!k)return false
         const [a,b]=inLane(p),[c,d]=inLane(route[k-1])
         return Math.abs(a-across)<size&&Math.abs(c-across)<size&&
           Math.min(b,d)<along+half&&Math.max(b,d)>along-half
       })
       const offset=active||occupied||!large?(vertical?-1:1)*size*1.78:0
       const u=vertical?across+offset:along,v=vertical?along:across+offset
       const rx=vertical?size*.68:half,ry=vertical?half:size*.68
       if(u-rx<5||v-ry<5||u+rx>w-5||v+ry>h-5)continue
       if(!large){
         if(u+rx>w-35*unit&&(v-ry<35*unit||v+ry>h-35*unit))continue
         if(Math.abs(u-actors[0][0])<rx+unit*16&&Math.abs(v-actors[0][1])<ry+unit*16)continue
       }
       const score=Number(active)*10+Number(occupied)*4+Math.abs(j-((i+Number(vertical))%3))
       if(score<best){best=score;point=[u,v]}
     }
     if(point)draw(name,...point,vertical)
   }
 }
}

/**
 * Draw the north-up practice grid. s.nav and the optional preview each carry
 * a path of [x,z] junction centers, from s.approach to the destination.
 * Returns (x,z) => [pixelX,pixelY] in backing-canvas pixels. On the overview
 * the DOM supplies the destination pin and selectable landmark buttons.
 */
export function drawDistrict(ctx,s,{large=false,preview=null}={}){
 const {canvas}=ctx,w=canvas.width,h=canvas.height
 const {car}=s
 const unit=Math.min(large?4:3.1,Math.max(1,w/(canvas.clientWidth||(large?630:210))))
 const sx=large?w*.756/(high-low):w/236
 const sy=large?h*.73/(high-low):sx
 const cx=large?(low+high)/2:car.x+Math.sin(car.h)*18
 const cz=large?(low+high)/2:car.z-Math.cos(car.h)*18
 const project=(x,z)=>[w*.5+(x-cx)*sx,h*.5+(z-cz)*sy]
 const player=project(car.x,car.z)
 // The street extends a little beyond the last crossing before wrapping.
 // Keep the heading visible while the car is on that last stretch.
 if(large){
   const inset=unit*15
   player[0]=Math.max(inset,Math.min(w-inset,player[0]))
   player[1]=Math.max(inset,Math.min(h-inset,player[1]))
 }
 const cars=(s.traffic||[]).filter(a=>a.visible!==false).map(a=>project(a.x,a.z))
 const path=(preview||s.nav)?.path||[]
 const points=[player,...path.map(([x,z])=>project(x,z))]
 ctx.save()
 backdrop(ctx,project,large,large?Math.min(46,unit*20.5):w*.086,sx)
 route(ctx,points,cars,large,unit)
 labels(ctx,project,points,[player,...cars],large,unit)
 for(const [x,y] of cars){
   circle(ctx,x,y,unit*4.7,ink)
   circle(ctx,x,y,unit*3.4,'#9bcaec')
 }
 ctx.translate(...player)
 ctx.rotate(car.h)
 ctx.scale(unit,unit)
 ctx.lineJoin='round'
 ctx.beginPath()
 ctx.moveTo(0,-12.5)
 ctx.lineTo(9.5,10)
 ctx.lineTo(0,6)
 ctx.lineTo(-9.5,10)
 ctx.closePath()
 ctx.lineWidth=5
 ctx.strokeStyle=ink
 ctx.stroke()
 ctx.fillStyle='#fff'
 ctx.fill()
 ctx.restore()
 return project
}
