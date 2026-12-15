'use client';
import {Canvas} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import Rose from '@/components/flowers/Rose';
export default function FlowerScene({typography=false,reduced=false}:{typography?:boolean;reduced?:boolean}){return <Canvas camera={{position:[0,2,9],fov:43}} dpr={[1,1.5]}><color attach="background" args={['#000']}/><Rose typography={typography} reduced={reduced}/><OrbitControls target={[0,-.4,0]} enablePan={false} minDistance={6} maxDistance={14} minPolarAngle={.45} maxPolarAngle={1.65}/></Canvas>}
