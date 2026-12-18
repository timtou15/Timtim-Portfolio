/* Comportamento de cada página, escolhido pelos elementos presentes. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { SERVICES, SIZES, money, esc, service } = Pet;
  const names = (ids) => ids.map((i) => service(i).name).join(' + ');

  /* Cartões de serviço (início e página de serviços) */
  $$('[data-services]').forEach((box) => {
    const full = box.dataset.services === 'full';
    box.innerHTML = SERVICES.map((s) => `
      <article class="service" id="${s.id}">
        <img src="images/${full ? s.photo : s.img}.webp" alt="" width="360" height="260" loading="lazy">
        <div class="service-body">
          <h3>${s.name}</h3>
          <p>${s.short}</p>
          ${full ? `<ul class="ticks">${s.includes.map((i) => `<li>${i}</li>`).join('')}</ul>` : ''}
          <p class="price">${s.price.pequeno === s.price.grande ? '' : '<span>a partir de</span> '}${money(s.price.pequeno)}</p>
          <a class="btn ${full ? '' : 'ghost'}" href="agendamento.html?servico=${s.id}">Agendar ${s.name}</a>
        </div>
      </article>`).join('');
  });
  const table = $('#precos');
  if (table) {
    table.innerHTML = SERVICES.map((s) =>
      `<tr><th scope="row">${s.name}</th>${Object.keys(SIZES).map((k) => `<td>${money(s.price[k])}</td>`).join('')}</tr>`).join('');
  }
  $$('[data-open]').forEach((el) => {
    const o = Pet.openNow();
    el.textContent = o.text;
    el.classList.toggle('is-open', o.open);
  });

  /* Agendamento */
  const form = $('#form-agenda');
  if (form) {
    const query = new URLSearchParams(location.search);
    const editing = Pet.load().find((b) => b.id === query.get('remarcar'));
    const today = new Date();
    const last = new Date(today);
    last.setDate(last.getDate() + 60);

    $('#servicos').innerHTML = SERVICES.map((s) =>
      `<label class="choice"><input type="checkbox" name="servico" value="${s.id}"><span><b>${s.name}</b><small data-price="${s.id}"></small></span></label>`).join('');
    $('#portes').innerHTML = Object.entries(SIZES).map(([k, v]) =>
      `<label class="choice"><input type="radio" name="porte" value="${k}"><span><b>${v.name}</b><small>${v.range}</small></span></label>`).join('');

    const el = form.elements;
    const date = el.data;
    date.min = Pet.iso(today);
    date.max = Pet.iso(last);
    const chosen = () => $$('[name=servico]:checked', form).map((i) => i.value);
    const size = () => el.porte.value;
    const val = (k) => el[k].value.trim();
    let hour = null;

    function drawSlots() {
      const box = $('#horarios');
      const ids = chosen();
      const hint = (t) => { hour = null; box.innerHTML = `<p class="hint">${t}</p>`; };
      if (!date.value || !ids.length) return hint('Escolha o serviço e a data para ver os horários livres.');
      if (date.value > date.max || date.value < date.min) return hint('Escolha uma data entre hoje e os próximos 60 dias.');
      const list = Pet.slots(date.value, ids, editing && editing.id);
      if (!list.some((s) => s.free)) {
        return hint(Pet.parse(date.value).getDay() === 0
          ? 'Não abrimos aos domingos. Escolha outro dia.'
          : 'Nenhum horário livre para esse tempo de atendimento. Tente outro dia.');
      }
      if (!list.some((s) => s.hour === hour && s.free)) hour = null;
      box.innerHTML = list.map((s) =>
        `<label class="slot"><input type="radio" name="hora" value="${s.hour}"${s.free ? '' : ' disabled'}${s.hour === hour ? ' checked' : ''}><span>${s.hour}h</span></label>`).join('');
    }

    function drawSummary() {
      const ids = chosen();
      SERVICES.forEach((s) => {
        $(`[data-price=${s.id}]`).textContent = size() ? money(s.price[size()]) : `a partir de ${money(s.price.pequeno)}`;
      });
      $('#campo-alergia').hidden = !el.temAlergia.checked;
      $('#campo-endereco').hidden = !ids.includes('taxidog');
      const unset = 'A definir';
      const rows = [
        ['Pet', val('pet') || unset],
        ['Porte', size() ? SIZES[size()].name : unset],
        ['Serviços', ids.length ? names(ids) : unset],
        ['Quando', date.value && hour !== null ? `${Pet.longDate(date.value)}, ${hour}h` : unset],
        ['Duração', Pet.duration(ids) ? `${Pet.duration(ids) / 60}h` : unset]
      ];
      $('#resumo').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
      $('#total').textContent = ids.length && size() ? money(Pet.total(ids, size())) : unset;
    }

    function setError(name, msg) {
      const box = $(`[data-error=${name}]`);
      if (box) box.textContent = msg;
      if (el[name] && el[name].setAttribute) el[name].setAttribute('aria-invalid', Boolean(msg));
    }

    function validate() {
      const ids = chosen();
      const digits = val('telefone').replace(/\D/g, '').length;
      const errors = {
        pet: val('pet') ? '' : 'Informe o nome do pet.',
        porte: size() ? '' : 'Escolha o porte.',
        alergia: el.temAlergia.checked && !val('alergia') ? 'Descreva a alergia.' : '',
        servico: !ids.length ? 'Escolha pelo menos um serviço.'
          : ids.every((i) => service(i).addon) ? 'O TaxiDog acompanha outro serviço. Escolha também banho, tosa ou veterinário.' : '',
        endereco: ids.includes('taxidog') && !val('endereco') ? 'Informe onde buscamos o pet.' : '',
        data: date.value ? '' : 'Escolha a data.',
        hora: hour === null ? 'Escolha um horário livre.' : '',
        tutor: val('tutor') ? '' : 'Informe seu nome.',
        telefone: digits === 10 || digits === 11 ? '' : 'Informe o telefone com DDD.'
      };
      Object.entries(errors).forEach(([k, msg]) => setError(k, msg));
      const first = Object.keys(errors).find((k) => errors[k]);
      if (!first) return true;
      const area = $(`[data-error=${first}]`).closest('.field, fieldset');
      const input = el[first] && el[first].focus ? el[first] : $(`[name=${first}]:not([disabled])`, area);
      if (input) input.focus({ preventScroll: true });
      area.scrollIntoView({ block: 'center' });
      return false;
    }

    if (editing) {
      $('#titulo-agenda').textContent = `Remarcar horário de ${editing.pet}`;
      ['especie', 'pet', 'alergia', 'endereco', 'tutor', 'telefone', 'porte'].forEach((k) => { el[k].value = editing[k]; });
      el.temAlergia.checked = Boolean(editing.alergia);
      $$('[name=servico]', form).forEach((i) => { i.checked = editing.services.includes(i.value); });
      if (editing.date >= date.min) { date.value = editing.date; hour = editing.hour; }
      $('button[type=submit]', form).textContent = 'Confirmar novo horário';
    } else {
      const pre = $$('[name=servico]', form).find((i) => i.value === query.get('servico'));
      if (pre) pre.checked = true;
    }
    drawSlots();
    drawSummary();

    form.addEventListener('input', (e) => {
      const n = e.target.name;
      if (n === 'hora') hour = Number(e.target.value);
      if (n === 'servico' || n === 'data') drawSlots();
      if (n === 'telefone') {
        const d = e.target.value.replace(/\D/g, '').slice(0, 11);
        e.target.value = d.length < 3 ? d : `(${d.slice(0, 2)}) ${d.length > 6 ? `${d.slice(2, -4)}-${d.slice(-4)}` : d.slice(2)}`;
      }
      setError(n === 'temAlergia' ? 'alergia' : n, '');
      drawSummary();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) return;
      const ids = chosen();
      // Outra aba pode ter ocupado o horário depois que a lista foi desenhada.
      if (!Pet.slots(date.value, ids, editing && editing.id).some((s) => s.hour === hour && s.free)) {
        drawSlots();
        drawSummary();
        setError('hora', 'Esse horário não está mais livre. Escolha outro.');
        return;
      }
      const booking = {
        id: editing ? editing.id : `PSM-${Date.now().toString(36).toUpperCase()}`,
        especie: val('especie'), pet: val('pet'), porte: size(), services: ids,
        alergia: el.temAlergia.checked ? val('alergia') : '',
        endereco: ids.includes('taxidog') ? val('endereco') : '',
        date: date.value, hour, tutor: val('tutor'), telefone: val('telefone'), total: Pet.total(ids, size())
      };
      Pet.save([...Pet.load().filter((b) => b.id !== booking.id), booking]);
      $('#agenda').hidden = true;
      $('#sucesso').hidden = false;
      $('#sucesso-texto').textContent = `${booking.pet} tem horário em ${Pet.longDate(booking.date)}, às ${booking.hour}h (${names(ids)}). Código ${booking.id}.`;
      $('#baixar-ics').onclick = () => Pet.downloadIcs(booking);
      $('#sucesso h1').focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
  }

  /* Meus agendamentos */
  const list = $('#lista');
  if (list) {
    const card = (b, upcoming) => `
      <article class="booking" data-id="${esc(b.id)}">
        <div class="when"><b>${Pet.parse(b.date).getDate()}</b><span>${Pet.parse(b.date).toLocaleDateString('pt-BR', { month: 'short' })}</span></div>
        <div class="what">
          <h3>${esc(b.pet)}: ${names(b.services)}</h3>
          <p>${Pet.longDate(b.date)}, ${b.hour}h, ${money(b.total)}</p>
          ${b.alergia ? `<p>Alergia: ${esc(b.alergia)}</p>` : ''}
          <p class="hint">Código ${esc(b.id)}</p>
        </div>
        <div class="actions">
          ${upcoming ? `<a class="btn small" href="agendamento.html?remarcar=${encodeURIComponent(b.id)}">Remarcar</a><button type="button" class="btn ghost small" data-act="ics">Pôr na agenda</button>` : ''}
          <button type="button" class="btn danger small" data-act="del">${upcoming ? 'Cancelar' : 'Remover'}</button>
        </div>
      </article>`;
    const draw = () => {
      const now = new Date();
      const start = (b) => { const d = Pet.parse(b.date); d.setHours(b.hour); return d; };
      const all = Pet.load().sort((a, b) => start(a) - start(b));
      const next = all.filter((b) => start(b) >= now);
      const past = all.filter((b) => start(b) < now).reverse();
      list.innerHTML = all.length
        ? (next.length ? `<h2>Próximos</h2>${next.map((b) => card(b, true)).join('')}` : '') +
          (past.length ? `<h2>Anteriores</h2>${past.map((b) => card(b, false)).join('')}` : '')
        : '<div class="empty"><h2>Nenhum horário marcado</h2><p>Quando você agendar, ele aparece aqui para remarcar ou cancelar.</p><a class="btn" href="agendamento.html">Agendar horário</a></div>';
    };
    list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const b = Pet.load().find((x) => x.id === btn.closest('.booking').dataset.id);
      if (!b) return draw();
      if (btn.dataset.act === 'ics') return Pet.downloadIcs(b);
      if (!btn.dataset.sure) {
        const label = btn.textContent;
        btn.dataset.sure = '1';
        btn.textContent = 'Confirmar?';
        setTimeout(() => { delete btn.dataset.sure; btn.textContent = label; }, 4000);
        return;
      }
      Pet.save(Pet.load().filter((x) => x.id !== b.id));
      draw();
      Pet.toast(`Horário de ${b.pet} removido.`);
    });
    draw();
  }

  /* Contato */
  const contact = $('#form-contato');
  if (contact) {
    contact.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contact.elements.nome.value.trim();
      const ok = $('#contato-ok');
      if (!name || !contact.elements.mensagem.value.trim()) { ok.textContent = 'Preencha o nome e a mensagem.'; return; }
      ok.textContent = `Obrigado, ${name}! Como este site é uma demonstração, a mensagem não foi enviada a ninguém. Para falar com o autor, use o formulário do portfólio.`;
      contact.reset();
    });
  }
})();
