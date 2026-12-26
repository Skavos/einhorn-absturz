// One page with everything inside, plus what an installed app needs, in dist/
import { buildSync } from 'esbuild'; import fs from 'node:fs';
const js = buildSync({ entryPoints: ['src/main.js'], bundle: true, write: false, format: 'iife', minify: true, target: ['es2022', 'safari15'], legalComments: 'none' }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const font = w => `@font-face{font-family:"Grandstander";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/grandstander/files/grandstander-latin-${w}-normal.woff2`).toString('base64')}) format("woff2")}`;
const css = [font(600), font(800), fs.readFileSync('src/style.css', 'utf8')].join('\n');
const head = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'self\' \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; img-src \'self\' data: blob:; manifest-src \'self\'; worker-src \'self\'; connect-src \'self\'"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">';
fs.rmSync('dist', { recursive: true, force: true }); fs.cpSync('public', 'dist', { recursive: true });
fs.writeFileSync('dist/index.html', fs.readFileSync('src/index.html', 'utf8').replace('<!--HEAD-->', () => head).replace('/*CSS*/', () => css).replace('/*JS*/', () => js)); console.log('dist/index.html', Math.round(fs.statSync('dist/index.html').size / 1024), 'KB');
