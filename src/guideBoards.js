import * as T from 'three'
import {board} from './signGeometry.js'

const green=0x007254,white=0xffffff,ink=0x15181d

function arrow(art,field,x,y,scale,exit=0){
  const a=-exit*3*Math.PI/4
  const c=scale*Math.cos(a),s=scale*Math.sin(a)
  const points=[[-12,-45],[12,-45],[12,10],[48,-8],[48,11],[0,46],[-48,11],[-48,-8],[-12,10]]
  art.shape(points.map(([u,v])=>new T.Vector2(x+u*c-v*s,y+u*s+v*c)),white,field)
}

function shield(art,field,x,route){
  // The white edge and the divider are one continuous piece.
  const path=new T.Path()
  path.moveTo(x,25)
  path.quadraticCurveTo(x-27,35,x-54,21)
  path.bezierCurveTo(x-85,78,x-63,148,x,164)
  path.bezierCurveTo(x+63,148,x+85,78,x+54,21)
  path.quadraticCurveTo(x+27,35,x,25)
  const edge=art.shape(path.getPoints(12),white,field)
  const top=new T.Path()
  top.moveTo(x,31)
  top.quadraticCurveTo(x-27,41,x-51,29)
  top.quadraticCurveTo(x-60,48,x-60,69)
  top.lineTo(x+60,69)
  top.quadraticCurveTo(x+60,48,x+51,29)
  top.quadraticCurveTo(x+27,41,x,31)
  const red=art.shape(top.getPoints(8),0xce282a,edge)
  const base=new T.Path()
  base.moveTo(x-60,74)
  base.quadraticCurveTo(x-59,137,x,158)
  base.quadraticCurveTo(x+59,137,x+60,74)
  const blue=art.shape(base.getPoints(12),0x104490,edge)
  art.text(red,'INTERSTATE',x,60,19.5,104)
  art.text(blue,route,x,127,63,80)
}

function north(midtown){
  return (art,w,h)=>{
    const field=art.panel(w,h,green)
    shield(art,field,midtown?175:197,'75')
    shield(art,field,midtown?340:347,'85')
    if(midtown){
      art.text(field,'NORTH',587,124,93,294)
      art.text(field,'Midtown',w/2,234,84,646)
      // Centers project onto the two general lanes at 6.5 and 10.5 m.
      for(const x of [115,459])arrow(art,field,x,282,.82)
    }else{
      art.text(field,'NORTH',621,129,91,344)
      art.text(field,'Chattanooga',264,246,81,451)
      art.text(field,'Greenville',771,246,81,432)
      for(const x of [165,512,859])arrow(art,field,x,315,.91)
    }
  }
}

function hov(advance){
  return (art,w,h)=>{
    const field=art.panel(w,h,0xfcfcfa,ink)
    const top=art.rect(13,13,w-26,143,ink,field)
    const diamond=art.polygon([89,25,134,84,89,142,44,84],white,top)
    art.polygon([89,42,121,84,89,125,57,84],ink,diamond)
    art.text(top,'HOV 2+',342,120,99,356)
    art.text(field,advance?'ONLY':'ENTER / EXIT',w/2,advance?277:256,advance?122:87,w-48,ink)
    if(!advance)art.text(field,'AT DASHES',w/2,327,68,w-60,ink)
    const bottom=art.rect(13,advance?301:352,w-26,advance?155:104,ink,field)
    arrow(art,bottom,w/2,advance?378:404,advance?1.22:.83)
  }
}

function spring(advance){
  return (art,w,h)=>{
    const field=art.panel(w,h,green)
    art.text(field,'Spring St',w/2,132,109,687)
    art.text(field,'W Peachtree St',w/2,243,93,690)
    if(advance)art.text(field,'1/4 MILE',w/2,400,98,600)
    else arrow(art,field,w/2,360,1.76,1)
  }
}

function exitNumber(art,w,h){
  const field=art.panel(w,h,green)
  art.text(field,'EXIT 249D',w/2,121,113,588)
}

function gore(art,w,h){
  const field=art.panel(w,h,green)
  art.text(field,'EXIT',w/2,99,96,329)
  art.text(field,'249D',w/2,218,126,401)
  arrow(art,field,w/2,284,.85,1)
}

// MUTCD 2E.22. The black-on-yellow LEFT panel sits above EXIT on the
// upper-left edge of the sign. The number stays white on guide green.
function leftNumber(art,w,h){
  const field=art.panel(w,h,green)
  const yellow=art.rect(18,18,268,94,0xffca09,field)
  art.text(yellow,'LEFT',152,96,88,229,ink)
  art.text(field,'EXIT',152,206,102,241)
  art.text(field,'12',391,184,174,193)
}

function piedmont(message){
  return (art,w,h)=>{
    const field=art.panel(w,h,green)
    art.text(field,'Piedmont',w/2,140,117,689)
    art.text(field,'Ave',w/2,253,114,402)
    if(message)art.text(field,message,w/2,402,90,w-84)
    else arrow(art,field,w/2,364,1.72,-1)
  }
}

function leftGore(art,w,h){
  const field=art.panel(w,h,green)
  art.text(field,'EXIT 12',w/2,137,113,w-68)
  arrow(art,field,w/2,248,1.38,-1)
}

function advisory(art,w,h){
  const field=art.panel(w,h,0xffca09,ink)
  art.text(field,'30',w/2,174,198,279,ink)
  art.text(field,'MPH',w/2,262,88,230,ink)
}

// Trace a single outline for the roundabout, its three outbound arrows
// and the approach. The gap in the southwest quadrant indicates flow.
function diagram(art,w,h){
  const field=art.panel(w,h,0x096746)
  art.text(field,'Peachtree St',360,72,56,436)
  art.text(field,'Piedmont',153,214,43,216)
  art.text(field,'Ave',153,266,43,170)
  art.text(field,'10th St',564,233,43,184)
  const points=[383,452]
  const arc=(r,from,to)=>{
    const n=Math.ceil(Math.abs(to-from)/7)
    for(let i=0;i<=n;i++){
      const a=(from+(to-from)*i/n)*Math.PI/180
      points.push(360+r*Math.cos(a),298+r*Math.sin(a))
    }
  }
  arc(90.5,75,5)
  points.push(625,306,625,324,670,298,625,272,625,290)
  arc(90.5,-5,-85)
  points.push(368,137,386,137,360,92,334,137,352,137)
  arc(90.5,-95,-175)
  points.push(95,290,95,272,50,298,95,324,95,306)
  arc(90.5,-185,-221)
  arc(75.5,-221,84)
  points.push(368,452)
  art.polygon(points,white,field)
}

function chevrons(art,w,h){
  const field=art.panel(w,h,white,ink)
  for(let x=32;x<=420;x+=194){
    art.polygon([x,31,x+91,31,x+187,108,x+91,185,x,185,x+96,108],ink,field)
  }
}

function destination(name){
  return (art,w,h)=>{
    const field=art.panel(w,h,0x096746)
    art.text(field,name,251,136,94,423)
    art.polygon([488,142,552,78,519,79,545,52,600,52,600,107,573,134,574,102,511,165],white,field)
  }
}

export const guides={
  north:[north(false),1024,384],midtown:[north(true),768,340],
  hovOnly:[hov(true),576,469],hovDashes:[hov(false),576,469],
  upcoming:[spring(true),768,480],turnoff:[spring(false),768,480],
  exitNumber:[exitNumber,640,160],gore:[gore,512,349],advisory:[advisory,384,307],
  leftNumber:[leftNumber,512,242],leftGore:[leftGore,512,349],
  leftAdvance:[piedmont('USE LEFT LANE'),768,480],leftHalf:[piedmont('1/2 MILE'),768,480],
  leftQuarter:[piedmont('1/4 MILE'),768,480],leftTurn:[piedmont(),768,480],
  diagram:[diagram,720,480],chevrons:[chevrons,640,216]
}

export function guide(parent,key,x,y,z,w,h){
  const design=guides[key]??[destination(key),640,210]
  return board(parent,'guide-'+key,x,y,z,w,h,...design)
}
