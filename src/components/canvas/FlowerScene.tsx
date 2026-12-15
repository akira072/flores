'use client';
import {Canvas} from '@react-three/fiber';
import {OrbitControls, Sparkles} from '@react-three/drei';
import Botanical from '@/components/flowers/Botanical';
import type {FlowerId} from '@/data/flowers';
const colors={rose:'#ff80ac',lily:'#fff4cc',tulip:'#ff9a92',sunflower:'#ffc65b',lavender:'#bda0ff',hydrangea:'#9dcaff'};
export default function FlowerScene({id,typography,reduced}:{id:FlowerId;typography:boolean;reduced:boolean}){return <Canvas camera={{position:[0,2,8],fov:43}} dpr={[1,1.5]} gl={{alpha:true,preserveDrawingBuffer:false}}><Botanical key={`botanical-${id}`} id={id} typography={typography} reduced={reduced}/>{!reduced&&<Sparkles key={`sparkles-${id}`} count={85} scale={[7,6,5]} size={1.6} speed={.15} opacity={.35} color={colors[id]}/>}<OrbitControls target={[0,-.4,0]} enablePan={false} enableDamping={!reduced} minDistance={3} maxDistance={14} minPolarAngle={.3} maxPolarAngle={1.65}/></Canvas>}
