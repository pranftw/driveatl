import * as T from 'three'
import {glyphs,plates} from './signData.js'

const material=new T.MeshBasicMaterial({vertexColors:true})
const geometry=new Map(),letters=new Map()
const point=(x,y)=>new T.Vector2(x,y)
const white=0xffffff

// Expand each distinct Geist outline just once. -1000 denotes the control
// point of a quadratic, all other coordinate pairs end straight segments.
function glyph(char){
  if(letters.has(char))return letters.get(char)
  const [advance,...paths]=glyphs[char]
  const pieces=[]
  for(const path of paths){
    const curve=new T.Path()
    curve.moveTo(path[0],path[1])
    for(let i=2;i<path.length;){
      if(path[i]===-1000){
        curve.quadraticCurveTo(path[i+1],path[i+2],path[i+3],path[i+4])
        i+=5
      }else{
        curve.lineTo(path[i],path[i+1])
        i+=2
      }
    }
    const ring=curve.getPoints(3)
    if(T.ShapeUtils.isClockWise(ring))pieces.push([ring])
    else pieces[pieces.length-1].push(ring)
  }
  const result={advance,pieces}
  letters.set(char,result)
  return result
}

// Lay out in the board's original design coordinates, with +Y down.
// A shape inserted into a field cuts a matching hole in its parent. All
// colors meet edge to edge in one plane, avoiding depth fighting at distance.
class Board {
  fields=[]
  shape(contour,color,field){
    const shape={contour,color,holes:[]}
    this.fields.push(shape)
    if(field)field.holes.push(contour)
    return shape
  }
  polygon(coords,color,field){
    const ring=[]
    for(let i=0;i<coords.length;i+=2)ring.push(point(coords[i],coords[i+1]))
    return this.shape(ring,color,field)
  }
  rect(x,y,w,h,color,field){
    return this.polygon([x,y,x+w,y,x+w,y+h,x,y+h],color,field)
  }
  panel(w,h,color,border=white,pad=5,line=5){
    const edge=this.rect(0,0,w,h,color)
    const trim=this.rect(pad,pad,w-2*pad,h-2*pad,border,edge)
    const k=pad+line
    return this.rect(k,k,w-2*k,h-2*k,color,trim)
  }
  text(field,text,x,y,size,width,color=white,angle=0,fit=false){
    const chars=Array.from(text,glyph)
    const advance=chars.reduce((sum,ch)=>sum+ch.advance,0)
    const sy=size/1000,sx=fit?width/advance:Math.min(sy,width/advance)
    const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
    let pen=-advance/2
    for(const ch of chars){
      for(const piece of ch.pieces){
        const [outer,...holes]=piece.map(ring=>ring.map(p=>{
          const dx=(pen+p.x)*sx,dy=-p.y*sy
          return point(x+c*dx-s*dy,y+s*dx+c*dy)
        }))
        const letter=this.shape(outer,color,field)
        for(const hole of holes){
          letter.holes.push(hole)
          if(field)this.shape(hole,field.color)
        }
      }
      pen+=ch.advance
    }
  }
  build(w,h){
    const positions=[],colors=[],indices=[]
    const vertex=(p,z,color)=>{
      positions.push(p.x/w-.5,.5-p.y/h,z)
      colors.push(color.r,color.g,color.b)
    }
    const face=({contour,holes,color},reverse=false)=>{
      const start=positions.length/3,tint=new T.Color(color)
      const triangles=T.ShapeUtils.triangulateShape(contour,holes)
      for(const ring of [contour,...holes])for(const p of ring)vertex(p,reverse?-.004:0,tint)
      for(const [a,b,c] of triangles)indices.push(start+a,start+(reverse?b:c),start+(reverse?c:b))
    }
    for(const f of this.fields)face(f)
    if(this.back){
      // The reverse has the same silhouette, but never mirrored lettering.
      const contour=this.back,metal=0x8794a3,start=positions.length/3,n=contour.length
      face({contour,holes:[],color:metal},true)
      const tint=new T.Color(metal)
      for(const p of contour)vertex(p,0,tint)
      for(let i=0;i<n;i++){
        const a=start+i,b=start+(i+1)%n
        indices.push(a,a+n,b,a+n,b+n,b)
      }
    }
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    mesh.setIndex(indices)
    return mesh
  }
}

// Each design is triangulated lazily and shared across intersections. A
// single indexed mesh includes all text, symbols, outlines and the reverse.
export function board(parent,key,x,y,z,w,h,draw,px=120,py=120){
  if(!geometry.has(key)){
    const art=new Board()
    draw(art,px,py)
    geometry.set(key,art.build(px,py))
  }
  const mesh=new T.Mesh(geometry.get(key),material)
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,w)
  parent.add(mesh)
  return mesh
}

export function roadPlate(parent,id,x,y,z,size){
  return board(parent,id,x,y,z,size,size,art=>{
    const speed=id.startsWith('speed')
    const [points,faces,labels,back]=plates[speed?'speed25':id]
    const rings=points.map(coords=>{
      const ring=[]
      for(let i=0;i<coords.length;i+=2)ring.push(point(coords[i]/100,coords[i+1]/100))
      return ring
    })
    for(const [color,outer,...holes] of faces){
      const field=art.shape(rings[outer],color)
      field.holes=holes.map(i=>rings[i])
    }
    art.back=rings[back]
    for(const [field,text,cx,cy,font,width,color,angle] of labels){
      if(speed){
        const number=text==='25'
        art.text(art.fields[field],number?id.slice(5):text,cx,number?103:cy,number?66:21,
          number?(id==='speed15'?61:73):width+2,color,angle,true)
      }else art.text(art.fields[field],text,cx,cy,font,width,color,angle,true)
    }
  })
}

export function streetBlade(parent,name,x,y,z,w,h){
  return board(parent,'street-'+name,x,y,z,w,h,(art,width,height)=>{
    const field=art.panel(width,height,0x116747,white,4,4)
    art.text(field,name,width/2,87,73,width-39)
  },Math.round(w/h*122),122)
}
