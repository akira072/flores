'use client';
import {Canvas} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import Botanical from '@/components/flowers/Botanical';
import type {FlowerId} from '@/data/flowers';
export default function FlowerScene({id,typography,reduced}:{id:FlowerId;typography:boolean;reduced:boolean}){return <Canvas camera={{position:[0,2,8],fov:43}} dpr={[1,1.5]}><color attach="background" args={['#000']}/><Botanical key={id} id={id} typography={typography} reduced={reduced}/><OrbitControls target={[0,-.4,0]} enablePan={false} minDistance={3} maxDistance={14} minPolarAngle={.3} maxPolarAngle={1.65}/></Canvas>}
