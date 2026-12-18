// Check the actual accessible HTML, phrase data and canonical origin policy.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const load = createRequire(import.meta.url);
const tmp = mkdtempSync(join(process.cwd(), '.flores-runtime-'));
try {
  function compile(source, name) {
    const out = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX,
      },
      reportDiagnostics: true,
    });
    assert.equal(out.diagnostics.length, 0);
    writeFileSync(join(tmp, name + '.js'), out.outputText);
    return load(join(tmp, name + '.js'));
  }
  const { resolveSiteOrigin, shareImage } = compile(readFileSync('src/lib/site.ts', 'utf8'), 'site');
  assert.equal(resolveSiteOrigin(), undefined);
  assert.equal(resolveSiteOrigin('https://flores.example.test/'), 'https://flores.example.test');
  assert.equal(resolveSiteOrigin(undefined, 'flores.example.test'), 'https://flores.example.test');
  assert.equal(resolveSiteOrigin('https://custom.example.test', 'flores.example.test'), 'https://custom.example.test');
  for (const invalid of ['invalid', 'http://flores.example.test', 'https://u:p@flores.example.test', 'https://flores.example.test/nested', 'https://flores.example.test/?q=1', 'https://flores.example.test/#x']) {
    assert.equal(resolveSiteOrigin(invalid), undefined, 'Invalid production origin accepted: ' + invalid);
  }
  assert.deepEqual([shareImage.width, shareImage.height], [1200, 630]);
  const image = readFileSync('public' + shareImage.url);
  assert.equal(image.readUInt16BE(0), 0xffd8, 'Not a JPEG');
  assert.ok(image.length > 1000 && image.length < 500000);
  const { phrases } = compile(readFileSync('src/data/flowers.ts', 'utf8'), 'flowers');
  assert.equal(phrases.length, 32);
  assert.equal(new Set(phrases.map(([code]) => code)).size, 32);
  for (const [code, name, text] of phrases) {
    assert.doesNotThrow(() => Intl.getCanonicalLocales(code));
    assert.ok(name.trim() && text.trim());
  }
  const { default: Reader } = compile(
    readFileSync('src/components/accessibility/LanguageReader.tsx', 'utf8').replace("'@/data/flowers'", "'./flowers'"),
    'LanguageReader'
  );
  const html = renderToStaticMarkup(createElement(Reader));
  assert.match(html, /aria-haspopup="dialog"/);
  const dialog = html.match(/<dialog\b[^>]*\bid="([^"]+)"/);
  assert.ok(dialog, 'Native dialog missing');
  assert.ok(html.includes('aria-controls="' + dialog[1] + '"'));
  assert.match(html, /<dialog\b[^>]*aria-labelledby="[^"]+"[^>]*aria-describedby="[^"]+"/);
  assert.match(html, /aria-label="Close translations"/);
  assert.equal((html.match(/\bdir="auto"/g) || []).length, 32);
  for (const [code] of phrases) assert.ok(html.includes('lang="' + code + '"'), 'Missing language: ' + code);
  assert.ok(!/<dialog\b[^>]*\bopen(?:[\s=>])/.test(html), 'Dialog must be closed on first render');
  console.log('Release candidate: 32 correctly tagged phrase entries, native dialog structure, social preview asset and origin validation passed.');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
