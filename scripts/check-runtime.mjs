// Runtime policy and deterministic cache regression checks.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
import ts from 'typescript';
const load=createRequire(import.meta.url);
const tmp=fs.mkdtempSync(path.join(process.cwd(),'.flores-runtime-'));
try {
  for(const [folder,files] of [
    ['geometry',['rose','collection','surfaceDetail','cache']],
    ['transitions',['navigation']]
  ]){
    fs.mkdirSync(path.join(tmp,folder));
    for(const name of files){
      const input=fs.readFileSync('src/engine/'+folder+'/'+name+'.ts','utf8');
      const out=ts.transpileModule(input,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020},reportDiagnostics:true});
      assert.equal(out.diagnostics.length,0);
      fs.writeFileSync(path.join(tmp,folder,name+'.js'),out.outputText);
    }
  }
  const {generateFlower}=load(path.join(tmp,'geometry/collection.js'));
  const {getFlowerData}=load(path.join(tmp,'geometry/cache.js'));
  const {chapterAtOffset,keyboardChapter}=load(path.join(tmp,'transitions/navigation.js'));
  const ids=['rose','lily','tulip','sunflower','lavender','hydrangea'];
  let bytes=0;
  const start=performance.now();
  for(const id of ids){
    const a=getFlowerData(id),b=generateFlower(id);
    assert.equal(getFlowerData(id),a,'cache identity mismatch: '+id);
    for(const key of ['positions','normals','colors','vertices','lines','lineColors']){
      assert.ok(Buffer.from(a[key].buffer).equals(Buffer.from(b[key].buffer)),id+': '+key+' differs');
      bytes+=a[key].byteLength;
    }
  }
  const firstPass=performance.now()-start;
  const repeated=performance.now();
  for(let i=0;i<1000;i++)for(const id of ids)assert.equal(getFlowerData(id),getFlowerData(id));
  console.log('All six cached geometries byte-identical; '+(bytes/1048576).toFixed(2)+' MiB typed-array cache.');
  console.log('Initial cache and uncached comparison: '+firstPass.toFixed(1)+' ms; 12,000 warm lookups: '+(performance.now()-repeated).toFixed(1)+' ms.');
  for(const height of [280,390,640.5,844,1080]){
    assert.equal(chapterAtOffset(-100,height,7),0);
    assert.equal(chapterAtOffset(100*height,height,7),6);
    for(let i=0;i<7;i++){
      assert.equal(chapterAtOffset(i*height,height,7),i);
      assert.equal(chapterAtOffset((i+.49)*height,height,7),i);
      assert.equal(chapterAtOffset((i+.51)*height,height,7),Math.min(i+1,6));
    }
  }
  for(let i=0;i<7;i++){
    assert.equal(keyboardChapter('ArrowLeft',i,7),Math.max(0,i-1));
    assert.equal(keyboardChapter('ArrowRight',i,7),Math.min(6,i+1));
    assert.equal(keyboardChapter('Home',i,7),0);
    assert.equal(keyboardChapter('End',i,7),6);
    assert.equal(keyboardChapter('Tab',i,7),null);
  }
  console.log('Scroll-height and non-cyclic keyboard checks passed.');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
