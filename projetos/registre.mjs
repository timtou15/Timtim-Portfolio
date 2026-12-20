/* Gera os documentos da Rebijoux, o registro com as impressões digitais e o carimbo no Bitcoin.
   node registre.mjs           refaz tudo e pede um carimbo novo (rode quando um documento ou ficha mudar)
   node registre.mjs --upgrade grava o bloco do Bitcoin na prova, algumas horas depois
   Usa o Chrome instalado para criar os PDFs. Se ele estiver em outro lugar, informe em CHROME. */
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { PIECES, photo, sheet } from './rebijoux/js/collection.js';
import { sha256 } from './rebijoux/js/core.js';
import { checkProof, parseProof, stamp, upgrade, writeProof } from './rebijoux/js/ots.js';
import { LANGS, PRIVATE, documents } from './src/rebijoux-docs.mjs';

const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const site = fileURLToPath(new URL('./rebijoux/', import.meta.url));
const out = join(site, 'registre');
const proofFile = join(out, 'registre.json.ots');

if (process.argv.includes('--upgrade')) {
  const proof = await parseProof(new Uint8Array(readFileSync(proofFile)));
  if (await upgrade(proof)) writeFileSync(proofFile, writeProof(proof));
  console.log(await checkProof(proof));
} else {
  mkdirSync(join(out, 'fiches'), { recursive: true });
  const entries = [];
  const add = async (entry, bytes) => entries.push({ ...entry, sha256: await sha256(bytes), bytes: bytes.length });
  const temp = mkdtempSync(join(tmpdir(), 'rebijoux-'));
  try {
    const jobs = LANGS.flatMap((lang) => documents(lang).map((doc) => ({ ...doc, lang, file: `${doc.id}-${lang}.pdf` })));
    // Um Chrome por idioma ao mesmo tempo, cada um com o próprio perfil
    await Promise.all(LANGS.map(async (lang) => {
      for (const job of jobs.filter((j) => j.lang === lang)) {
        const source = join(temp, `${job.file}.html`);
        writeFileSync(source, job.html);
        await promisify(execFile)(CHROME, ['--headless=new', `--user-data-dir=${join(temp, lang)}`, '--no-pdf-header-footer', '--virtual-time-budget=8000', `--print-to-pdf=${join(out, job.file)}`, pathToFileURL(source).href]);
      }
    }));
    for (const { id, kind, lang, file, title } of jobs) await add({ id, kind, lang, title, file }, readFileSync(join(out, file)));
  } finally { rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
  for (const piece of PIECES) {
    const bytes = Buffer.from(`${JSON.stringify(sheet(piece, await sha256(readFileSync(join(site, 'images', photo(piece))))), null, 2)}\n`);
    const file = `fiches/${piece.ref.toLowerCase()}.json`;
    writeFileSync(join(out, file), bytes);
    await add({ id: piece.ref.toLowerCase(), kind: 'sheet', ref: piece.ref, title: piece.name, file }, bytes);
  }
  for (const [id, title, hash] of PRIVATE) entries.push({ id, kind: 'private', title: title[0], sha256: hash });
  const register = Buffer.from(`${JSON.stringify({ name: 'Registre Rebijoux', edition: 2, documents: entries }, null, 2)}\n`);
  writeFileSync(join(out, 'registre.json'), register);
  writeFileSync(proofFile, writeProof(await stamp(await sha256(register))));
  console.log(`${entries.length} impressões digitais no registro, carimbo enviado ao Bitcoin.`);
}
