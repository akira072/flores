import type {Surface} from './calligram';
import * as T from 'three';
import {pigment,surfaceNormal,type SurfaceKind} from './surfaceDetail';
import {generateRose} from './rose';
import type {FlowerId} from '@/data/flowers';
export function generateFlower(id:FlowerId){
 if(id==='rose') return generateRose(62000);
 const surfaces:Surface[]=[];
 const positions:number[]=[],colors:number[]=[],normals:number[]=[],vertices:number[]=[],lines:number[]=[],lineColors:number[]=[];
 let seed=123;const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
 const tau=Math.PI*2;
 function surface(fn:(u:number,v:number)=>T.Vector3,n:number,base:string,tip:string,res=16,axial=false,kind:SurfaceKind=axial?'stem':'petal'){
 const a=new T.Color(base),b=new T.Color(tip);
 const color=(u:number,v:number)=>pigment(a.clone().lerp(b,u),kind,u,v,id);
 surfaces.push({fn,axial,color});
 for(let i=0;i<n;i++){const u=random(),v=random()*2-1;positions.push(...fn(u,v).toArray());colors.push(...color(u,v).multiplyScalar(.78+.22*random()).toArray());normals.push(...surfaceNormal(fn,u,v).toArray());}
 for(let i=0;i<res;i++)for(let j=0;j<8;j++){const p=fn(i/res,j/4-1),q=fn((i+1)/res,j/4-1),r=fn((i+1)/res,(j+1)/4-1),s=fn(i/res,(j+1)/4-1);vertices.push(...p.toArray(),...q.toArray(),...r.toArray(),...p.toArray(),...r.toArray(),...s.toArray());}
 for(let i=0;i<res;i++){lines.push(...fn(i/res,0).toArray(),...fn((i+1)/res,0).toArray());lineColors.push(...b.toArray(),...b.toArray());}
 }
 const stem=(u:number)=>V(.12*Math.sin(u*4),.85-3.8*u,.08*Math.sin(u*3));
 surface((u,v)=>stem(u).add(V(.045*Math.cos(v*Math.PI),0,.045*Math.sin(v*Math.PI))),3500,'#39894b','#8ee6a0',48,true);
 for(let j=0;j<3;j++){const a=j*2.4,b=stem(.27+j*.19);surface((u,v)=>{const w=(id==='lavender'?.13:.34)*Math.sin(Math.PI*u)**.8;return b.clone().add(V(Math.cos(a)*u-Math.sin(a)*v*w,.7*u-.18*v*v*Math.sin(Math.PI*u),Math.sin(a)*u+Math.cos(a)*v*w));},1800,'#277b42','#a1e7a2',16,false,'leaf');}
 function petal(center:T.Vector3,a:number,length:number,width:number,rise:number,base:string,tip:string,n=1800,cup=false){surface((u,v)=>{const w=width*Math.sin(Math.PI*u*.96)**.8*(1+.07*Math.sin(u*19+a));const r=length*(cup?Math.sin(u*1.8):u);return center.clone().add(V(Math.cos(a)*r-Math.sin(a)*w*v,rise*u+.22*v*v*Math.sin(Math.PI*u)-(cup?0:.48*u**4)+.045*Math.sin(u*21+a+v*5)*u**3,Math.sin(a)*r+Math.cos(a)*w*v));},n,base,tip);}
 if(id==='lily'||id==='tulip'){
 const lily=id==='lily';for(let j=0;j<6;j++)petal(V(0,.85+(j%2)*.06,0),j*tau/6,lily?1.65:.85,lily?.48:.53,lily?.85:1.65,lily?'#b4c99a':'#bd315d',lily?'#fff9df':'#ffadba',6500,!lily);
 for(let j=0;j<6;j++){const a=j*tau/6;surface((u,v)=>V(.32*u*Math.cos(a)+.025*Math.cos(v*Math.PI),.85+u*(lily?1.1:.75),.32*u*Math.sin(a)+.025*Math.sin(v*Math.PI)),250,'#d3ba63','#ffe6a0',24,true,'center');
 surface((u,v)=>V((.32+.11*Math.sin(Math.PI*u))*Math.cos(a)+.055*Math.cos(v*Math.PI),.85+(lily?1.1:.75)+.19*u,(.32+.11*Math.sin(Math.PI*u))*Math.sin(a)+.055*Math.sin(v*Math.PI)),180,'#a66b27','#ffd17a',12,true,'center');}
 surface((u,v)=>V(.065*Math.cos(v*Math.PI),.85+u*(lily?1.35:1.05),.065*Math.sin(v*Math.PI)),650,'#83b75a','#e5f4a1',24,true,'center');
 surface((u,v)=>V(.12*Math.sin(Math.PI*u)*Math.cos(v*Math.PI),.85+(lily?1.35:1.05)+.18*u,.12*Math.sin(Math.PI*u)*Math.sin(v*Math.PI)),350,'#a8ca64','#fff0a2',16,true,'center');
 }else if(id==='sunflower'){
 for(let j=0;j<34;j++)petal(V(.43*Math.cos(j*tau/34),.85,.43*Math.sin(j*tau/34)),j*tau/34,1.05,.19,.22,'#d98a12','#ffe36a',950);
 for(let j=0;j<28;j++)petal(V(.42*Math.cos((j+.5)*tau/28),.79,.42*Math.sin((j+.5)*tau/28)),(j+.5)*tau/28,1.18,.17,.08,'#b86b12','#ffc44d',650);
 for(let ring=0;ring<8;ring++){const r0=ring*.073,r1=(ring+1)*.073;surface((u,v)=>{const r=r0+(r1-r0)*u,a=v*Math.PI+ring*.38;return V(r*Math.cos(a),1.03+.12*(1-r),r*Math.sin(a));},240,ring%2?'#98602c':'#c48b38','#e3a84b',12,false,'center');}
 for(let i=0;i<620;i++){const r=.57*Math.sqrt(i/620),a=i*2.399963;const p=V(r*Math.cos(a),1.03+.12*(1-r),r*Math.sin(a));for(let k=0;k<12;k++){positions.push(...p.clone().add(V((random()-.5)*.035,random()*.025,(random()-.5)*.035)).toArray());colors.push(...new T.Color(i%3?'#98602c':'#e3a84b').toArray());normals.push(0,1,0);}}
 }else if(id==='lavender'){
 for(let j=0;j<15;j++)for(let k=0;k<5;k++){const a=k*tau/5+j*.7,r=.26*(1-j/20);petal(V(r*Math.cos(a),.6+j*.12,r*Math.sin(a)),a,.25,.10,.16,'#6539a9','#d4adff',420);}
 }else{
 for(let j=0;j<42;j++){const y=(j+.5)/42,a=j*2.399963,r=Math.sqrt(1-y*y)*1.12;const c=V(r*Math.cos(a),.85+y*1.1,r*Math.sin(a));for(let k=0;k<4;k++)petal(c,k*tau/4+a,.25,.13,.12,j%3===0?'#7656bb':'#5277c9',j%3===0?'#e0c5ff':'#bcdcff',300);surface((u,v)=>c.clone().add(V(.065*u*Math.cos(v*Math.PI),.045+.025*(1-u),.065*u*Math.sin(v*Math.PI))),90,'#9a85d4','#fff2ce',8,false,'center');}
 }
 return {surfaces,normals:new Float32Array(normals),positions:new Float32Array(positions),colors:new Float32Array(colors),vertices:new Float32Array(vertices),lines:new Float32Array(lines),lineColors:new Float32Array(lineColors)};
}
