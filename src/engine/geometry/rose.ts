import * as THREE from 'three';

export function generateRose(count = 60000) {
  let seed = 1729;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const positions: number[] = [], colors: number[] = [], lines: number[] = [], lineColors: number[] = [];
  const dark = new THREE.Color('#64102e'), pink = new THREE.Color('#f84d87'), pale = new THREE.Color('#ffd1df');
  const green = new THREE.Color('#468b52');
  const add = (p: THREE.Vector3, c: THREE.Color) => { positions.push(p.x,p.y,p.z); colors.push(c.r,c.g,c.b); };
  const line = (a: THREE.Vector3,b: THREE.Vector3,c: THREE.Color) => { lines.push(...a.toArray(),...b.toArray()); lineColors.push(c.r,c.g,c.b,c.r,c.g,c.b); };
  const layers = [5,7,9,11,13];
  layers.forEach((n, layer) => {
    const f = layer / 4;
    for(let j=0;j<n;j++) {
      const angle = j * Math.PI * 2 / n + layer * 0.73;
      const surface = (u:number,v:number) => {
        const r = 0.06 + f*0.22 + (0.25+f*1.03)*Math.pow(u,1.25);
        const w = (0.16+f*0.46)*Math.pow(Math.sin(Math.PI*u*0.91),0.75);
        const tangent = v*w + 0.12*u*u;
        const radial = r - 0.22*v*v*w + 0.09*f*Math.sin(v*7+j)*u**5;
        const y = 0.8 + (1.48-f*0.62)*Math.sin(u*1.85) - f*0.36*u**5 + 0.22*v*v*u;
        return new THREE.Vector3(radial*Math.cos(angle)-tangent*Math.sin(angle),y,radial*Math.sin(angle)+tangent*Math.cos(angle));
      };
      const samples = Math.floor(count*0.85/45);
      for(let k=0;k<samples;k++) {
        const u=random(),v=random()*2-1;
        const c=dark.clone().lerp(pink,0.25+0.65*u).lerp(pale,Math.pow(Math.abs(v),8)*0.55).multiplyScalar(0.65+random()*0.45);
        add(surface(u,v),c);
      }
      for(let k=0;k<48;k++) {
        const u=k/48, next=(k+1)/48;
        for(const v of [-1,1]) line(surface(u,v),surface(next,v),pink);
        line(surface(u,0),surface(next,0),dark);
      }
    }
  });
  const stem = (t:number) => new THREE.Vector3(0.17*Math.sin(t*3),0.92-3.85*t,0.12*Math.sin(t*4));
  for(let i=0;i<count*0.06;i++) { const t=random(),a=random()*Math.PI*2; add(stem(t).add(new THREE.Vector3(0.045*Math.cos(a),0,0.045*Math.sin(a))),green.clone().multiplyScalar(0.5+random()*0.7)); }
  for(let j=0;j<3;j++) {
    const base=stem(0.36+j*0.17), angle=j*2.5+0.5;
    const leaf=(u:number,v:number)=> {const w=0.27*Math.sin(Math.PI*u)*(1+0.06*Math.cos(u*65)); return base.clone().add(new THREE.Vector3(Math.cos(angle)*u*1.05-Math.sin(angle)*v*w,0.7*u-0.22*u*u+0.09*v*v,Math.sin(angle)*u*1.05+Math.cos(angle)*v*w));};
    for(let i=0;i<count*0.03;i++) add(leaf(random(),random()*2-1),green.clone().multiplyScalar(0.55+random()*0.8));
    for(let k=0;k<30;k++) {const u=k/30;line(leaf(u,0),leaf((k+1)/30,0),green);if(k%3===0) for(const v of [-1,1])line(leaf(u,0),leaf(Math.min(1,u+0.1),v),green);}
  }
  return {positions:new Float32Array(positions),colors:new Float32Array(colors),lines:new Float32Array(lines),lineColors:new Float32Array(lineColors)};
}
