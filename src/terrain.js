import * as T from 'three'
const road=new URL('./terrain/asphalt.webp',import.meta.url).href
const field=new URL('./terrain/grass.webp',import.meta.url).href
// Local, CC0 scans. Never wait for a map service or a third-party tile server.
const textures=new Map()
function surface(url,scale){
  if(!textures.has(url)){
    const img=new Image()
    const tile=new T.Texture(img)
    tile.wrapT=tile.wrapS=T.RepeatWrapping
    tile.colorSpace=T.SRGBColorSpace
    tile.anisotropy=8
    img.onload=()=>{
      tile.needsUpdate=true
      window.dispatchEvent(new Event('signready'))
    }
    img.src=url
    textures.set(url,tile)
  }
  const map=textures.get(url)
  const copy=map.clone()
  copy.repeat.set(scale,scale)
  const material=new T.MeshLambertMaterial({map:copy})
  // The image source is shared, but each road has independent UV scaling.
  if(!map.image.complete)map.image.addEventListener('load',()=>{copy.needsUpdate=true},{once:true})
  return material
}
export function asphalt(){
 const mat=surface(road,80)
 // A second scale with a different orientation breaks up long straight repeats.
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 fine=texture2D(map,vMapUv*2.07).rgb;
    vec3 wear=texture2D(map,vec2(1.-vMapUv.y,vMapUv.x)*.7).rgb;
    vec3 grain=clamp(fine*.69+wear*.31, .03,.32);
    float grey=dot(grain,vec3(.3,.58,.12));
    diffuseColor.rgb*=mix(vec3(.115,.124,.143),vec3(grey)*vec3(.88,.94,1.04),.65);`)
 }
 return mat
}
export function lawn(){
 const mat=surface(field,22)
 mat.color.setRGB(1.11,1.29,1.02)
 return mat
}
