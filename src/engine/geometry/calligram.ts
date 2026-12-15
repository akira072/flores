import * as T from 'three';
export type Surface = {fn:(u:number,v:number)=>T.Vector3; color:(u:number,v:number)=>T.Color; axial?:boolean};
// Pack complete shaped phrases into non-overlapping parameter-space ribbons.
export function calligram(surfaces:Surface[], aspects:number[]){
 const p:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[];let phrase=0;
 for(const surface of surfaces){
  const {color}=surface;
  const fn=surface.axial ? (u:number,v:number)=>surface.fn((v+1)/2,2*u-1) : surface.fn;
  const length=fn(.1,0).distanceTo(fn(.9,0));
  const rows=surface.axial? 8 : Math.max(2,Math.min(18,Math.ceil(length/.095)));
  for(let row=0;row<rows;row++){
   const u0=(row+.13)/rows,u1=(row+.87)/rows,u=(u0+u1)/2;
   const height=fn(u0,0).distanceTo(fn(u1,0));
   let width=0;for(let j=0;j<24;j++)width+=fn(u,-.94+1.88*j/24).distanceTo(fn(u,-.94+1.88*(j+1)/24));
   if(width<.015||height<.003)continue;
   const aspect=aspects[phrase%aspects.length];
   const count=Math.max(1,Math.min(surface.axial?32:8,Math.floor(width/(height*aspect))));
   for(let k=0;k<count;k++){
    const id=phrase++%aspects.length;
    const slot=1.88/count,mid=-.94+slot*(k+.5);
    const span=Math.min(slot*.96,1.88*height*aspects[id]/width);
    const h=Math.min(1,(width*span/1.88)/(height*aspects[id]));
    const start=p.length/3,segments=12;
    for(let j=0;j<=segments;j++)for(let side=0;side<2;side++){
     const v=mid+span*(j/segments-.5),s=u+(side-.5)*(u1-u0)*h;
     const q=fn(s,v);p.push(q.x,q.y,q.z);
     const c=color(s,v);colors.push(c.r,c.g,c.b);
     uv.push((id%4+j/segments)/4,1-(Math.floor(id/4)+1-side)/8);
    }
    for(let j=0;j<segments;j++){const a=start+j*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);return g;
}
