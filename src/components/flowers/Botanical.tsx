'use client';
import {useMemo,useRef,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {generateFlower} from '@/engine/geometry/collection';
import {phrases,type FlowerId} from '@/data/flowers';
export default function Botanical({id,typography,reduced}:{id:FlowerId;typography:boolean;reduced:boolean}){
 const group=useRef<T.Group>(null),elapsed=useRef(0);
 const r=useMemo(()=>{
 const d=generateFlower(id);const geo=(p:Float32Array,c?:Float32Array)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));if(c)g.setAttribute('color',new T.BufferAttribute(c,3));return g;};
 const pg=geo(d.positions,d.colors),lg=geo(d.lines,d.lineColors),mg=geo(d.vertices);
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;const ctx=canvas.getContext('2d')!;ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='40px "Noto Sans", sans-serif';phrases.forEach((p,i)=>ctx.fillText(p[2],(i%4+.5)*512,(Math.floor(i/4)+.5)*128,490));const tex=new T.CanvasTexture(canvas);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
 const tg=new T.InstancedBufferGeometry();const quad=new T.PlaneGeometry(1,1);tg.setIndex(quad.index!.clone());tg.setAttribute('position',quad.attributes.position.clone());tg.setAttribute('uv',quad.attributes.uv.clone());quad.dispose();const offsets:number[]=[],cols:number[]=[],ids:number[]=[];for(let i=0;i<d.positions.length/3;i+=12){offsets.push(d.positions[i*3],d.positions[i*3+1],d.positions[i*3+2]);cols.push(d.colors[i*3],d.colors[i*3+1],d.colors[i*3+2]);ids.push(ids.length%phrases.length);}tg.setAttribute('offset',new T.InstancedBufferAttribute(new Float32Array(offsets),3));tg.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(cols),3));tg.setAttribute('phrase',new T.InstancedBufferAttribute(new Float32Array(ids),1));tg.instanceCount=ids.length;
 return {pg,lg,mg,tg,tex};},[id]);
 useEffect(()=>()=>{r.pg.dispose();r.lg.dispose();r.mg.dispose();r.tg.dispose();r.tex.dispose();},[r]);
 useFrame((_,dt)=>{elapsed.current+=dt;if(group.current){const t=reduced?1:Math.min(1,elapsed.current/1.8);group.current.scale.setScalar(Math.max(.001,1-(1-t)**3));group.current.rotation.y+=reduced?0:dt*.10;}});
 return <group ref={group}>
 <mesh geometry={r.mg} renderOrder={0}><meshBasicMaterial colorWrite={false} side={T.DoubleSide} polygonOffset polygonOffsetFactor={2} polygonOffsetUnits={4}/></mesh>
 <points geometry={r.pg} visible={!typography} renderOrder={1}><pointsMaterial vertexColors size={.018} sizeAttenuation transparent opacity={.95} depthWrite={false}/></points>
 <lineSegments geometry={r.lg} visible={!typography} renderOrder={2}><lineBasicMaterial vertexColors transparent opacity={.28} depthWrite={false}/></lineSegments>
 <mesh geometry={r.tg} visible={typography} frustumCulled={false} renderOrder={2}><shaderMaterial transparent depthWrite={false} uniforms={{atlas:{value:r.tex}}} vertexShader={`attribute vec3 offset;attribute vec3 tint;attribute float phrase;varying vec2 vUv;varying vec3 c;varying float id;void main(){vUv=uv;c=tint;id=phrase;vec4 p=modelViewMatrix*vec4(offset,1.);p.xy+=position.xy*vec2(.30,.075);p.z+=.025;gl_Position=projectionMatrix*p;}`} fragmentShader={`uniform sampler2D atlas;varying vec2 vUv;varying vec3 c;varying float id;void main(){vec2 uv=vec2((mod(id,4.)+vUv.x)/4.,1.-(floor(id/4.)+1.-vUv.y)/8.);float a=texture2D(atlas,uv).a;if(a<.12)discard;gl_FragColor=vec4(pow(max(c,vec3(.01)),vec3(.45)),a);}`}/></mesh>
 </group>;
}
