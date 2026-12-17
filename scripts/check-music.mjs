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
