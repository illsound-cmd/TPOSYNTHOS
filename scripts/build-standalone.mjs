import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outPath = process.argv[2] || path.join(root, 'dist', 'tet166_synth.html');

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const cadCss = fs.readFileSync(path.join(root, 'src/styles/cad.css'), 'utf8');

// Ordered ES modules with import/export stripped into isolated module scopes
const modules = [
  { id: 'SynthStore', file: 'src/state/SynthStore.js', exports: ['terrainElevation', 'SCALES', 'SCALE_NAMES', 'NOTE_NAMES', 'midiToNoteName', 'quantizeStepToMidi', 'PRESETS', 'store'] },
  { id: 'SynthEngine', file: 'src/audio/SynthEngine.js', exports: ['SynthEngine'] },
  { id: 'col1', file: 'src/modules/col1.js', exports: ['mountCol1'] },
  { id: 'col2', file: 'src/modules/col2.js', exports: ['mountCol2'] },
  { id: 'col3', file: 'src/modules/col3.js', exports: ['mountCol3'] },
  { id: 'col4', file: 'src/modules/col4.js', exports: ['mountCol4'] },
];

function stripModuleSyntax(src, modId) {
  let code = src;
  // Rewrite static imports from ../state/SynthStore.js or ./state/SynthStore.js
  code = code.replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*SynthStore\.js['"];?/g, (_, names) => {
    return `const {${names}} = __MODS.SynthStore;`;
  });
  // Strip `export ` keywords cleanly (handles function/class/const)
  code = code.replace(/^export\s+(class|function|const|let|var)\s+/gm, '$1 ');
  code = code.replace(/^export\s*\{[^}]*\};?\s*$/gm, '');
  return code;
}

const bundleParts = [];
bundleParts.push('const __MODS = {};');
for (const m of modules) {
  const raw = fs.readFileSync(path.join(root, m.file), 'utf8');
  const transformed = stripModuleSyntax(raw, m.id);
  bundleParts.push(`__MODS.${m.id} = (function() {\n${transformed}\nreturn { ${m.exports.join(', ')} };\n})();`);
}

// Inline main.js using __MODS instead of dynamic ES import()
let mainJs = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8');
mainJs = mainJs.replace(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*SynthStore\.js['"];?/, 'const {$1} = __MODS.SynthStore;');
mainJs = mainJs.replace(
  /const results = await Promise\.allSettled\(\[[\s\S]*?\]\);/,
  `const results = [
    { status: 'fulfilled', value: __MODS.SynthEngine },
    { status: 'fulfilled', value: __MODS.col1 },
    { status: 'fulfilled', value: __MODS.col2 },
    { status: 'fulfilled', value: __MODS.col3 },
    { status: 'fulfilled', value: __MODS.col4 },
  ];`
);
bundleParts.push(`(function() {\n${mainJs}\n})();`);

const finalJs = bundleParts.join('\n\n');

let html = indexHtml;
// Inline CSS
html = html.replace('<link rel="stylesheet" href="./src/styles/cad.css" />', `<style>\n${cadCss}\n</style>`);
// Strip SSE reload script
html = html.replace(/<script id="sse-reload-client">[\s\S]*?<\/script>\s*/g, '');
// Replace module script with self-contained inline classic script
html = html.replace(
  '<script type="module" src="./src/main.js"></script>',
  `<script>\n${finalJs.replace(/<\/script>/gi, '<\\/script>')}\n</script>`
);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built standalone bundle: ${outPath} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
