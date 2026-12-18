import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const input=readFileSync('src/components/music/spotifyCatalog.ts','utf8');
const js=ts.transpileModule(input,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext},reportDiagnostics:true});
assert.equal(js.diagnostics.length,0);
const {curatedTracks,shuffledTracks,parseSpotifyUri,spotifyUrl}=await import('data:text/javascript;base64,'+Buffer.from(js.outputText).toString('base64'));
assert.equal(curatedTracks.length,7);
const ids=curatedTracks.map(t=>t.uri);
assert.equal(new Set(ids).size,7);
for(const id of ids){assert.equal(parseSpotifyUri(id),id);assert.equal(parseSpotifyUri(spotifyUrl(id)),id);}
for(const random of [()=>0,()=>0.999,()=>0.25,()=>0.75]){
  const result=shuffledTracks(random).map(t=>t.uri);
  assert.deepEqual([...result].sort(),[...ids].sort());
}
assert.notDeepEqual(shuffledTracks(()=>0).map(t=>t.uri),shuffledTracks(()=>0.999).map(t=>t.uri));
assert.deepEqual(curatedTracks.map(t=>t.uri),ids,'Shuffle mutated catalog');
const sample=ids[0].split(':')[2];
for(const type of ['track','album','playlist']){
  const expected=`spotify:${type}:${sample}`;
  for(const input of [`https://open.spotify.com/${type}/${sample}?si=123`,`https://open.spotify.com/intl-de/${type}/${sample}`,`https://open.spotify.com/embed/${type}/${sample}`,`open.spotify.com/${type}/${sample}`])assert.equal(parseSpotifyUri(input),expected,input);
}
for(const bad of ['', 'javascript:alert(1)',`https://open.spotify.com.evil.example/track/${sample}`,`https://evil.example/track/${sample}`,`https://name@open.spotify.com/track/${sample}`,`http://open.spotify.com/track/${sample}`,`https://open.spotify.com:8080/track/${sample}`,`spotify:artist:${sample}`,'spotify:track:invalid'])assert.equal(parseSpotifyUri(bad),null,bad);
console.log('Music: seven unique curated tracks, deterministic shuffle coverage, trusted Spotify URI and URL validation passed.');

// The burst is deliberately anchored on the pill perimeter, so its motion
// does not disappear inside a wide mobile or desktop tab.
const motionSource=readFileSync('src/components/music/gooeyMotion.ts','utf8');
const motionJS=ts.transpileModule(motionSource,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext},reportDiagnostics:true});
assert.equal(motionJS.diagnostics.length,0);
const {createGooeyParticles,GOOEY_BURST_MS,GOOEY_PARTICLE_COUNT}=await import('data:text/javascript;base64,'+Buffer.from(motionJS.outputText).toString('base64'));
for(const random of [()=>0,()=>.25,()=>.5,()=>.999]){
  const particles=createGooeyParticles(random);
  assert.equal(particles.length,GOOEY_PARTICLE_COUNT);
  assert.equal(particles.filter(p=>p.y===0).length,6);
  assert.equal(particles.filter(p=>p.y===100).length,6);
  assert.equal(particles.filter(p=>p.x===0||p.x===100).length,2);
  for(const p of particles){
    assert.ok(p.size>=9&&p.size<=15);
    assert.ok(p.delay>=0&&p.delay<=95);
    assert.ok(p.duration>=760&&p.duration<=900);
    assert.ok(p.delay+p.duration<GOOEY_BURST_MS,'Burst cleanup interrupted visible motion');
    const outwardX=p.x===0?-1:p.x===100?1:0;
    const outwardY=p.y===0?-1:p.y===100?1:0;
    const outwardTravel=p.spreadX*outwardX+p.spreadY*outwardY;
    assert.ok(outwardX ? outwardTravel>=8&&outwardTravel<=10 : outwardTravel>=11&&outwardTravel<=16.5,'Particle must emerge from pill perimeter');
    // The largest radial spill remains within the panel's minimum horizontal
    // padding (10px) or vertical row spacing (13px).
    const available=outwardX ? 7+10 : 12+13;
    assert.ok(outwardTravel+p.size*.55<=available,'Droplet exceeds reserved space');
    assert.ok(p.insideX*outwardX+p.insideY*outwardY<0,'Particle must start and end inside the pill');
  }
}
assert.notDeepEqual(createGooeyParticles(()=>0),createGooeyParticles(()=>.999));
console.log('GooeyNav: 14 perimeter droplets, bounded outward travel, varied bursts and complete animation cleanup checked.');
