/* Gera as páginas HTML dos três sites a partir de src/, sem dependências.
   node build.mjs          grava os arquivos
   node build.mjs --check  só confere se o que está gravado é o resultado de src/ */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import pet from './src/pet.mjs';
import loja from './src/loja.mjs';
import rebijoux from './src/rebijoux.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const check = process.argv.includes('--check');
const read = (path) => { try { return readFileSync(path, 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };
const stale = [];

function emit(path, content) {
  if (read(path) === content) return;
  stale.push(relative(root, path));
  if (!check) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, content); }
}
const walk = (dir) => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

/* Primeiro tema salvo, depois o do sistema. Roda antes da primeira pintura para não piscar. */
const THEME = "document.documentElement.dataset.theme=(()=>{try{const t=localStorage.getItem('tema');if(t)return t}catch{}return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()";

/* up é o caminho até a raiz do site: vazio na raiz, '../' nas pastas de outros idiomas. */
function render(site, page) {
  const { lang = 'pt-BR', up = '' } = page;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page.title}</title>
  <meta name="description" content="${page.description}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${page.title}">
  <meta property="og:description" content="${page.description}">
  <meta property="og:image" content="${site.cover}">
  <meta name="theme-color" content="${site.color}">
  <link rel="icon" href="${up}${site.icon}">
  <link rel="apple-touch-icon" href="${up}${site.icon}">
${page.head ?? ''}  <link rel="manifest" href="${up}manifest.webmanifest">
  <script>${THEME}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${site.fonts}">
  <link rel="stylesheet" href="${up}../shared/css/base.css">
  <link rel="stylesheet" href="${up}css/style.css">
  <script type="module" blocking="render" src="${up}js/pages/${page.script || page.file.replace('.html', '')}.js"></script>
</head>
<body>
${site.header(page.file, page).trim()}
  <main id="conteudo">
${page.body.replace(/^\n+|\s+$/g, '')}
  </main>
${(page.footer ?? site.footer).trim()}
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
</body>
</html>
`;
}

for (const site of [pet, loja, rebijoux]) {
  const dir = join(root, site.dir);
  for (const page of site.pages) emit(join(dir, page.file), render(site, page));
  emit(join(dir, 'manifest.webmanifest'), `${JSON.stringify({
    name: site.name, short_name: site.name, lang: site.lang ?? 'pt-BR', start_url: 'index.html', scope: './', display: 'standalone',
    background_color: site.color, theme_color: site.color, icons: site.icons
  }, null, 2)}\n`);

  // A versão do cache muda sempre que qualquer página, estilo ou script mudar.
  const assets = [...walk(join(dir, 'js')), ...walk(join(dir, 'css')), ...walk(join(root, 'shared'))]
    .filter((f) => !f.endsWith('sw-core.js')).map((f) => relative(dir, f).replaceAll('\\', '/')).sort();
  const files = [...site.pages.map((p) => p.file), 'manifest.webmanifest', ...assets];
  const hash = createHash('sha256');
  for (const page of site.pages) hash.update(render(site, page));
  for (const f of assets) hash.update(read(join(dir, f)));
  emit(join(dir, 'sw.js'), `/* Gerado por build.mjs. */\nconst CACHE = '${site.dir}@${hash.digest('hex').slice(0, 10)}';\nconst FILES = ${JSON.stringify(files, null, 2)};\nimportScripts('../shared/js/sw-core.js');\n`);
}

if (check && stale.length) {
  console.error(`Desatualizados (rode npm run build):\n${stale.join('\n')}`);
  process.exit(1);
}
console.log(check ? 'Páginas em dia.' : `${stale.length} arquivo(s) gravado(s).`);
