// Smoke-test a completed production build through a local HTTP server.
// Build and run with the same FLORES_SITE_URL environment, if configured.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

const socket = createServer();
socket.listen(0, '127.0.0.1');
await once(socket, 'listening');
const { port } = socket.address();
await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
const base = 'http://127.0.0.1:' + port;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
  stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
});
let logs = '';
server.stdout.on('data', data => { logs = (logs + data).slice(-4000); });
server.stderr.on('data', data => { logs = (logs + data).slice(-4000); });
try {
  let page;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error('Next.js exited before smoke test: ' + logs);
    try {
      const response = await fetch(base + '/', { signal: AbortSignal.timeout(2000) });
      if (response.ok) { page = await response.text(); break; }
    } catch { /* Wait for the local listener. */ }
    await delay(250);
  }
  assert.ok(page, 'Production homepage unavailable: ' + logs);
  assert.ok(page.includes('Flowers That Never Fade'), 'Title missing');
  assert.ok(page.includes('property="og:title"'), 'Open Graph metadata missing');
  assert.ok(page.includes('aria-label="Read translations"'), 'Accessible translation reader missing');

  const robots = await fetch(base + '/robots.txt');
  assert.equal(robots.status, 200);
  const rules = await robots.text();
  assert.match(rules, /Disallow: \/dev\//);
  const sitemap = await fetch(base + '/sitemap.xml');
  assert.equal(sitemap.status, 200);
  const xml = await sitemap.text();
  const configured = process.env.FLORES_SITE_URL?.trim() || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '');
  if (configured) {
    const origin = new URL(configured).origin;
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(page);
    assert.ok(canonical, 'Canonical missing');
    assert.equal(new URL(canonical[1]).href, new URL('/', origin).href, 'Canonical origin mismatch');
    assert.ok(page.includes('property="og:image" content="' + origin + '/flores-share.jpg"'), 'Social image missing');
    assert.ok(page.includes('name="twitter:image" content="' + origin + '/flores-share.jpg"'), 'Twitter image missing');
    assert.ok(rules.includes('Sitemap: ' + origin + '/sitemap.xml'));
    assert.ok(xml.includes('<loc>' + origin + '/</loc>'), 'Sitemap URL missing');
  } else {
    assert.ok(!/<link rel="canonical"/.test(page), 'Unexpected guessed canonical');
    assert.ok(!rules.includes('Sitemap:'), 'Unexpected guessed sitemap origin');
  }
  const image = await fetch(base + '/flores-share.jpg');
  assert.equal(image.status, 200);
  assert.match(image.headers.get('content-type') || '', /image\/jpeg/);
  assert.ok((await image.arrayBuffer()).byteLength > 1000);
  for (const name of ['base.ttf','hi.ttf','ar.ttf','ja.otf','ko.otf','zh.otf']) {
    const font = await fetch(base + '/fonts/flores-' + name);
    assert.equal(font.status, 200, 'Font missing: ' + name);
    assert.ok((await font.arrayBuffer()).byteLength > 100);
  }
  const privateRoute = await fetch(base + '/dev/typography');
  assert.equal(privateRoute.status, 404, 'Development inspector exposed in production');
  console.log('Production HTTP checks: homepage, metadata, robots, sitemap, share image, six fonts and hidden dev inspector passed.');
} finally {
  server.kill();
  if (server.exitCode === null && server.signalCode === null) await once(server, 'exit');
}
