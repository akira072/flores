'use client';
import {useMemo,useRef,useEffect,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {calligram} from '@/engine/geometry/calligram';
import {typographyProfiles,type TypographyProfile} from '@/engine/geometry/typographyProfiles';
import {calligram as repositoryCalligram} from '@/engine/geometry/clusterTypography';
import {generateFlower} from '@/engine/geometry/collection';
import {getAtlas} from '@/engine/typography/atlas';
import type {FlowerId} from '@/data/flowers';
import {opacityFor,type FlowerTransition} from '@/engine/transitions/timeline';

import {styles,motion,light} from '@/engine/transitions/flowerShaders';
const pointVertex=`${motion} ${light}
attribute vec3 botanicalNormal;
varying vec3 c;varying float shimmer;varying float head;
uniform float pixelRatio;
void main(){
 vec3 p=living(position);vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 c=lit(color,normalMatrix*botanicalNormal,-mv.xyz);
 head=smoothstep(.47,.72,position.y);
 shimmer=.91+.09*sin(position.x*19.+position.z*12.+time*1.6);
 gl_PointSize=clamp(20./max(.1,-mv.z),1.2,4.6)*pixelRatio;
}`;
const pointFragment=`varying vec3 c;varying float shimmer;varying float head;uniform float textMode;
uniform float opacityScale;uniform float supportOpacity;uniform float headGain;uniform vec3 headTint;uniform float tintStrength;
void main(){
 float r=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(.16,1.,r);
 if(a<.015)discard;
 vec3 pigment=mix(c,max(c,headTint*.70),head*tintStrength*textMode);
 // Lift only bloom highlights during language mode; particle mode is identical.
 pigment=clamp(pigment*mix(1.,headGain,head*textMode),0.,1.);
 gl_FragColor=vec4(pigment*shimmer,a*mix(1.,supportOpacity,textMode)*opacityScale);
}`;
const textVertex=`${motion} ${light}
attribute vec4 atlasRect;attribute vec3 readUp;
uniform float highlight;uniform float exposure;uniform vec3 inkTint;
varying vec2 vLocal;varying vec4 vRect;varying vec3 c;varying float turn;
void main(){
 vLocal=uv;vRect=atlasRect;
 turn=step((modelViewMatrix*vec4(readUp,0.)).y,0.);
 vec4 mv=modelViewMatrix*vec4(living(position),1.);
 c=clamp(mix(lit(color,normalMatrix*normal,-mv.xyz),inkTint,highlight)*exposure,0.,1.);
 gl_Position=projectionMatrix*mv;
}`;
const textFragment=`uniform sampler2D atlas;uniform float opacityScale;uniform float inkLow;uniform float inkHigh;
varying vec2 vLocal;varying vec4 vRect;varying vec3 c;varying float turn;
void main(){
 float x=gl_FrontFacing?vLocal.x:1.-vLocal.x;
 vec2 oriented=mix(vec2(x,vLocal.y),vec2(1.-x,1.-vLocal.y),turn);
 vec2 sampleUV=mix(vRect.xy,vRect.zw,oriented);
 float ink=texture2D(atlas,sampleUV).a;
 float coverage=smoothstep(inkLow,inkHigh,ink);
 if(coverage<.035)discard;
 gl_FragColor=vec4(c,coverage*opacityScale);
}`;

export default function Botanical({id,typography,reduced,transition=null,sharedTimeRef,sceneOpacityRef,arranged=false,densityStride=1}:{id:FlowerId;typography:boolean;reduced:boolean;transition?:FlowerTransition|null;sharedTimeRef?:React.RefObject<number>;sceneOpacityRef?:React.RefObject<number>;arranged?:boolean;densityStride?:number}){
 const group=useRef<T.Group>(null),elapsed=useRef(0);
 const points=useRef<T.Points>(null),depth=useRef<T.Mesh>(null),text=useRef<T.Mesh>(null),lines=useRef<T.LineSegments>(null);
 const profile:TypographyProfile=typographyProfiles[id];
 const repositoryDesign=id==='lavender'||id==='hydrangea';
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
   // Six plants share the same canvas. Retain the complete depth mesh, but
   // deterministically sample the point cloud at bouquet scale.
   const sparse=(values:Float32Array)=>{
     if(densityStride<=1)return values;
     const sample=new Float32Array(Math.ceil(values.length/3/densityStride)*3);
     for(let i=0,j=0;i<values.length;i+=3*densityStride,j+=3)sample.set(values.subarray(i,i+3),j);
     return sample;
   };
   const pg=geo(sparse(d.positions),sparse(d.colors));
   pg.setAttribute('botanicalNormal',new T.BufferAttribute(sparse(d.normals),3));
   return {pg,lg:geo(d.lines,d.lineColors),mg:geo(d.vertices),surfaces:d.surfaces};
 },[id,densityStride]);
 const words=useMemo(()=>{
   if(!atlas||!typography)return null;
   const g=repositoryDesign?repositoryCalligram(r.surfaces,atlas.entries):calligram(r.surfaces,atlas.entries,profile);
   const tex=new T.CanvasTexture(atlas.canvas);
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
   return {g,tex};
 },[atlas,typography,r,repositoryDesign,profile]);
 useEffect(()=>()=>{r.pg.dispose();r.lg.dispose();r.mg.dispose();},[r]);
 useEffect(()=>()=>{words?.g.dispose();words?.tex.dispose();},[words]);
 const showText=typography&&words!==null;
 const uniforms=()=>({time:{value:0},sway:{value:styles[id]},opacityScale:{value:transition&&transition.to===id?0:1}});
 useFrame((state,dt)=>{
   elapsed.current+=Math.min(dt,.05);
   const t=reduced?0:(sharedTimeRef?.current??elapsed.current);
   const opacity=sceneOpacityRef?.current??opacityFor(id,transition,performance.now());
   if(group.current)group.current.visible=opacity>.001;
   for(const obj of [points.current,depth.current,text.current,lines.current]){
     if(!obj)continue;
     const m=obj.material as T.ShaderMaterial;m.uniforms.time.value=t;
     if(m.uniforms.opacityScale)m.uniforms.opacityScale.value=opacity;
   }
   if(points.current){
     const m=points.current.material as T.ShaderMaterial;
     m.uniforms.pixelRatio.value=state.gl.getPixelRatio();m.uniforms.textMode.value=showText?1:0;
   }
   if(group.current)group.current.rotation.y=reduced||arranged?0:.22*Math.sin(t*.19);
 });
 return <group ref={group}>
   <mesh ref={depth} geometry={r.mg} renderOrder={0} frustumCulled={false}>
     <shaderMaterial colorWrite={false} side={T.DoubleSide} polygonOffset polygonOffsetFactor={2} polygonOffsetUnits={4} uniforms={uniforms()}
       vertexShader={`${motion} void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(living(position),1.);}`} fragmentShader="void main(){gl_FragColor=vec4(0.);}"/>
   </mesh>
   <points ref={points} geometry={r.pg} renderOrder={1} frustumCulled={false}>
     <shaderMaterial vertexColors transparent depthWrite={false} uniforms={{...uniforms(),pixelRatio:{value:1},textMode:{value:showText?1:0},supportOpacity:{value:profile.supportOpacity},headGain:{value:profile.headGain??1},headTint:{value:new T.Color(profile.headTint).convertLinearToSRGB()},tintStrength:{value:profile.tintStrength}}} vertexShader={pointVertex} fragmentShader={pointFragment}/>
   </points>
   <lineSegments ref={lines} geometry={r.lg} visible={!showText} renderOrder={2} frustumCulled={false}>
     <shaderMaterial vertexColors transparent depthWrite={false} uniforms={uniforms()}
       vertexShader={`${motion} varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(living(position),1.);}`}
       fragmentShader="uniform float opacityScale;varying vec3 c;void main(){gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(.5)),.13*opacityScale);}"/>
   </lineSegments>
   {words&&<mesh ref={text} geometry={words.g} frustumCulled={false} renderOrder={3}>
     <shaderMaterial vertexColors side={T.DoubleSide} transparent depthWrite polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-4} uniforms={{...uniforms(),atlas:{value:words.tex},inkLow:{value:profile.inkLow??.17},inkHigh:{value:profile.inkHigh??.48},inkTint:{value:new T.Color(profile.inkTint??'#ffffff').convertLinearToSRGB()},highlight:{value:profile.highlight},exposure:{value:profile.exposure}}} vertexShader={textVertex} fragmentShader={textFragment}/>
   </mesh>}
 </group>;
}
