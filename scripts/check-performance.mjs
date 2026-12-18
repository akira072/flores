import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import ts from 'typescript';

const load=createRequire(import.meta.url);
const tmp=fs.mkdtempSync(path.join(process.cwd(),'.flores-performance-'));
try {
  function compile(file,source=fs.readFileSync('src/engine/'+file+'.ts','utf8')){
    const result=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020},reportDiagnostics:true});
    assert.equal(result.diagnostics.length,0);
    const dest=path.join(tmp,file+'.js');
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,result.outputText);
    return dest;
  }
  for(const file of ['geometry/rose','geometry/collection','geometry/surfaceDetail','geometry/cache','geometry/particleSampling','transitions/particlePairs','render/quality'])compile(file);
  const {getFlowerData}=load(path.join(tmp,'geometry/cache.js'));
  const {sampleParticleTriples}=load(path.join(tmp,'geometry/particleSampling.js'));
  const {pairParticles}=load(path.join(tmp,'transitions/particlePairs.js'));
  const {evaluateQuality,newQualityWindow}=load(path.join(tmp,'render/quality.js'));
  const models=['rose','lily','tulip','sunflower','lavender','hydrangea'].map(getFlowerData);
  const bytesEqual=(a,b)=>a.byteLength===b.byteLength&&Buffer.from(a.buffer,a.byteOffset,a.byteLength).equals(Buffer.from(b.buffer,b.byteOffset,b.byteLength));
  for(const model of models){
    for(const key of ['positions','colors','normals']){
      const a=model[key];
      assert.equal(sampleParticleTriples(a,1),a);
      for(const stride of [2,3]){
        const b=new Float32Array(Math.ceil(a.length/3/stride)*3);
        for(let i=0,j=0;i<a.length;i+=3*stride,j+=3)b.set(a.subarray(i,i+3),j);
        assert.ok(bytesEqual(sampleParticleTriples(a,stride),b));
      }
    }
  }
  let reference=null;
  if(process.argv[2]==='--compare-ref'){
    const source=execFileSync('git',['show',process.argv[3]+':src/engine/transitions/particlePairs.ts'],{encoding:'utf8'});
    reference=load(compile('transitions/reference',source)).pairParticles;
  } else if(process.argv[2]==='--compare-file'){
    reference=load(compile('transitions/reference',fs.readFileSync(process.argv[3],'utf8'))).pairParticles;
  }
  let pairs=0;
  for(const a of models)for(const b of models){
    if(a===b)continue;
    const warm=pairParticles(a,b);
    const fresh=reference?reference(a,b):pairParticles({...a,positions:a.positions.slice()},{...b,positions:b.positions.slice()});
    for(const key of Object.keys(warm))assert.ok(bytesEqual(warm[key],fresh[key]),'pair mismatch: '+key);
    pairs++;
  }
  console.log(pairs+' paired buffers byte-identical ('+(reference?'previous implementation':'fresh vs cached ranking')+'); all bouquet samples unchanged.');
  function benchmark(fn){
    const times=[];
    for(let round=0;round<5;round++){
      const start=performance.now();
      for(const a of models)for(const b of models)if(a!==b)fn(a,b);
      times.push(performance.now()-start);
    }
    return times.sort((a,b)=>a-b)[2];
  }
  const warm=benchmark(pairParticles);
  console.log('Median warm preparation, 30 ordered morphs: '+warm.toFixed(1)+' ms.');
  if(reference){
    const before=benchmark(reference);
    console.log('Previous implementation: '+before.toFixed(1)+' ms; '+(before/warm).toFixed(2)+'x faster warm.');
  }
  let window=newQualityWindow(),dpr=1.5;
  function frames(fps,count,active=true){
    for(let i=0;i<count;i++){
      const result=evaluateQuality(window,1/fps,dpr,1.5,active);
      window=result.window;dpr=result.dpr;
    }
  }
  frames(30,30);assert.equal(dpr,1.5,'single slow window lowered quality');
  frames(30,65);assert.equal(dpr,1.25,'sustained slow frames did not lower quality');
  frames(30,95);assert.equal(dpr,1);
  frames(30,500);assert.equal(dpr,1,'below minimum');
  frames(60,420,false);assert.equal(dpr,1,'inactive window changed quality');
  frames(60,180);assert.equal(dpr,1,'recovery too soon');
  frames(60,200);assert.equal(dpr,1.25);
  frames(60,380);assert.equal(dpr,1.5);
  frames(60,800);assert.equal(dpr,1.5,'above ceiling');
  const interrupted=evaluateQuality({...newQualityWindow(),slow:1,seconds:1.4,frames:30},2,1.5,1.5,true);
  assert.deepEqual(interrupted.window,newQualityWindow());
  assert.equal(interrupted.dpr,1.5);
  console.log('Adaptive resolution pacing, bounds, inactivity and interruption checks passed.');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
