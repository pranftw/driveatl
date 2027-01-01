import * as T from 'three'
import {batch,seeded,streetKit} from './city.js'
import {distantTrees} from './grove.js'

// Reuse the neighborhood's three-dimensional branches at the curb. Keep
// trees behind the buildings and outside the interchange in a single mesh.
const bark=new T.MeshLambertMaterial({vertexColors:true})
export function roadside(parent,palette,points,seed){
  const base=batch(palette,bark),detail=batch(palette,bark)
  const kit=streetKit(base,detail,seeded(seed))
  const far=[]
  for(const pt of points){
    const {x,y=0,z,h,near,flowering}=pt
    if(!near){
      far.push({x,y,z,h,seed:pt.seed,kind:pt.kind})
      continue
    }
    const put=(part)=>part.origin(x,z,pt.seed*.199,y)
    put(base);put(detail)
    kit.tree(0,0,h,flowering?0xd5ada6:undefined,pt.kind)
  }
  far.push(...base.points)
  const near=new T.Group()
  parent.add(near)
  base.finish(near,true)
  detail.finish(near,false)
  if(far.length)parent.add(distantTrees(far))
  return near
}
