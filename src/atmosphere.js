import * as T from 'three'

// The far curb, the bottom of the towers and the end of the road meet in
// the same haze. Fog starts and ends at each course's own sight distances.
export const air = 0xb7c3c4
export const daylight = {
  sky:0xdaeaf7, ground:0xcec5b9, ambient:1.92,
  sun:0xffecd2, intensity:2.82
}

// Work in linear light, before Three's output transform. Lift shadows in
// blue-grey, keep neutrals clean and roll the hottest sunlit faces into a
// soft white. Emissive signals, signs and the HUD keep their original colors.
const response = `
  vec3 exposed=max(gl_FragColor.rgb,vec3(0.0));
  float luminance=dot(exposed,vec3(.2126,.7152,.0722));
  vec3 tone=mix(vec3(luminance),exposed,.86);
  // Shift warm yellow foliage toward sage without cooling brick or lane paint.
  float leaf=smoothstep(.0,.09,exposed.g-exposed.b)*smoothstep(-.026,.025,exposed.g-exposed.r);
  tone+=leaf*vec3(-.002,.002,.004);
  tone*=mix(vec3(.97,1.,1.025),vec3(1.025,1.,.972),smoothstep(.02,.6,luminance));
  tone+=vec3(.006,.009,.012)*(1.-smoothstep(.0,.31,luminance));
  vec3 over=max(tone-.62,vec3(0.));
  gl_FragColor.rgb=tone-over+over/(1.+over*2.52);
`
const graded=new WeakSet()
export function finishSurfaces(scene){
  scene.traverse(obj=>{
    const mat=obj.material
    if(!mat||graded.has(mat)||!(mat.isMeshLambertMaterial||mat.isMeshPhongMaterial))return
    const existing=mat.onBeforeCompile,key=mat.customProgramCacheKey()
    mat.onBeforeCompile=function(shader,renderer){
      existing.call(this,shader,renderer)
      shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',response)
    }
    mat.customProgramCacheKey=()=>key+'-daylight'
    graded.add(mat)
  })
}

// A restrained curtain wall on the distant glass, with the lower floors
// progressively hidden by the atmosphere. Filter the mullions by pixel width
// so the fine detail stays still when driving or looking across a junction.
export function skylineMaterial(){
  return new T.ShaderMaterial({
    uniforms:{haze:{value:new T.Color(air)}},
    vertexShader:`
      varying vec3 where,face,tint;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        where=p.xyz;
        face=normalize(mat3(instanceMatrix)*normal);
        tint=instanceColor*color;
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    vertexColors:true,
    fragmentShader:`
      uniform vec3 haze;
      varying vec3 where,face,tint;
      void main(){
        float h=where.y;
        float farLayer=smoothstep(345.,465.,length(where.xz));
        vec2 uv=vec2((where.x+where.z)*.42,h*.345);
        vec2 size=max(fwidth(uv),vec2(.001));
        vec2 line=1.-smoothstep(vec2(.015),vec2(.06)+.4*size,abs(fract(uv+.5)-.5));
        line*=1.-smoothstep(vec2(.28),vec2(.86),size);
        float shade=clamp(dot(face,vec3(-.69,.5,.44)),0.,1.);
        float glint=fract(sin(dot(floor(uv),vec2(76.7,71.2)))*3271.);
        float window=(glint-.5)*max(0.,1.-size.y);
        float grid=max(line.x,line.y);
        vec3 base=mix(tint,vec3(dot(tint,vec3(.21,.72,.07))),.18);
        base*=.78+shade*.35;
        if(h<91.){
          base*=1.+.20*window-.18*grid;
          base+=vec3(.065,.076,.089)*smoothstep(16.,78.,h)*shade;
        }
        float hazeMix=mix(.215+.225*farLayer,1.,1.-smoothstep(0.,45.,h));
        gl_FragColor=vec4(mix(base,haze,hazeMix),1.);
        #include <colorspace_fragment>
      }`
  })
}
