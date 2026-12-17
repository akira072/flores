import type {Surface} from './calligram';
import * as T from 'three';
import {pigment,surfaceNormal} from './surfaceDetail';
export function generateRose(count=48000) {
 const surfaces:Surface[]=[];
 const positions:number[]=[], colors:number[]=[], normals:number[]=[], vertices:number[]=[], lines:number[]=[], lineColors:number[]=[];
 let seed=42; const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const dark=new T.Color('#b52c58'), pink=new T.Color('#ff85b1'), pale=new T.Color('#ffc0d8'), green=new T.Color('#91e6a0');
 function sample(surface:(u:number,v:number)=>T.Vector3,n:number,leaf=false,axial=false){
  const baseColor=(u:number,v:number)=>leaf?green.clone().multiplyScalar(.45+.55*u):dark.clone().lerp(pink,.25+.65*u).lerp(pale,.45*Math.pow(u,8)).multiplyScalar(.8+.2*(1-v*v));
  const col=(u:number,v:number)=>pigment(baseColor(u,v),axial?'stem':leaf?'leaf':'petal',u,v,'rose');
  surfaces.push({fn:surface,color:col,axial});
  for(let k=0;k<n;k++){const u=rand(),v=2*rand()-1;positions.push(...surface(u,v).toArray());colors.push(...col(u,v).toArray());normals.push(...surfaceNormal(surface,u,v).toArray());}
  const nu=36,nv=20;
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=surface(i/nu,2*j/nv-1),b=surface((i+1)/nu,2*j/nv-1),c=surface((i+1)/nu,2*(j+1)/nv-1),d=surface(i/nu,2*(j+1)/nv-1);vertices.push(...a.toArray(),...b.toArray(),...c.toArray(),...a.toArray(),...c.toArray(),...d.toArray());}
  for(let i=0;i<48;i++){const u=i/48;const a=surface(u,leaf?0:1),b=surface((i+1)/48,leaf?0:1);lines.push(...a.toArray(),...b.toArray());const c=col(u,1).multiplyScalar(.65);lineColors.push(...c.toArray(),...c.toArray());}
 }
 // Nested cupped petals: tall rolled center, broad reflexed outer petals.
 const layers=[{n:3,r:.23,h:1.38,w:.24},{n:5,r:.43,h:1.32,w:.40},{n:6,r:.68,h:1.20,w:.54},{n:7,r:.95,h:1.02,w:.69},{n:8,r:1.22,h:.80,w:.78}];
 layers.forEach((l,k)=>{for(let j=0;j<l.n;j++){const a=j/l.n*Math.PI*2+k*2.39996;const variation=1+.045*Math.sin(j*7+k);sample((u,v)=>{
 const base=.055+k*.045;
 const r=base+(l.r-base)*Math.sin(u*Math.PI*.48);
 const width=l.w*Math.sin(u*Math.PI*.69)**.82;
 const cup=.22*v*v*Math.sin(u*Math.PI*.8);
 const radial=r-cup*(.45+k*.1)+.12*(k/4)*u**8;
 const tangent=v*width;
 const theta=a+.35*u*(1-k/5);
 const y=.79+l.h*variation*Math.sin(u*Math.PI*(.49+k*.09))+.12*v*v*u-.10*(k/4)*u**9+.035*Math.sin(v*8+j)*u**7;
 return new T.Vector3(radial*Math.cos(theta)-tangent*Math.sin(theta),y,radial*Math.sin(theta)+tangent*Math.cos(theta));
 },Math.floor(count*.84/29));}});
 const stem=(t:number)=>new T.Vector3(.12*Math.sin(t*4),.83-3.8*t,.08*Math.sin(t*3));
 sample((u,v)=>stem(u).add(new T.Vector3(.045*Math.cos(v*Math.PI),0,.045*Math.sin(v*Math.PI))),Math.floor(count*.07),true,true);
 for(let j=0;j<3;j++){const a=j*2.4+.3,b=stem(.3+j*.18);sample((u,v)=>{const w=.34*Math.sin(Math.PI*u)**.8*(1+.06*Math.sin(u*90));return b.clone().add(new T.Vector3(Math.cos(a)*u*1.12-Math.sin(a)*v*w,.65*u-.17*v*v*Math.sin(Math.PI*u),Math.sin(a)*u*1.12+Math.cos(a)*v*w));},Math.floor(count*.03),true);}
 return {surfaces,normals:new Float32Array(normals),positions:new Float32Array(positions),colors:new Float32Array(colors),vertices:new Float32Array(vertices),lines:new Float32Array(lines),lineColors:new Float32Array(lineColors)};
}
