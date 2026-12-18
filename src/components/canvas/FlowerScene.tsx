'use client';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {PerspectiveCamera,Vector3} from 'three';
import {OrbitControls,Sparkles} from '@react-three/drei';
import Botanical from '@/components/flowers/Botanical';
import ParticleMorph from '@/components/flowers/ParticleMorph';
import Bouquet from '@/components/flowers/Bouquet';
import {SceneUnavailable} from './SceneBoundary';
import {sampleTransition,isSpeciesTransition,type FlowerTransition} from '@/engine/transitions/timeline';
import {isFlowerId,type ChapterId} from '@/data/flowers';
import type {Atlas} from '@/engine/typography/atlas';
import {evaluateQuality,newQualityWindow} from '@/engine/render/quality';

const colors={rose:'#ff80ac',lily:'#fff4cc',tulip:'#ff9a92',sunflower:'#ffc65b',lavender:'#bda0ff',hydrangea:'#9dcaff',bouquet:'#eac2dd'};
const cameraHeight:Record<ChapterId,number>={rose:2.65,lily:3.25,tulip:2.35,sunflower:3.65,lavender:2.25,hydrangea:2.65,bouquet:2.85};
const cameraDistance=(id:ChapterId)=>id==='bouquet'?10.65:9.1;
function subscribeVisibility(onChange:()=>void){document.addEventListener('visibilitychange',onChange);return()=>document.removeEventListener('visibilitychange',onChange);}
const getVisible=()=>!document.hidden;
function CameraMotion({id,reduced,transition,sharedTimeRef,initial,onReady}:{id:ChapterId;reduced:boolean;transition:FlowerTransition|null;sharedTimeRef:React.RefObject<number>;initial:ChapterId;onReady:(from:ChapterId,to:ChapterId)=>void}){
 const height=useRef(cameraHeight[initial]),distance=useRef(cameraDistance(initial)),intro=useRef(0),ready=useRef<FlowerTransition|null>(null);
 const axis=useRef(new Vector3());
 useFrame(({camera,size},dt)=>{
   sharedTimeRef.current=reduced?0:sharedTimeRef.current+Math.min(dt,.05);
   if(transition&&transition.started===null&&ready.current!==transition){
     ready.current=transition;
     onReady(transition.from,transition.to);
   }
   const f=transition?sampleTransition(transition,performance.now()):null;
   const target=transition&&f?cameraHeight[transition.from]+(cameraHeight[transition.to]-cameraHeight[transition.from])*f.travel:cameraHeight[id];
   const range=transition&&f?cameraDistance(transition.from)+(cameraDistance(transition.to)-cameraDistance(transition.from))*f.travel:cameraDistance(id);
   camera.position.y+=target-height.current;height.current=target;
   if(range!==distance.current){
     axis.current.set(camera.position.x,0,camera.position.z).normalize();
     camera.position.addScaledVector(axis.current,range-distance.current);
     distance.current=range;
   }
   if(camera instanceof PerspectiveCamera){
     if(!reduced)intro.current=Math.min(1.4,intro.current+dt);
     const baseFov=reduced?43:43+5*(1-intro.current/1.4)**2;
     // Keep the original framing except on unusually narrow portrait stages.
     // A minimum horizontal field of view prevents clipped bouquet blooms.
     const aspect=Math.max(.1,size.width/Math.max(1,size.height));
     const fov=2*Math.atan(Math.tan(baseFov*Math.PI/360)*Math.max(1,.69/aspect))*180/Math.PI;
     if(Math.abs(camera.fov-fov)>.001){camera.fov=fov;camera.updateProjectionMatrix();}
   }
 },-2);
 return null;
}
const defaultDpr: [number,number]=[1,1.5];
function AdaptiveResolution({active,onDpr}:{active:boolean;onDpr:(dpr:number)=>void}){
 const window=useRef(newQualityWindow());
 useFrame(({viewport},dt)=>{
   const next=evaluateQuality(window.current,dt,viewport.dpr,viewport.initialDpr,active);
   window.current=next.window;
   // Set the Canvas prop only when a sustained pacing change warrants it.
   if(next.dpr!==viewport.dpr)onDpr(next.dpr);
 });
 return null;
}
// Losing the WebGL context can leave transition readiness permanently
// pending. Surface the same accessible fallback instead of a frozen scene.
function CanvasHealth({onUnavailable}:{onUnavailable:()=>void}){
 const renderer=useThree(state=>state.gl);
 useEffect(()=>{
   const canvas=renderer.domElement;
   if(renderer.getContext().isContextLost()){onUnavailable();return;}
   canvas.addEventListener('webglcontextlost',onUnavailable);
   return()=>canvas.removeEventListener('webglcontextlost',onUnavailable);
 },[renderer,onUnavailable]);
 return null;
}
export default function FlowerScene({id,atlas,reduced,transition,onReady,onUnavailable}:{id:ChapterId;atlas:Atlas|null;reduced:boolean;transition:FlowerTransition|null;onReady:(from:ChapterId,to:ChapterId)=>void;onUnavailable:()=>void}){
 const visible=useSyncExternalStore(subscribeVisibility,getVisible,()=>true);
 const [initial]=useState(id);
 const [camera]=useState(()=>({position:[0,cameraHeight[id],cameraDistance(id)] as [number,number,number],fov:43}));
 const sharedTimeRef=useRef(0);
 const [dpr,setDpr]=useState<number|undefined>();
 const ids=transition?[transition.from,transition.to]:[id];
 // No continuous rendering on hidden tabs or motion-reduced idle chapters.
 const frameloop=!visible?'never':reduced&&!transition?'demand':'always';
 return <Canvas camera={camera} dpr={dpr??defaultDpr} frameloop={frameloop} fallback={<SceneUnavailable/>} gl={{alpha:true,preserveDrawingBuffer:false}}>
   <CanvasHealth onUnavailable={onUnavailable}/>
   <AdaptiveResolution key={visible&&!reduced&&!transition?'active':'idle'} active={visible&&!reduced&&!transition} onDpr={setDpr}/>
   <CameraMotion id={id} initial={initial} reduced={reduced} transition={transition} sharedTimeRef={sharedTimeRef} onReady={onReady}/>
   {ids.map(chapter=>isFlowerId(chapter)
     ?<Botanical key={chapter} id={chapter} atlas={atlas} reduced={reduced} transition={transition} sharedTimeRef={sharedTimeRef}/>
     :<Bouquet key={chapter} atlas={atlas} reduced={reduced} transition={transition} sharedTimeRef={sharedTimeRef}/>)}
   {transition&&!transition.reduced&&isSpeciesTransition(transition)&&<ParticleMorph key={transition.from+'-'+transition.to} transition={transition} sharedTimeRef={sharedTimeRef}/>}
   {!reduced&&<Sparkles count={85} scale={[7,6,5]} size={1.6} speed={.15} opacity={.35} color={colors[id]}/>}
   <OrbitControls target={[0,-.10,0]} enablePan={false} enableDamping={!reduced} minDistance={3} maxDistance={14} minPolarAngle={.3} maxPolarAngle={1.65}/>
 </Canvas>;
}
