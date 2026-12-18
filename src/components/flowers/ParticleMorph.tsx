'use client';
import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {getFlowerData} from '@/engine/geometry/cache';
import {pairParticles} from '@/engine/transitions/particlePairs';
import {styles,motion,light} from '@/engine/transitions/flowerShaders';
import {sampleTransition,type SpeciesTransition} from '@/engine/transitions/timeline';

const vertex=`${motion} ${light}
attribute vec3 targetPosition;attribute vec3 targetColor;
attribute vec3 sourceNormal;attribute vec3 targetNormal;attribute vec2 weights;
uniform float travel;uniform float pixelRatio;uniform float opacityScale;
varying vec3 pigment;varying float alpha;
void main(){
 float t=travel;vec3 p=mix(position,targetPosition,t);
 // Small, deterministic curved paths; no falling particles and no drift at endpoints.
 float arc=sin(3.14159265*t);
 float move=min(1.,length(targetPosition-position));
 float phase=dot(position,vec3(3.1,4.3,2.7));
 p+=vec3(sin(phase),.45*cos(phase*1.7),cos(phase))*arc*move*.23;
 vec4 mv=modelViewMatrix*vec4(living(p),1.);
 gl_Position=projectionMatrix*mv;
 vec3 normal=mix(sourceNormal,targetNormal,t);
 if(length(normal)<.001)normal=sourceNormal;
 pigment=lit(mix(color,targetColor,t),normalMatrix*normal,-mv.xyz);
 alpha=mix(weights.x,weights.y,t)*opacityScale;
 gl_PointSize=clamp(20./max(.1,-mv.z),1.2,4.6)*pixelRatio;
}`;
const fragment=`varying vec3 pigment;varying float alpha;
void main(){
 float r=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.16,1.,r))*alpha;
 if(a<.015)discard;gl_FragColor=vec4(pigment,a);
}`;

export default function ParticleMorph({transition,sharedTimeRef}:{transition:SpeciesTransition;sharedTimeRef:React.RefObject<number>}){
 const points=useRef<T.Points>(null);
 const {from,to}=transition;
 const geometry=useMemo(()=>{
   const p=pairParticles(getFlowerData(from),getFlowerData(to));
   const g=new T.BufferGeometry();
   for(const [name,data,size] of [
     ['position',p.positions,3],['targetPosition',p.targets,3],['color',p.colors,3],
     ['targetColor',p.targetColors,3],['sourceNormal',p.normals,3],['targetNormal',p.targetNormals,3],['weights',p.weights,2]
   ] as const)g.setAttribute(name,new T.BufferAttribute(data,size));
   return g;
 },[from,to]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(({gl})=>{
   if(!points.current)return;
   const f=sampleTransition(transition,performance.now()),t=sharedTimeRef.current;
   const m=points.current.material as T.ShaderMaterial;
   points.current.visible=f.morph>.001;
   if(!points.current.visible)return;
   points.current.rotation.y=.22*Math.sin(t*.19);
   m.uniforms.time.value=t;m.uniforms.sway.value=T.MathUtils.lerp(styles[from],styles[to],f.travel);
   m.uniforms.travel.value=f.travel;m.uniforms.opacityScale.value=f.morph;m.uniforms.pixelRatio.value=gl.getPixelRatio();
 });
 return <points ref={points} geometry={geometry} frustumCulled={false} renderOrder={2}>
   <shaderMaterial vertexColors transparent depthWrite={false} uniforms={{time:{value:0},sway:{value:styles[from]},travel:{value:0},opacityScale:{value:0},pixelRatio:{value:1}}} vertexShader={vertex} fragmentShader={fragment}/>
 </points>;
}
