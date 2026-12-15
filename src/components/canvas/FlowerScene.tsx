"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Rose from "@/components/flowers/Rose";

export default function FlowerScene() {
  return (
    <Canvas
      camera={{
        position: [0, 0, 9],
        fov: 45,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={["#000000"]} />

      <Rose />

      <OrbitControls
        enablePan={false}
        enableDamping
        enableZoom
        dampingFactor={0.06}
        minDistance={5}
        maxDistance={15}
        target={[0, -0.35, 0]}
      />
    </Canvas>
  );
}