/* Monte seu PC: escolhe as peças, confere se combinam e soma preço e consumo. */
import { $, $$, esc, icon, img, initPage, money, toast } from '../ui.js';
import { PRODUCTS } from '../products.js';
import { PARTS, checkBuild } from '../core.js';
import * as state from '../state.js';

const SUGGESTED = { cpu: 'ryzen-7-5800x', mobo: 'placa-mae-b550', ram: 'memoria-ddr4-32', gpu: 'rtx-3090-msi-gaming-x-trio', ssd: 'ssd-nvme-1tb', cooler: 'water-cooler-360', psu: 'fonte-1000w', case: 'gabinete-vidro' };
const form = $('#montagem');
const query = new URLSearchParams(location.search);

form.innerHTML = Object.entries(PARTS).map(([part, label], i) => `
  <fieldset data-part="${part}"><legend><span>${i + 1}</span> ${label}</legend><div class="options">
    ${PRODUCTS.filter((p) => p.part === part).map((p) => `<label class="option"><input type="radio" name="${part}" value="${p.id}">
      <span><img src="${img(p.images[0])}" alt="" width="72" height="72" loading="lazy"><span><b>${esc(p.name)}</b><small>${esc(p.tag)}</small><em></em></span><strong>${money(p.price)}</strong></span></label>`).join('')}
  </div><button type="button" class="linkish" data-clear-part hidden>Tirar esta peça</button></fieldset>`).join('');

const build = () => Object.fromEntries(Object.keys(PARTS).map((k) => [k, state.product(form.elements[k].value)]).filter(([, p]) => p));
const select = (choice) => Object.keys(PARTS).forEach((k) => $$(`[name=${k}]`, form).forEach((i) => { i.checked = i.value === choice[k]; }));

function draw() {
  const b = build();
  const r = checkBuild(b);
  history.replaceState(null, '', Object.keys(b).length ? `?${new URLSearchParams(Object.entries(b).map(([k, p]) => [k, p.id]))}` : location.pathname);
  $$('[data-part]').forEach((f) => { $('[data-clear-part]', f).hidden = !b[f.dataset.part]; });

  // Marca cada opção que criaria um problema novo com o que já foi escolhido
  $$('.option', form).forEach((o) => {
    const input = $('input', o);
    const others = { ...b };
    delete others[input.name];
    const before = checkBuild(others).issues.map((x) => x.text);
    const clash = checkBuild({ ...others, [input.name]: state.product(input.value) }).issues.find((x) => x.level === 'erro' && !before.includes(x.text));
    o.classList.toggle('clash', Boolean(clash));
    $('em', o).textContent = clash ? 'Não combina com a montagem' : '';
  });

  const capacity = b.psu?.fit.supplies || 0;
  const load = capacity ? Math.min(100, Math.round((r.watts / capacity) * 100)) : 0;
  $('#resultado').innerHTML = `
    <p class="price big">${money(r.total)}</p><p class="parcel">12x de ${money(r.total / 12)} sem juros</p>
    ${r.watts ? `<div class="watts"><div><span>Consumo estimado</span><b>${r.watts} W</b></div>
      ${capacity ? `<div class="meter${r.watts > capacity ? ' over' : ''}" role="meter" aria-label="Uso da fonte" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${load}"><span style="width:${load}%"></span></div><p class="tag">${load}% da fonte de ${capacity} W</p>` : `<p class="tag">Fonte recomendada: ${r.recommended} W</p>`}</div>` : ''}
    <ul class="issues">${r.issues.map((i) => `<li class="${i.level}">${icon('alert')} <span>${esc(i.text)}</span></li>`).join('') || (Object.keys(b).length > 1 ? `<li class="ok">${icon('check')} <span>As peças escolhidas combinam.</span></li>` : '')}</ul>
    <p class="tag">${r.missing.length === 8 ? 'Escolha a primeira peça.' : r.missing.length ? `Falta: ${r.missing.map((k) => PARTS[k].toLowerCase()).join(', ')}.` : 'Montagem completa.'}</p>`;
  $('#comprar').disabled = !r.ok || !Object.keys(b).length;
  $('#status').textContent = r.issues.map((i) => i.text).join(' ');
}

form.addEventListener('change', draw);
form.addEventListener('click', (e) => {
  const f = e.target.closest('[data-clear-part]')?.closest('fieldset');
  if (!f) return;
  $$('input', f).forEach((i) => { i.checked = false; });
  draw();
  $('input', f).focus();
});
$('#sugerida').addEventListener('click', () => { select(SUGGESTED); draw(); });
$('#limpar').addEventListener('click', () => { select({}); draw(); });
$('#comprar').addEventListener('click', () => {
  Object.values(build()).forEach((p) => state.add(p.id));
  $('[data-open-cart]').click();
});
$('#copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); toast('Link da montagem copiado.'); } catch { toast('Copie o endereço na barra do navegador.'); }
});
select(Object.fromEntries(query));
initPage();
draw();
