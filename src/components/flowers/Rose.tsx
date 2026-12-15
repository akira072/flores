"use client";
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateRose } from '@/engine/geometry/rose';

const vertex = `varying vec3 vColor; uniform float uTime; uniform float uSize;
void main(){vColor=color; vec3 p=position; float w=clamp((p.y+3.0)/5.0,0.0,1.0); p.x+=sin(uTime*0.8+p.y)*0.055*w*w; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(uSize*9.0/max(1.0,-mv.z),1.0,4.0);}`;
const fragment = `varying vec3 vColor; void main(){float d=length(gl_PointCoord-0.5); if(d>0.5) discard; gl_FragColor=vec4(vColor,1.0); #include <colorspace_fragment>\n}`.replace('; #include',';\n#include');
const lineFragment = `varying vec3 vColor; void main(){gl_FragColor=vec4(vColor,0.35);\n#include <colorspace_fragment>\n}`;
export default function Rose(){
 const group=useRef<THREE.Group>(null);
 const data=useMemo(()=>generateRose(),[]);
 const resources=useMemo(()=>{
   const geometry=(p:Float32Array,c:Float32Array)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;};
   const uniforms={uTime:{value:0},uSize:{value:2.0}};
   const points=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,vertexColors:true,uniforms});
   const lines=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:lineFragment,vertexColors:true,uniforms,transparent:true,depthWrite:false});
   return {pg:geometry(data.positions,data.colors),lg:geometry(data.lines,data.lineColors),points,lines,uniforms};
 },[data]);
 useEffect(()=>()=>{resources.pg.dispose();resources.lg.dispose();resources.points.dispose();resources.lines.dispose();},[resources]);
 const pointsRef = useRef<THREE.Points>(null);
const linesRef = useRef<THREE.LineSegments>(null);

useFrame(({ clock, gl }, delta) => {
  const time = clock.elapsedTime;
  const size = 1.65 * gl.getPixelRatio();

  const pointsMaterial = pointsRef.current
    ?.material as THREE.ShaderMaterial | undefined;

  const linesMaterial = linesRef.current
    ?.material as THREE.ShaderMaterial | undefined;

  if (pointsMaterial) {
    pointsMaterial.uniforms.uTime.value = time;
    pointsMaterial.uniforms.uSize.value = size;
  }

  if (linesMaterial) {
    linesMaterial.uniforms.uTime.value = time;
    linesMaterial.uniforms.uSize.value = size;
  }

  if (group.current) {
    group.current.rotation.y += delta * 0.12;
  }
});

  return (
    <group ref={group}>
      <points
        ref={pointsRef}
        geometry={resources.pg}
        material={resources.points}
      />

      <lineSegments
        ref={linesRef}
        geometry={resources.lg}
        material={resources.lines}
      />
    </group>
  );
}
