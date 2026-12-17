import * as T from 'three';
import {surfaceNormal} from './surfaceDetail';
import type {TypographyProfile} from './typographyProfiles';
export type Surface = {fn:(u:number,v:number)=>T.Vector3; color:(u:number,v:number)=>T.Color; axial?:boolean};
export type PhraseRect = {aspect:number; uv:readonly [number,number,number,number]};

// Use distance along each surface row rather than uniform parameter slots.
export function calligram(surfaces:Surface[], entries:readonly PhraseRect[], profile?:TypographyProfile){
  const positions:number[]=[], colors:number[]=[], normals:number[]=[], localUV:number[]=[], rects:number[]=[], upVectors:number[]=[], indices:number[]=[];
  let phrase=0;
  for(const surface of surfaces){
    const fn=surface.axial ? (u:number,v:number)=>surface.fn((v+1)/2,2*u-1) : surface.fn;
    const col=surface.axial ? (u:number,v:number)=>surface.color((v+1)/2,2*u-1) : surface.color;
    const length=fn(.1,0).distanceTo(fn(.9,0));
    const rows=surface.axial?8:Math.max(2,Math.min(20,Math.ceil(length/(profile?.rowPitch??.10))));
    for(let row=0;row<rows;row++){
      const u0=(row+.10)/rows,u1=(row+.90)/rows,u=(u0+u1)/2;
      const n=32, distances=[0];
      let previous=fn(u,-.94);
      for(let j=1;j<=n;j++){
        const next=fn(u,-.94+1.88*j/n);
        distances.push(distances[j-1]+next.distanceTo(previous));
        previous=next;
      }
      const width=distances[n];
      const height=fn(u0,0).distanceTo(fn(u1,0));
      if(width<.015||height<.003||entries.length===0)continue;
      function parameter(distance:number){
        let j=1;
        while(j<n && distances[j]<distance)j++;
        const fraction=(distance-distances[j-1])/Math.max(1e-9,distances[j]-distances[j-1]);
        return -.94+1.88*(j-1+Math.max(0,Math.min(1,fraction)))/n;
      }
      let cursor=0;
      const gap=height*(profile?.gap??.12);
      // Leaves and stems remain surface-mapped; do not enforce the bloom minimum on narrow stems.
      const minHeight=surface.axial?height*.40:Math.min(height,profile?.minHeight??height*.40);
      const targetHeight=Math.min(height,profile?.maxHeight??height);
      for(let k=0;k<(surface.axial?32:profile?.maxWords??8)&&cursor<width-gap;k++){
        const remaining=width-cursor;
        // Choose a phrase which fits at a readable size instead of shrinking
        // a long phrase to a tiny speck. Advance language order deterministically.
        let entry:PhraseRect|undefined;
        for(let attempt=0;attempt<entries.length;attempt++){
          const candidate=entries[phrase++%entries.length];
          if((remaining-gap)/candidate.aspect>=minHeight){entry=candidate;break;}
        }
        if(!entry)break;
        const h=Math.min(targetHeight,(remaining-gap)/entry.aspect);
        if(h<minHeight)break;
        const w=h*entry.aspect;
        const start=positions.length/3,segments=12;
        const mid=parameter(cursor+w*.5);
        const up=fn(u1,mid).sub(fn(u0,mid)).normalize();
        if(up.lengthSq()<.001)up.set(0,1,0);
        for(let j=0;j<=segments;j++){
          const v=parameter(cursor+w*j/segments);
          for(let side=0;side<2;side++){
            const s=u+(side-.5)*(u1-u0)*(h/height);
            const p=fn(s,v),c=col(s,v);
            positions.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);
            normals.push(...surfaceNormal(fn,s,v).toArray());
            localUV.push(j/segments,side);
            rects.push(...entry.uv);upVectors.push(...up.toArray());
          }
        }
        for(let j=0;j<segments;j++){
          const a=start+j*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);
        }
        cursor+=w+gap;
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(localUV,2));
  g.setAttribute('atlasRect',new T.Float32BufferAttribute(rects,4));
  g.setAttribute('readUp',new T.Float32BufferAttribute(upVectors,3));
  g.setIndex(indices);
  return g;
}
