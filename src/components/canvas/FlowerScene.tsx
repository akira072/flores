'use client';
import {Canvas,useFrame} from '@react-three/fiber';
import {useRef} from 'react';
import {PerspectiveCamera} from 'three';
import {OrbitControls, Sparkles} from '@react-three/drei';
import Botanical from '@/components/flowers/Botanical';
import type {FlowerId} from '@/data/flowers';
const colors={rose:'#ff80ac',lily:'#fff4cc',tulip:'#ff9a92',sunflower:'#ffc65b',lavender:'#bda0ff',hydrangea:'#9dcaff'};
function CameraIntro({reduced}:{reduced:boolean}){const elapsed=useRef(0);useFrame(({camera},dt)=>{if(reduced||elapsed.current>=1.4)return;elapsed.current+=dt;const t=Math.min(1,elapsed.current/1.4);if (!(camera instanceof PerspectiveCamera)) return;camera.fov=43+5*(1-t)**2;camera.updateProjectionMatrix();});return null;}
// Taller flowers need extra headroom; open radial flowers benefit from a higher angle.
const cameraHeight:Record<FlowerId,number>={rose:2.65,lily:3.25,tulip:2.35,sunflower:3.65,lavender:2.25,hydrangea:2.65};
export default function FlowerScene({id,typography,reduced}:{id:FlowerId;typography:boolean;reduced:boolean}){return <Canvas camera={{position:[0,cameraHeight[id],9.1],fov:43}} dpr={[1,1.5]} gl={{alpha:true,preserveDrawingBuffer:false}}><CameraIntro reduced={reduced}/><Botanical key={`botanical-${id}`} id={id} typography={typography} reduced={reduced}/>{!reduced&&<Sparkles key={`sparkles-${id}`} count={85} scale={[7,6,5]} size={1.6} speed={.15} opacity={.35} color={colors[id]}/>}<OrbitControls target={[0,-.10,0]} enablePan={false} enableDamping={!reduced} minDistance={3} maxDistance={14} minPolarAngle={.3} maxPolarAngle={1.65}/></Canvas>}
