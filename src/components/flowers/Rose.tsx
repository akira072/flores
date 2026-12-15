'use client';
import {useMemo,useRef,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {generateRose} from '@/engine/geometry/rose';
const phrases=['I love you','Je t’aime','Te amo','Ti amo','Ich liebe dich','Eu te amo','愛してる','사랑해','我爱你','मैं तुमसे प्यार करता हूँ','أحبك','Я тебя люблю','Seni seviyorum','Σ’ αγαπώ','Ik hou van jou','Kocham cię'];
export default function Rose({typography=false,reduced=false}:{typography?:boolean;reduced?:boolean}){
 const group=useRef<T.Group>(null), points=useRef<T.Points>(null), elapsed=useRef(0);
 const r=useMemo(()=>{const d=generateRose();const geo=(p:Float32Array,c?:Float32Array)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));if(c)g.setAttribute('color',new T.BufferAttribute(c,3));return g;};
 const pg=geo(d.positions,d.colors),lg=geo(d.lines,d.lineColors),mg=geo(d.vertices);mg.computeVertexNormals();
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const ctx=canvas.getContext('2d')!;ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='22px sans-serif';phrases.forEach((s,i)=>{ctx.fillText(s,128+(i%2)*256,32+Math.floor(i/2)*64,244);});const tex=new T.CanvasTexture(canvas);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
 const ids=new Float32Array(d.positions.length/3);for(let i=0;i<ids.length;i++)ids[i]=i%16;pg.setAttribute('phrase',new T.BufferAttribute(ids,1));
 return {pg,lg,mg,tex};},[]);
 useEffect(()=>()=>{r.pg.dispose();r.lg.dispose();r.mg.dispose();r.tex.dispose();},[r]);
 useFrame((_,dt)=>{elapsed.current+=dt;if(group.current){const t=reduced?1:Math.min(1,elapsed.current/2.5);const s=1-(1-t)**3;group.current.scale.setScalar(Math.max(.001,s));group.current.rotation.y+=reduced?0:dt*.12;}if(points.current){const m=points.current.material as T.ShaderMaterial;m.uniforms.uText.value=typography?1:0;}});
 return <group ref={group}>
 <mesh geometry={r.mg} renderOrder={0}><meshBasicMaterial colorWrite={false} side={T.DoubleSide} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={2}/></mesh>
 <points ref={points} geometry={r.pg} renderOrder={1}><shaderMaterial vertexColors transparent depthWrite={false} uniforms={{uText:{value:typography?1:0},atlas:{value:r.tex}}} vertexShader={`attribute float phrase; varying vec3 c; varying float id; uniform float uText; void main(){c=color;id=phrase;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=mix(1.7,clamp(95./-p.z,7.,22.),uText);}`} fragmentShader={`varying vec3 c;varying float id;uniform float uText;uniform sampler2D atlas;void main(){float a;if(uText>.5){vec2 uv=vec2((mod(id,2.)+gl_PointCoord.x)/2.,1.-(floor(id/2.)+gl_PointCoord.y)/8.);a=texture2D(atlas,uv).a;}else{a=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));}if(a<.08)discard;gl_FragColor=vec4(c,a);}`}/></points>
 <lineSegments geometry={r.lg} renderOrder={2}><lineBasicMaterial vertexColors transparent opacity={typography ? 0 : 0.24} depthWrite={false}/></lineSegments>
 </group>;
}
