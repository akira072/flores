// Validate the final chapter and arrangement without a WebGL context.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import ts from 'typescript';
import * as T from 'three';
const load=createRequire(import.meta.url);
const tmp=fs.mkdtempSync(path.join(process.cwd(),'.flores-bouquet-'));
try {
  for(const file of ['src/data/flowers.ts','src/engine/geometry/bouquet.ts','src/engine/transitions/timeline.ts']){
    const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020},reportDiagnostics:true});
    assert.equal(out.diagnostics.length,0);
    fs.writeFileSync(path.join(tmp,path.basename(file,'.ts')+'.cjs'),out.outputText);
  }
  const {flowers,chapters,isFlowerId}=load(path.join(tmp,'flowers.cjs'));
  const {bouquetPlacements,bouquetTransform,BOUQUET_BASE}=load(path.join(tmp,'bouquet.cjs'));
  const {sampleTransition,isSpeciesTransition,BOUQUET_DURATION,REDUCED_DURATION}=load(path.join(tmp,'timeline.cjs'));
  const ids=flowers.map(f=>f.id);
  assert.equal(chapters.length,7);
  assert.equal(chapters.at(-1).id,'bouquet');
  assert.ok(!isFlowerId('bouquet'));
  assert.deepEqual(bouquetPlacements.map(p=>p.id).sort(),ids.slice().sort());
  for(const p of bouquetPlacements){
    const fit=bouquetTransform(p);
    assert.ok(fit.scale>0&&Number.isFinite(fit.scale));
    assert.ok(fit.quaternion.toArray().every(Number.isFinite));
    assert.ok(Math.abs(fit.quaternion.length()-1)<1e-8);
    assert.equal(p.anchor[1],BOUQUET_BASE);
    assert.ok(Math.hypot(p.anchor[0],p.anchor[2])<.25);
    const head=new T.Vector3(0,p.headHeight,0).multiplyScalar(fit.scale).applyQuaternion(fit.quaternion).add(fit.anchor);
    assert.ok(head.distanceTo(new T.Vector3(...p.head))<1e-8);
  }
  for(const id of ids)for(const [from,to] of [[id,'bouquet'],['bouquet',id]])for(const reduced of [false,true]){
    const t={from,to,started:100,duration:reduced?REDUCED_DURATION:BOUQUET_DURATION,reduced};
    assert.ok(!isSpeciesTransition(t));
    assert.equal(sampleTransition({...t,started:null},9999).progress,0);
    const first=sampleTransition(t,100),last=sampleTransition(t,100+t.duration);
    assert.equal(first.from,1);assert.equal(first.to,0);assert.equal(last.from,0);assert.equal(last.to,1);
    let travel=0;
    for(let i=0;i<=100;i++){
      const f=sampleTransition(t,100+t.duration*i/100);
      for(const v of Object.values(f))assert.ok(v>=0&&v<=1);
      assert.equal(f.from*f.to,0);
      assert.equal(f.morph,0);
      assert.ok(f.travel>=travel);travel=f.travel;
    }
  }
  console.log('Bouquet: six unique plants, converging stems, 24 transition scenarios passed.');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
