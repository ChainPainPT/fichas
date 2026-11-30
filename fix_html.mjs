import fs from 'fs';
import path from 'path';

let html = fs.readFileSync('dist-standalone/index.html', 'utf8');

// 0. Embutir imagens de livros/exemplos A4 (/assets/aistudio/*.png) em Base64 para funcionamento 100% autónomo offline (file://)
const aistudioAssetDirs = ['public/assets/aistudio', 'dist-standalone/assets/aistudio'];
for (const dir of aistudioAssetDirs) {
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
    const assetUrl = `/assets/aistudio/${file}`;
    if (!html.includes(assetUrl)) continue;
    const ext = path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg');
    const b64 = fs.readFileSync(path.join(dir, file)).toString('base64');
    html = html.split(assetUrl).join(`data:image/${ext};base64,${b64}`);
  }
}

// 1. Remove modulepreload links
html = html.replace(/<link\s+rel=["']modulepreload["'][^>]*>/gi, '');

// 1b. Remove external Google Fonts links (offline-first)
html = html.replace(/<link\b[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*/gi, '');

// 2. Extract script content
const moduleScriptRegex = /<script\b[^>]*type=["']module["'][^>]*>([\s\S]*?)<\/script>/i;
const fallbackScriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/i;
const match = html.match(moduleScriptRegex) || html.match(fallbackScriptRegex);

if (match) {
  // Remove the script tag from head
  const targetRegex = moduleScriptRegex.test(html) ? moduleScriptRegex : fallbackScriptRegex;
  html = html.replace(targetRegex, '');

  const scriptContent = match[1];

  // 3. Insert at the end of body preserving type="module" and using a FUNCTION callback to prevent '$' replacement token expansion!
  const cleanScript = `\n<script type="module">\n${scriptContent}\n</script>\n</body>`;
  html = html.replace('</body>', () => cleanScript);
}

fs.writeFileSync('FichaCriativa_1Ciclo.html', html, 'utf8');
const docsDir = 'C:/Users/ivo_l/Documents/FichaCriativa_1Ciclo';
fs.mkdirSync(docsDir, { recursive: true });
fs.copyFileSync('FichaCriativa_1Ciclo.html', `${docsDir}/FichaCriativa_1Ciclo.html`);

const pedagogoEcosystemFichasDir = 'C:/Users/ivo_l/Documents/pedagogo.ai/public/ecosystem/fichas';
if (fs.existsSync(pedagogoEcosystemFichasDir)) {
  fs.copyFileSync('FichaCriativa_1Ciclo.html', `${pedagogoEcosystemFichasDir}/index.html`);
  console.log(`Synced to ${pedagogoEcosystemFichasDir}/index.html!`);
}

const pedagogoEcosystemMirrorDir = 'C:/Users/ivo_l/Documents/pedagogo.ai/ecosystem/fichas';
if (fs.existsSync(pedagogoEcosystemMirrorDir)) {
  fs.copyFileSync('FichaCriativa_1Ciclo.html', `${pedagogoEcosystemMirrorDir}/index.html`);
  console.log(`Synced to ${pedagogoEcosystemMirrorDir}/index.html!`);
}

const pedagogoDocsEcosystemFichasDir = 'C:/Users/ivo_l/Documents/Pedagogo_1Ciclo/ecosystem/fichas';
fs.mkdirSync(pedagogoDocsEcosystemFichasDir, { recursive: true });
fs.copyFileSync('FichaCriativa_1Ciclo.html', `${pedagogoDocsEcosystemFichasDir}/index.html`);
console.log(`Synced to ${pedagogoDocsEcosystemFichasDir}/index.html!`);

console.log(`Fixed FichaCriativa_1Ciclo.html and copied to ${docsDir}!`);
