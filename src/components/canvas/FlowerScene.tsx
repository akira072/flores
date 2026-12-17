'use client';
import {Canvas,useFrame} from '@react-three/fiber';
import {useRef,useState} from 'react';
import {PerspectiveCamera} from 'three';
import {OrbitControls,Sparkles} from '@react-three/drei';
import Botanical from '@/components/flowers/Botanical';
import ParticleMorph from '@/components/flowers/ParticleMorph';
import {sampleTransition,type FlowerTransition} from '@/engine/transitions/timeline';
import type {FlowerId} from '@/data/flowers';

const colors={rose:'#ff80ac',lily:'#fff4cc',tulip:'#ff9a92',sunflower:'#ffc65b',lavender:'#bda0ff',hydrangea:'#9dcaff'};
const cameraHeight:Record<FlowerId,number>={rose:2.65,lily:3.25,tulip:2.35,sunflower:3.65,lavender:2.25,hydrangea:2.65};
function CameraMotion({id,reduced,transition,sharedTimeRef,initial,onReady}:{id:FlowerId;reduced:boolean;transition:FlowerTransition|null;sharedTimeRef:React.RefObject<number>;initial:FlowerId;onReady:(from:FlowerId,to:FlowerId)=>void}){
 const height=useRef(cameraHeight[initial]),intro=useRef(0),ready=useRef<FlowerTransition|null>(null);
 useFrame(({camera},dt)=>{
   sharedTimeRef.current=reduced?0:sharedTimeRef.current+Math.min(dt,.05);
   if(transition&&transition.started===null&&ready.current!==transition){
     ready.current=transition;
     onReady(transition.from,transition.to);
   }
   const f=transition?sampleTransition(transition,performance.now()):null;
   const target=transition&&f?cameraHeight[transition.from]+(cameraHeight[transition.to]-cameraHeight[transition.from])*f.travel:cameraHeight[id];
   camera.position.y+=target-height.current;height.current=target;
   if(!reduced&&intro.current<1.4&&camera instanceof PerspectiveCamera){
     intro.current+=dt;const t=Math.min(1,intro.current/1.4);camera.fov=43+5*(1-t)**2;camera.updateProjectionMatrix();
   }
 },-2);
 return null;
}
export default function FlowerScene({id,typography,reduced,transition,onReady}:{id:FlowerId;typography:boolean;reduced:boolean;transition:FlowerTransition|null;onReady:(from:FlowerId,to:FlowerId)=>void}){
 const [initial]=useState(id);
 const [camera]=useState(()=>({position:[0,cameraHeight[id],9.1] as [number,number,number],fov:43}));
 const sharedTimeRef=useRef(0);
 const ids=transition?[transition.from,transition.to]:[id];
 return <Canvas camera={camera} dpr={[1,1.5]} gl={{alpha:true,preserveDrawingBuffer:false}}>
   <CameraMotion id={id} initial={initial} reduced={reduced} transition={transition} sharedTimeRef={sharedTimeRef} onReady={onReady}/>
   {ids.map(flower=><Botanical key={flower} id={flower} typography={typography} reduced={reduced} transition={transition} sharedTimeRef={sharedTimeRef}/>)}
   {transition&&!transition.reduced&&<ParticleMorph key={transition.from+'-'+transition.to} transition={transition} sharedTimeRef={sharedTimeRef}/>}
   {!reduced&&<Sparkles count={85} scale={[7,6,5]} size={1.6} speed={.15} opacity={.35} color={colors[id]}/>}
   <OrbitControls target={[0,-.10,0]} enablePan={false} enableDamping={!reduced} minDistance={3} maxDistance={14} minPolarAngle={.3} maxPolarAngle={1.65}/>
 </Canvas>;
}
