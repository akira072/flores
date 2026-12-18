/** Pair stable spatial ranks within foliage and bloom separately. A particle
 * duplicated on the smaller side has zero endpoint opacity, so the original
 * point set is preserved exactly as the transition begins and ends. */
export type ParticleData={positions:Float32Array;colors:Float32Array;normals:Float32Array};
const quantize=(v:number,min:number,max:number)=>Math.max(0,Math.min(1023,Math.floor((v-min)/(max-min)*1023)));
function spread(v:number){v=(v|(v<<16))&0x030000ff;v=(v|(v<<8))&0x0300f00f;v=(v|(v<<4))&0x030c30c3;return (v|(v<<2))&0x09249249;}
// Models are immutable and retained by the six-species geometry cache.
type Ranks=[Uint32Array,Uint32Array];
const rankCache=new WeakMap<Float32Array,Ranks>();
function ranked(p:Float32Array):Ranks{
  const cached=rankCache.get(p);
  if(cached)return cached;
  const bins:[number[],number[]]=[[],[]];
  const keys=new Uint32Array(p.length/3);
  for(let i=0;i<keys.length;i++){
    const x=p[i*3],y=p[i*3+1],z=p[i*3+2];
    keys[i]=spread(quantize(x,-2.5,2.5))|(spread(quantize(z,-2.5,2.5))<<1)|(spread(quantize(y,-3.5,3.5))<<2);
    bins[y<.5?0:1].push(i);
  }
  for(const bin of bins)bin.sort((a,b)=>keys[a]-keys[b]||a-b);
  const ranks: Ranks=[Uint32Array.from(bins[0]),Uint32Array.from(bins[1])];
  rankCache.set(p,ranks);
  return ranks;
}
export function pairParticles(from:ParticleData,to:ParticleData){
  const a=ranked(from.positions),b=ranked(to.positions);
  const count=a.reduce((n,bin,i)=>n+Math.max(bin.length,b[i].length),0);
  const positions=new Float32Array(count*3),targets=new Float32Array(count*3);
  const colors=new Float32Array(count*3),targetColors=new Float32Array(count*3);
  const normals=new Float32Array(count*3),targetNormals=new Float32Array(count*3);
  const weights=new Float32Array(count*2);
  let offset=0;
  for(let bin=0;bin<2;bin++){
    const left=a[bin],right=b[bin],n=Math.max(left.length,right.length);
    let prevA=-1,prevB=-1;
    for(let i=0;i<n;i++,offset++){
      const ai=left.length?left[Math.floor(i*left.length/n)]:right[Math.floor(i*right.length/n)];
      const bi=right.length?right[Math.floor(i*right.length/n)]:left[Math.floor(i*left.length/n)];
      const source=left.length?from:to,dest=right.length?to:from;
      for(let j=0;j<3;j++){
        const k=3*offset+j,src=3*ai+j,dst=3*bi+j;
        positions[k]=source.positions[src];targets[k]=dest.positions[dst];
        colors[k]=source.colors[src];targetColors[k]=dest.colors[dst];
        normals[k]=source.normals[src];targetNormals[k]=dest.normals[dst];
      }
      weights[2*offset]=left.length&&ai!==prevA?1:0;
      weights[2*offset+1]=right.length&&bi!==prevB?1:0;
      prevA=ai;prevB=bi;
    }
  }
  return {positions,targets,colors,targetColors,normals,targetNormals,weights};
}
