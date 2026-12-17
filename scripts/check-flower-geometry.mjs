// Run from the project root, with the v0.6.1 commit available in Git history.
import fs from 'node:fs';
import cp from 'node:child_process';
import path from 'node:path';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {createRequire} from 'node:module';
const loadModule=createRequire(import.meta.url);
const temp = fs.mkdtempSync(path.join(process.cwd(), '.flores-geometry-'));
try {
  for (const version of ['baseline', 'current']) {
    const dir = path.join(temp, version);
    fs.mkdirSync(dir);
    const files = ['rose', 'collection', 'calligram', ...(version === 'current' ? ['surfaceDetail','typographyProfiles','clusterTypography'] : [])];
    for (const name of files) {
      const file = 'src/engine/geometry/' + name + '.ts';
      const source = version === 'baseline'
        ? cp.execFileSync('git', ['show', (process.argv[2] || '8511f01') + ':' + file], { encoding: 'utf8' })
        : fs.readFileSync(file, 'utf8');
      const result = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
        reportDiagnostics: true,
      });
      assert.equal(result.diagnostics.length, 0);
      fs.writeFileSync(path.join(dir, name + '.js'), result.outputText);
    }
  }
  const baseline = loadModule(path.join(temp, 'baseline/collection')).generateFlower;
  const current = loadModule(path.join(temp, 'current/collection')).generateFlower;
  const { calligram } = loadModule(path.join(temp, 'current/calligram'));
  const { typographyProfiles } = loadModule(path.join(temp, 'current/typographyProfiles'));
  const { calligram: repositoryCalligram } = loadModule(path.join(temp, 'current/clusterTypography'));
  const entries = Array.from({ length: 32 }, (_, i) => ({ aspect: 2 + (i % 8) * .45, uv: [0, 0, .2, .2] }));
  for (const id of ['rose', 'lily', 'tulip', 'sunflower', 'lavender', 'hydrangea']) {
    const original = baseline(id), refined = current(id);
    for (const field of ['positions', 'vertices', 'lines']) {
      assert.ok(Buffer.from(original[field].buffer).equals(Buffer.from(refined[field].buffer)), id + ': changed ' + field);
    }
    assert.equal(refined.normals.length, refined.positions.length);
    for (let i = 0; i < refined.normals.length; i += 3) {
      assert.ok(Math.abs(Math.hypot(...refined.normals.subarray(i, i + 3)) - 1) < .0001, id + ': invalid normal');
    }
    assert.ok(refined.colors.every(Number.isFinite));
    const profile=typographyProfiles[id];
    const repositoryDesign=id==='lavender'||id==='hydrangea';
    if(repositoryDesign){
      // Lighting-only update: ensure the original repository text mesh remains
      // selected, and the new language-mode illumination stays within bounds.
      assert.ok(profile.supportOpacity>.10&&profile.supportOpacity<=.75);
      assert.ok(profile.headGain>=1&&profile.headGain<=1.25);
      assert.ok(profile.exposure>=1&&profile.exposure<=1.2);
      assert.ok(profile.inkLow>=0&&profile.inkLow<profile.inkHigh&&profile.inkHigh<=1);
    }
    const text=repositoryDesign?repositoryCalligram(refined.surfaces,entries):calligram(refined.surfaces,entries,profile);
    const count = text.getAttribute('position').count;
    assert.ok(count > 0);
    if(repositoryDesign)assert.equal(count,id==='lavender'?13052:30472,id+': repository topology changed');
    for (const attr of Object.values(text.attributes)) {
      assert.equal(attr.count, count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(text.index.array.every(i => i < count));
    text.dispose();
    console.log(id + ': ' + refined.positions.length / 3 + ' unchanged points; ' + count + ' valid text vertices');
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
