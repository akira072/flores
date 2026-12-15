'use client';
import {useMemo,useRef,useEffect} from 'react';
import {useFrame} from '@react-three/fiber';
import * as T from 'three';
import {calligram} from '@/engine/geometry/calligram';
import {generateFlower} from '@/engine/geometry/collection';
import {phrases,type FlowerId} from '@/data/flowers';
const styles={rose:[.24,.65],lily:[.38,.45],tulip:[.29,.8],sunflower:[.42,.35],lavender:[.65,.6],hydrangea:[.33,.4]} as const;
const motion=`uniform float time;uniform float bloom;uniform float sway;uniform float curl;
vec3 living(vec3 p){float h=max(0.,p.y+2.95);float head=smoothstep(.65,1.15,p.y);float r=length(p.xz);float open=smoothstep(0.,1.,bloom);p.xz*=mix(1.,mix(.20,1.,open),head);p.y+=head*(1.-open)*r*curl;float a=head*(1.-open)*.65; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p.x+=sin(time*sway+h*.65)*.018*h*h;p.z+=sin(time*sway*.7+h*.4)*.009*h*h;p.xz*=1.+head*.012*sin(time*1.2+p.y*2.);return p;}`;
const vertex=`${motion} varying vec3 c;varying float shimmer;uniform float pixelRatio;void main(){c=color;vec3 p=living(position);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;shimmer=.83+.17*sin(position.x*19.+position.z*12.+time*1.6);gl_PointSize=clamp(15./-mv.z,1.1,4.)*pixelRatio;}`;
const fragment=`varying vec3 c;varying float shimmer;uniform float textMode;void main(){float r=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(.12,1.,r);if(a<.015)discard;vec3 tint=pow(max(c,vec3(.001)),vec3(.48));gl_FragColor=vec4(tint*(.85+.35*shimmer),a*shimmer*mix(1.,.24,textMode));}`;
export default function Botanical({id,typography,reduced}:{id:FlowerId;typography:boolean;reduced:boolean}){
 const group=useRef<T.Group>(null),elapsed=useRef(0),points=useRef<T.Points>(null),depth=useRef<T.Mesh>(null),text=useRef<T.Mesh>(null),lines=useRef<T.LineSegments>(null);
 const r=useMemo(()=>{
 const d=generateFlower(id);const geo=(p:Float32Array,c?:Float32Array)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));if(c)g.setAttribute('color',new T.BufferAttribute(c,3));return g;};
 const pg=geo(d.positions,d.colors),lg=geo(d.lines,d.lineColors),mg=geo(d.vertices);
 const canvas=document.createElement('canvas');canvas.width=4096;canvas.height=2048;const ctx=canvas.getContext('2d')!;ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='88px "Noto Sans", sans-serif';phrases.forEach((p,i)=>ctx.fillText(p[2],(i%4+.5)*1024,(Math.floor(i/4)+.5)*256,980));const tex=new T.CanvasTexture(canvas);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;
 const aspects=phrases.map(p=>Math.max(1,ctx.measureText(p[2]).width/88));
 // Each atlas cell is filled horizontally and vertically to match its measured ribbon.
 ctx.clearRect(0,0,canvas.width,canvas.height);
 phrases.forEach((p,i)=>{ctx.save();ctx.translate((i%4+.5)*1024,(Math.floor(i/4)+.5)*256);ctx.scale(980/Math.max(1,ctx.measureText(p[2]).width),2.45);ctx.fillText(p[2],0,0);ctx.restore();});
 const tg=calligram(d.surfaces,aspects);
 return {pg,lg,mg,tg,tex};},[id]);
 useEffect(()=>()=>{r.pg.dispose();r.lg.dispose();r.mg.dispose();r.tg.dispose();r.tex.dispose();},[r]);
 const uniforms=()=>({time:{value:0},bloom:{value:reduced?1:0},sway:{value:styles[id][0]},curl:{value:styles[id][1]}});
 useFrame((state,dt)=>{elapsed.current+=Math.min(dt,.05);const t=reduced?0:elapsed.current;const b=reduced?1:Math.min(1,elapsed.current/3.8);for(const obj of [points.current,depth.current,text.current,lines.current]){if(!obj)continue;const m=obj.material as T.ShaderMaterial;m.uniforms.time.value=t;m.uniforms.bloom.value=b;}if(points.current){const m=points.current.material as T.ShaderMaterial;m.uniforms.pixelRatio.value=state.gl.getPixelRatio();m.uniforms.textMode.value=typography?1:0;}if(group.current)group.current.rotation.y=reduced?0:.22*Math.sin(t*.19);});
 return <group ref={group}>
 <mesh ref={depth} geometry={r.mg} renderOrder={0} frustumCulled={false}><shaderMaterial colorWrite={false} side={T.DoubleSide} polygonOffset polygonOffsetFactor={2} polygonOffsetUnits={4} uniforms={uniforms()} vertexShader={`${motion} void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(living(position),1.);}`} fragmentShader={'void main(){gl_FragColor=vec4(0.);}'}/></mesh>
 <points ref={points} geometry={r.pg} renderOrder={1} frustumCulled={false}><shaderMaterial vertexColors transparent depthWrite={false} uniforms={{...uniforms(),pixelRatio:{value:1},textMode:{value:typography?1:0}}} vertexShader={vertex} fragmentShader={fragment}/></points>
 <lineSegments ref={lines} geometry={r.lg} visible={!typography} renderOrder={2} frustumCulled={false}><shaderMaterial vertexColors transparent depthWrite={false} uniforms={uniforms()} vertexShader={`${motion} varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(living(position),1.);}`} fragmentShader={'varying vec3 c;void main(){gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(.5)),.18);}'}/></lineSegments>
 <mesh ref={text} geometry={r.tg} visible={typography} frustumCulled={false} renderOrder={2}><shaderMaterial vertexColors side={T.DoubleSide} depthWrite polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-4} uniforms={{...uniforms(),atlas:{value:r.tex}}} vertexShader={`${motion} varying vec2 vUv;varying vec3 c;void main(){vUv=uv;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(living(position),1.);}`} fragmentShader={`uniform sampler2D atlas;varying vec2 vUv;varying vec3 c;void main(){float a=texture2D(atlas,vUv).a;if(a<.28)discard;gl_FragColor=vec4(mix(pow(max(c,vec3(.01)),vec3(.42)),vec3(1.),.22),1.);}`}/></mesh>
 </group>;
}
