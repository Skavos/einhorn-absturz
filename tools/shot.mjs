// Bundles one file and takes a picture of it: node tools/shot.mjs tools/sheet.js shots/sheet.png 1500 980
import { buildSync } from 'esbuild'; import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/')('playwright'), [, , file, to, w = 1500, h = 980] = process.argv; fs.mkdirSync('shots', { recursive: true });
const js = buildSync({ entryPoints: [file], bundle: true, write: false, format: 'iife', loader: { '.woff2': 'dataurl' } }).outputFiles[0].text;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.argv[6] ?? 1) }); p.on('pageerror', e => console.log('Fehler', e.message));
await p.setContent('<body style="margin:0"></body>'); await p.addScriptTag({ content: js }); await p.waitForTimeout(300); await p.screenshot({ path: to }); await b.close();
