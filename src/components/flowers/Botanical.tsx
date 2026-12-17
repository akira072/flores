'use client';
import {useMemo,useRef,useEffect,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {calligram} from '@/engine/geometry/calligram';
import {generateFlower} from '@/engine/geometry/collection';
import {getAtlas} from '@/engine/typography/atlas';
import type {FlowerId} from '@/data/flowers';

const styles={rose:.24,lily:.38,tulip:.29,sunflower:.42,lavender:.65,hydrangea:.33} as const;
// Always fully formed. All three visual passes share the same subtle deformation.
const motion=`uniform float time;uniform float sway;
vec3 living(vec3 p){
 float h=max(0.,p.y+2.95);float head=smoothstep(.65,1.15,p.y);
 p.x+=sin(time*sway+h*.65)*.018*h*h;
 p.z+=sin(time*sway*.7+h*.4)*.009*h*h;
 p.xz*=1.+head*.012*sin(time*1.2+p.y*2.);
 return p;
}`;
// Two-sided botanical surfaces: soft key, directional fill and rim.
// Colours are linear until the final display transform.
const light=`vec3 lit(vec3 pigment,vec3 n,vec3 eye){
 n=normalize(n);eye=normalize(eye);
 float key=abs(dot(n,normalize(vec3(-.55,.85,.65))));
 float fill=abs(dot(n,normalize(vec3(.65,.15,.4))));
 float rim=pow(1.-abs(dot(n,eye)),2.5);
 vec3 result=pigment*(.64+.52*key+.17*fill);
 result+=pigment*rim*.22;
 return pow(clamp(result,vec3(.0001),vec3(1.)),vec3(.4545));
}`;
const pointVertex=`${motion} ${light}
attribute vec3 botanicalNormal;
varying vec3 c;varying float shimmer;
uniform float pixelRatio;
void main(){
 vec3 p=living(position);vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 c=lit(color,normalMatrix*botanicalNormal,-mv.xyz);
 shimmer=.91+.09*sin(position.x*19.+position.z*12.+time*1.6);
 gl_PointSize=clamp(20./max(.1,-mv.z),1.2,4.6)*pixelRatio;
}`;
const pointFragment=`varying vec3 c;varying float shimmer;uniform float textMode;
void main(){
 float r=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(.16,1.,r);
 if(a<.015)discard;
 gl_FragColor=vec4(c*shimmer,a*mix(1.,.10,textMode));
}`;
const textVertex=`${motion} ${light}
attribute vec4 atlasRect;attribute vec3 readUp;
varying vec2 vLocal;varying vec4 vRect;varying vec3 c;varying float turn;
void main(){
 vLocal=uv;vRect=atlasRect;
 turn=step((modelViewMatrix*vec4(readUp,0.)).y,0.);
 vec4 mv=modelViewMatrix*vec4(living(position),1.);
 c=mix(lit(color,normalMatrix*normal,-mv.xyz),vec3(1.),.27);
 gl_Position=projectionMatrix*mv;
}`;
const textFragment=`uniform sampler2D atlas;
varying vec2 vLocal;varying vec4 vRect;varying vec3 c;varying float turn;
void main(){
 float x=gl_FrontFacing?vLocal.x:1.-vLocal.x;
 vec2 oriented=mix(vec2(x,vLocal.y),vec2(1.-x,1.-vLocal.y),turn);
 vec2 sampleUV=mix(vRect.xy,vRect.zw,oriented);
 float ink=texture2D(atlas,sampleUV).a;
 float coverage=smoothstep(.20,.52,ink);
 if(coverage<.035)discard;
 gl_FragColor=vec4(c,coverage);
}`;

export default function Botanical({id,typography,reduced}:{id:FlowerId;typography:boolean;reduced:boolean}){
 const group=useRef<T.Group>(null),elapsed=useRef(0);
 const points=useRef<T.Points>(null),depth=useRef<T.Mesh>(null),text=useRef<T.Mesh>(null),lines=useRef<T.LineSegments>(null);
 const [atlas,setAtlas]=useState<Awaited<ReturnType<typeof getAtlas>>|null>(null);
 useEffect(()=>{
   if(!typography)return;
   let alive=true;
   getAtlas().then(value=>{if(alive)setAtlas(value);}).catch(error=>console.warn('Flores typography unavailable; keeping particles visible',error));
   return()=>{alive=false;};
 },[typography]);
 const r=useMemo(()=>{
   const d=generateFlower(id);
   const geo=(p:Float32Array,c?:Float32Array)=>{
     const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
     if(c)g.setAttribute('color',new T.BufferAttribute(c,3));
     return g;
   };
   const pg=geo(d.positions,d.colors);
   pg.setAttribute('botanicalNormal',new T.BufferAttribute(d.normals,3));
   return {pg,lg:geo(d.lines,d.lineColors),mg:geo(d.vertices),surfaces:d.surfaces};
 },[id]);
 const words=useMemo(()=>{
   if(!atlas||!typography)return null;
   const g=calligram(r.surfaces,atlas.entries);
   const tex=new T.CanvasTexture(atlas.canvas);
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
   return {g,tex};
 },[atlas,typography,r]);
 useEffect(()=>()=>{r.pg.dispose();r.lg.dispose();r.mg.dispose();},[r]);
 useEffect(()=>()=>{words?.g.dispose();words?.tex.dispose();},[words]);
 const showText=typography&&words!==null;
 const uniforms=()=>({time:{value:0},sway:{value:styles[id]}});
 useFrame((state,dt)=>{
   elapsed.current+=Math.min(dt,.05);
   const t=reduced?0:elapsed.current;
   for(const obj of [points.current,depth.current,text.current,lines.current]){
     if(!obj)continue;
     const m=obj.material as T.ShaderMaterial;m.uniforms.time.value=t;
   }
   if(points.current){
     const m=points.current.material as T.ShaderMaterial;
     m.uniforms.pixelRatio.value=state.gl.getPixelRatio();m.uniforms.textMode.value=showText?1:0;
   }
   if(group.current)group.current.rotation.y=reduced?0:.22*Math.sin(t*.19);
 });
 return <group ref={group}>
   <mesh ref={depth} geometry={r.mg} renderOrder={0} frustumCulled={false}>
     <shaderMaterial colorWrite={false} side={T.DoubleSide} polygonOffset polygonOffsetFactor={2} polygonOffsetUnits={4} uniforms={uniforms()}
       vertexShader={`${motion} void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(living(position),1.);}`} fragmentShader="void main(){gl_FragColor=vec4(0.);}"/>
   </mesh>
   <points ref={points} geometry={r.pg} renderOrder={1} frustumCulled={false}>
     <shaderMaterial vertexColors transparent depthWrite={false} uniforms={{...uniforms(),pixelRatio:{value:1},textMode:{value:showText?1:0}}} vertexShader={pointVertex} fragmentShader={pointFragment}/>
   </points>
   <lineSegments ref={lines} geometry={r.lg} visible={!showText} renderOrder={2} frustumCulled={false}>
     <shaderMaterial vertexColors transparent depthWrite={false} uniforms={uniforms()}
       vertexShader={`${motion} varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(living(position),1.);}`}
       fragmentShader="varying vec3 c;void main(){gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(.5)),.13);}"/>
   </lineSegments>
   {words&&<mesh ref={text} geometry={words.g} frustumCulled={false} renderOrder={3}>
     <shaderMaterial vertexColors side={T.DoubleSide} transparent depthWrite polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-4} uniforms={{...uniforms(),atlas:{value:words.tex}}} vertexShader={textVertex} fragmentShader={textFragment}/>
   </mesh>}
 </group>;
}
