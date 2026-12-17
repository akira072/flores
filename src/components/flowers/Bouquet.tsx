'use client';
import {useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import Botanical from './Botanical';
import {bouquetPlacements,bouquetTransform,type BouquetPlacement} from '@/engine/geometry/bouquet';
import {clamp01,ease,sampleTransition,opacityFor,type FlowerTransition} from '@/engine/transitions/timeline';
import type {Atlas} from '@/engine/typography/atlas';

type Props={atlas:Atlas|null;reduced:boolean;transition:FlowerTransition|null;sharedTimeRef:React.RefObject<number>};
function BouquetFlower({placement,index,atlas,reduced,transition,sharedTimeRef}:Props&{placement:BouquetPlacement;index:number}){
 const root=useRef<T.Group>(null),opacityRef=useRef(1);
 const fit=useMemo(()=>bouquetTransform(placement),[placement]);
 useFrame(()=>{
   if(!root.current)return;
   const now=performance.now();
   const entering=transition?.to==='bouquet';
   const frame=transition?sampleTransition(transition,now):null;
   let progress=1,opacity=opacityFor('bouquet',transition,now);
   if(entering&&frame&&!reduced){
     // Whole flowers arrive in a staggered sequence; each petal is already formed.
     const start=.35+index*.045;
     const end=.84+index*.032;
     progress=ease(clamp01((frame.progress-start)/(end-start)));
     opacity=progress;
   }
   opacityRef.current=opacity;
   root.current.visible=opacity>.001;
   root.current.position.copy(fit.anchor);
   if(entering&&!reduced){
     root.current.position.x+=(placement.head[0]-placement.anchor[0])*.32*(1-progress);
     root.current.position.y-=.70*(1-progress);
     root.current.position.z-=.38*(1-progress);
   }
   root.current.quaternion.copy(fit.quaternion);
   root.current.scale.setScalar(fit.scale);
 },-1);
 return <group ref={root} position={fit.anchor} quaternion={fit.quaternion} scale={fit.scale}>
   <group position={[0,2.95,0]}>
     <Botanical id={placement.id} atlas={atlas} reduced={reduced} sharedTimeRef={sharedTimeRef}
       sceneOpacityRef={opacityRef} arranged densityStride={2}/>
   </group>
 </group>;
}
export default function Bouquet(props:Props){
 return <group>{bouquetPlacements.map((placement,index)=>
   <BouquetFlower key={placement.id} placement={placement} index={index} {...props}/>
 )}</group>;
}
