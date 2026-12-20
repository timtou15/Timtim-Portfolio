/* Monte seu PC: escolhe as peças, confere se combinam e soma preço e consumo. */
import { $, $$, esc, icon, img, initPage, money, toast } from '../ui.js';
import { PRODUCTS } from '../products.js';
import { PARTS, PRESETS, checkBuild } from '../core.js';
import * as state from '../state.js';

const form = $('#montagem');
const query = new URLSearchParams(location.search);
const only = $('#so-combina');
const order = $('#ordem-pecas');

form.innerHTML = Object.entries(PARTS).map(([part, label], i) => {
  const list = PRODUCTS.filter((p) => p.part === part);
  return `
  <fieldset data-part="${part}"><legend><span>${i + 1}</span> ${label} <small class="tag" data-count></small></legend><div class="options">
    ${list.map((p) => `<label class="option" data-price="${p.price}" data-name="${esc(p.name)}"><input type="radio" name="${part}" value="${p.id}">
      <span><img src="${img(p.images[0])}" alt="" width="72" height="72" loading="lazy"><span><b>${esc(p.name)}</b><small>${esc(p.tag)}${p.cond ? ` · <i class="used">${p.cond}</i>` : ''}${p.fit?.score ? ` · ${esc(p.specs['Indicada para'])}` : ''}</small><em></em></span><strong>${money(p.price)}</strong></span></label>`).join('')}
  </div><p class="tag hidden-note" hidden></p><button type="button" class="linkish" data-clear-part hidden>Tirar esta peça</button></fieldset>`;
}).join('');

$('#prontas').innerHTML = Object.entries(PRESETS).map(([key, p]) => {
  const r = checkBuild(Object.fromEntries(Object.entries(p.parts).map(([k, id]) => [k, state.product(id)])));
  return `<button type="button" class="preset" data-preset="${key}"><b>${esc(p.name)}</b><span>${esc(p.text)}</span><strong>${money(r.total)}</strong></button>`;
}).join('');

const build = () => Object.fromEntries(Object.keys(PARTS).map((k) => [k, state.product(form.elements[k].value)]).filter(([, p]) => p));
const select = (choice) => Object.keys(PARTS).forEach((k) => $$(`[name=${k}]`, form).forEach((i) => { i.checked = i.value === choice[k]; }));

function sortOptions() {
  const by = order.value;
  $$('.options', form).forEach((box) => {
    const items = $$('.option', box);
    items.sort((a, b) => (by === 'nome' ? a.dataset.name.localeCompare(b.dataset.name, 'pt-BR') : (by === 'maior' ? -1 : 1) * (a.dataset.price - b.dataset.price)));
    box.append(...items);
  });
}

function draw() {
  const b = build();
  const r = checkBuild(b);
  history.replaceState(null, '', Object.keys(b).length ? `?${new URLSearchParams(Object.entries(b).map(([k, p]) => [k, p.id]))}` : location.pathname);

  // Marca cada opção que criaria um problema novo com o que já foi escolhido
  $$('[data-part]', form).forEach((f) => {
    const part = f.dataset.part;
    const others = { ...b };
    delete others[part];
    const before = checkBuild(others).issues.map((x) => x.text);
    let hidden = 0;
    $$('.option', f).forEach((o) => {
      const input = $('input', o);
      const clash = checkBuild({ ...others, [part]: state.product(input.value) }).issues.find((x) => x.level === 'erro' && !before.includes(x.text));
      o.classList.toggle('clash', Boolean(clash));
      $('em', o).textContent = clash ? clash.text : '';
      o.hidden = Boolean(clash) && only.checked && !input.checked;
      hidden += o.hidden;
    });
    const total = $$('.option', f).length;
    $('[data-count]', f).textContent = `${total - hidden} de ${total}`;
    const note = $('.hidden-note', f);
    note.hidden = !hidden;
    note.textContent = `${hidden} ${hidden === 1 ? 'opção escondida porque não combina' : 'opções escondidas porque não combinam'} com o que você já escolheu.`;
    $('[data-clear-part]', f).hidden = !b[part];
  });

  const capacity = b.psu?.fit.supplies || 0;
  const load = capacity ? Math.min(100, Math.round((r.watts / capacity) * 100)) : 0;
  $('#resultado').innerHTML = `
    <p class="price big">${money(r.total)}</p><p class="parcel">12x de ${money(r.total / 12)} sem juros</p>
    ${r.gaming ? `<p class="note">${icon('chip')} <span>Indicado para: <b>${esc(r.gaming)}</b></span></p>` : ''}
    ${r.watts ? `<div class="watts"><div><span>Consumo estimado</span><b>${r.watts} W</b></div>
      ${capacity ? `<div class="meter${r.watts > capacity ? ' over' : ''}" role="meter" aria-label="Uso da fonte" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${load}"><span style="width:${load}%"></span></div><p class="tag">${load}% da fonte de ${capacity} W</p>` : `<p class="tag">Fonte recomendada: ${r.recommended} W</p>`}</div>` : ''}
    <ul class="issues">${r.issues.map((i) => `<li class="${i.level}">${icon('alert')} <span>${esc(i.text)}</span></li>`).join('') || (Object.keys(b).length > 1 ? `<li class="ok">${icon('check')} <span>As peças escolhidas combinam.</span></li>` : '')}</ul>
    <p class="tag">${!Object.keys(b).length ? 'Escolha a primeira peça ou comece por uma montagem pronta.' : r.missing.length ? `Falta: ${r.missing.map((k) => PARTS[k].toLowerCase()).join(', ')}.` : 'Montagem completa.'}</p>
    ${Object.keys(b).length ? `<ul class="picked">${Object.entries(b).map(([k, p]) => `<li><span>${PARTS[k]}</span><a href="produto.html?id=${p.id}">${esc(p.name)}</a></li>`).join('')}</ul>` : ''}`;
  $('#comprar').disabled = !r.ok || !Object.keys(b).length;
  $('#status').textContent = r.issues.map((i) => i.text).join(' ');
}

form.addEventListener('change', draw);
only.addEventListener('change', draw);
order.addEventListener('change', sortOptions);
form.addEventListener('click', (e) => {
  const f = e.target.closest('[data-clear-part]')?.closest('fieldset');
  if (!f) return;
  $$('input', f).forEach((i) => { i.checked = false; });
  draw();
  $('input', f).focus();
});
$('#prontas').addEventListener('click', (e) => {
  const key = e.target.closest('[data-preset]')?.dataset.preset;
  if (!key) return;
  select(PRESETS[key].parts);
  draw();
  toast(`Montagem ${PRESETS[key].name.toLowerCase()} aplicada. Troque o que quiser.`);
});
$('#limpar').addEventListener('click', () => { select({}); draw(); });
$('#comprar').addEventListener('click', () => {
  Object.values(build()).forEach((p) => state.add(p.id));
  $('[data-open-cart]').click();
});
$('#copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); toast('Link da montagem copiado.'); } catch { toast('Copie o endereço na barra do navegador.'); }
});
select(Object.fromEntries(query));
sortOptions();
initPage();
draw();
