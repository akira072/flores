// Run from project root. No additional dev dependencies necessary.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import ts from 'typescript';
const requireLocal=createRequire(import.meta.url);
const tmp=fs.mkdtempSync(path.join(process.cwd(),'.flores-morph-'));
try {
  for(const [folder,files] of [
    ['geometry',['rose','collection','surfaceDetail']],
    ['transitions',['particlePairs','timeline']]
  ]){
    fs.mkdirSync(path.join(tmp,folder));
    for(const name of files){
      const src=fs.readFileSync('src/engine/'+folder+'/'+name+'.ts','utf8');
      const out=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020},reportDiagnostics:true});
      assert.equal(out.diagnostics.length,0);
      fs.writeFileSync(path.join(tmp,folder,name+'.js'),out.outputText);
    }
  }
  const {generateFlower}=requireLocal(path.join(tmp,'geometry/collection.js'));
  const {pairParticles}=requireLocal(path.join(tmp,'transitions/particlePairs.js'));
  const {sampleTransition}=requireLocal(path.join(tmp,'transitions/timeline.js'));
  const ids=['rose','lily','tulip','sunflower','lavender','hydrangea'];
  const models=ids.map(generateFlower);
  // Multiset test: verify each nonzero endpoint is an exact original tuple,
  // including duplicate coordinates, colors and normals.
  const key=(p,c,n,i)=>Array.from([...p.subarray(i*3,i*3+3),...c.subarray(i*3,i*3+3),...n.subarray(i*3,i*3+3)]).join(',');
  const expected=models.map(d=>{
    const m=new Map();
    for(let i=0;i<d.positions.length/3;i++){const k=key(d.positions,d.colors,d.normals,i);m.set(k,(m.get(k)||0)+1);}
    return m;
  });
  for(let i=0;i<ids.length;i++)for(let j=0;j<ids.length;j++){
    if(i===j)continue;
    const a=models[i],b=models[j],paired=pairParticles(a,b);
    const len=paired.weights.length/2;
    assert.ok(len>=Math.max(a.positions.length,b.positions.length)/3&&len<=(a.positions.length+b.positions.length)/3);
    for(const data of Object.values(paired))assert.ok(data.every(Number.isFinite));
    for(const [side,p,c,n,source] of [[0,paired.positions,paired.colors,paired.normals,i],[1,paired.targets,paired.targetColors,paired.targetNormals,j]]){
      const counts=new Map(expected[source]);
      for(let k=0;k<len;k++){
        const w=paired.weights[k*2+side];
        assert.ok(w===0||w===1);
        if(w===0)continue;
        const id=key(p,c,n,k),count=counts.get(id);
        assert.ok(count>0,'unexpected endpoint '+ids[source]);
        if(count===1)counts.delete(id);else counts.set(id,count-1);
      }
      assert.equal(counts.size,0,'missing endpoint '+ids[source]);
    }
    assert.ok(paired.positions.every((_,k)=>k%3!==1||(paired.positions[k]<.5)===(paired.targets[k]<.5)),'stem/bloom mix');
    console.log(ids[i]+' -> '+ids[j]+': '+len+' matched slots; both endpoints exact');
  }
  for(const reduced of [true,false]){
    const t={from:'rose',to:'lily',started:100,duration:reduced?320:1800,reduced};
    const first=sampleTransition(t,100),last=sampleTransition(t,100+t.duration);
    assert.equal(first.from,1);assert.equal(first.to,0);assert.equal(last.from,0);assert.equal(last.to,1);
    assert.equal(sampleTransition({...t,started:null},99999).progress,0);
    let travel=-1;
    for(let i=0;i<=100;i++){
      const f=sampleTransition(t,100+t.duration*i/100);
      for(const v of Object.values(f))assert.ok(v>=-1e-8&&v<=1+1e-8);
      assert.ok(f.travel>=travel);travel=f.travel;
      assert.equal(f.from*f.to,0,'overlapping originals');
      if(!reduced)assert.ok(Math.abs(f.from+f.to+f.morph-1)<1e-8);
      else assert.equal(f.morph,0);
    }
  }
  console.log('All 30 directed pairings and both transition timelines passed.');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
