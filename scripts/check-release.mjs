// A single local release gate; exits nonzero on the first failing check.
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const pkg=JSON.parse(readFileSync('package.json','utf8'));
assert.equal(typeof pkg.version,'string');
assert.ok(/^\d+\.\d+\.\d+$/.test(pkg.version));
// Font assets and their license files must travel with every deployment.
for(const font of ['base.ttf','hi.ttf','ar.ttf','ja.otf','ko.otf','zh.otf']){
  const file='public/fonts/flores-'+font;
  assert.ok(readFileSync(file).length>0,'Empty font: '+file);
}
for(const file of ['LICENSE.txt','THIRD_PARTY_NOTICES.md','licenses/react-bits.txt','licenses/react-bits-gooey-nav.txt','licenses/noto-core-OFL.txt','licenses/noto-cjk-OFL.txt'])assert.ok(existsSync(file),'Missing license: '+file);
const baseline=process.argv[2]||'8511f01';
for(const [file,...args] of [
  ['scripts/check-flower-geometry.mjs',baseline],
  ['scripts/check-flower-transitions.mjs'],
  ['scripts/check-bouquet.mjs'],
  ['scripts/check-runtime.mjs'],
  ['scripts/check-music.mjs'],
  ['scripts/check-performance.mjs'],
  ['scripts/check-release-candidate.mjs']
]){
  console.log('\n=== '+file+' ===');
  const result=spawnSync(process.execPath,[file,...args],{stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}
console.log('\nFlores '+pkg.version+': release checks passed.');
