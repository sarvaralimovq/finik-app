'use strict';
/* ===== Savings jars ("копилка"): separate from the balance; transfers move money between them ===== */
IC.piggy = '<svg viewBox="0 0 24 24"><path d="M19 12c0-3-3-5.5-7-5.5S5 9 5 12c0 2 1 3.5 3 4.5V20h3v-1.5h2V20h3v-3.2c1.2-.6 2-1.5 2.5-2.8H21v-3z"/><circle cx="15.5" cy="11" r=".8"/><path d="M9 6.5c0-1.2.9-2.2 2.2-2.2"/></svg>';
const jarAmount = j => S.smoves.filter(m => m.saving_id === j.id).reduce((s, m) => s + +m.amount, 0);
const jarMoves = j => S.smoves.filter(m => m.saving_id === j.id).sort((a, b) => (b.moved_on + b.created_at).localeCompare(a.moved_on + a.created_at));
function savingsCard() {
  const c = calc();
  return `<button class="glass card row press" data-sv style="width:100%;text-align:left"><div class="emo">${IC.piggy}</div><div class="grow"><div style="font-weight:650">${T('Копилка', 'Jamg‘arma', 'Savings')}</div><div class="small muted">${T('В копилке', 'Jamg‘armada', 'Saved')}: <b class="hide">${num(c.saved)}</b> · ${T('Всего', 'Jami', 'Total')}: <b class="hide">${num(c.total)}</b></div></div><span class="ch">${IC.chev}</span></button>`;
}
const SVP = { el: null };
function openSavings() { if (!SVP.el) { SVP.el = el('div', 'spage'); document.body.append(SVP.el); requestAnimationFrame(() => requestAnimationFrame(() => SVP.el && SVP.el.classList.add('show'))); } drawSavings(); }
function closeSavings() { const e = SVP.el; if (!e) return; SVP.el = null; e.classList.remove('show'); setTimeout(() => e.remove(), 400); }
function drawSavings() {
  if (!SVP.el) return; const st = SVP.el.scrollTop, c = calc();
  SVP.el.innerHTML = `<div class="shead"><button data-back>${IC.back}${T('Назад', 'Orqaga', 'Back')}</button><div class="grow"></div><button data-new>${T('Новая копилка', 'Yangi jamg‘arma', 'New jar')}</button></div><h1 style="margin-top:0">${T('Копилка', 'Jamg‘arma', 'Savings')}</h1>
  <div class="glass hero card" style="margin-bottom:12px"><div class="lbl">${T('Всего денег', 'Jami pul', 'Total money')}</div><div class="big hide">${num(c.total)}<small>${esc(cur())}</small></div>
  <div class="duo"><div><span class="small" style="opacity:.8">${T('Баланс (на руках)', 'Balans (qo‘lda)', 'Balance (spendable)')}</span><b class="hide">${num(c.balance)}</b></div><div><span class="small" style="opacity:.8">${T('В копилке', 'Jamg‘armada', 'In savings')}</span><b class="hide">${num(c.saved)}</b></div></div></div>
  ${S.savings.length ? `<div class="glass list">${S.savings.map(j => { const a = jarAmount(j), p = j.target > 0 ? Math.min(100, a / j.target * 100) : 0; return `<button class="item press" data-j="${j.id}" style="width:100%;text-align:left"><div class="emo" style="background:var(--acc-soft);color:var(--inc)">${IC.piggy}</div><div class="grow"><div style="font-weight:650">${esc(j.name)}</div>${j.target > 0 ? `<div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div><div class="small muted" style="margin-top:3px">${T('Цель', 'Maqsad', 'Goal')} ${num(j.target)} · ${Math.round(p)}%</div>` : ''}</div><div class="amt hide">${num(a)}</div></button>`; }).join('')}</div>` : `<div class="empty">${T('Создайте копилку и переводите в неё деньги с баланса. Баланс и копилка считаются отдельно.', 'Jamg‘arma yarating va balansdan pul o‘tkazing.', 'Create a jar and move money into it from your balance. Balance and savings are counted separately.')}<button class="btn press" style="margin-top:14px" data-new>${T('Создать копилку', 'Jamg‘arma yaratish', 'Create a jar')}</button></div>`}
  <div class="small muted" style="margin:12px 8px">${T('Перевод в копилку уменьшает баланс, снятие — возвращает. Можно просто указать, сколько уже накоплено, — баланс при этом не меняется.', 'Jamg‘armaga o‘tkazma balansni kamaytiradi. Mavjud summani ko‘rsatsangiz, balans o‘zgarmaydi.', 'Moving money into a jar lowers the balance; withdrawing brings it back. You can also just set how much you already have — the balance stays unchanged.')}</div>`;
  SVP.el.scrollTop = st; const E = SVP.el;
  $('[data-back]', E).onclick = closeSavings; $$('[data-new]', E).forEach(b => b.onclick = () => jarEditSheet(null)); $$('[data-j]', E).forEach(b => b.onclick = () => jarSheet(b.dataset.j));
}
async function addMove(j, amount, linked, kind, note) { await API().insert('savings_moves', { saving_id: j.id, amount, linked, kind, note: note || null, moved_on: todayIso() }); }
function jarEditSheet(id) {
  const j = id ? S.savings.find(x => x.id === id) : { name: '', target: '' };
  sheet(`<h3>${id ? T('Копилка', 'Jamg‘arma', 'Jar') : T('Новая копилка', 'Yangi jamg‘arma', 'New jar')}</h3>
  <div class="field"><label>${T('Название', 'Nomi', 'Name')}</label><input class="inp" id="n" value="${esc(j.name)}" placeholder="${T('Например: Отпуск', 'Masalan: Ta’til', 'e.g. Vacation')}"></div>
  <div class="field"><label>${T('Цель (необязательно)', 'Maqsad (ixtiyoriy)', 'Goal (optional)')} · ${esc(cur())}</label><input class="inp" id="t" inputmode="numeric" value="${j.target ? fmtInput(j.target) : ''}"></div>
  ${id ? '' : `<div class="field"><label>${T('Сколько положить сейчас', 'Hozir qancha', 'Initial amount')} · ${esc(cur())}</label><input class="inp" id="a" inputmode="numeric"></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Списать с баланса', 'Balansdan yechish', 'Take from balance')}<div class="small muted">${T('Выключите, если деньги уже лежат отдельно — просто укажете сумму', 'Pul allaqachon alohida bo‘lsa o‘chiring', 'Turn off if the money is already kept separately')}</div></div><button class="switch on" id="lk"></button></div>`}
  <button class="btn press" style="margin-top:14px" id="sv">${t('save')}</button>`, (sh, close) => {
    ['t', 'a'].forEach(k => { const i = $('#' + k, sh); if (i) i.oninput = () => i.value = fmtInput(i.value); }); const lk = $('#lk', sh); if (lk) lk.onclick = () => lk.classList.toggle('on'); setTimeout(() => $('#n', sh).focus(), 350);
    $('#sv', sh).onclick = async () => {
      const name = $('#n', sh).value.trim(); if (!name) return $('#n', sh).focus(); const target = +($('#t', sh).value || '').replace(/\s/g, '') || null; const a = +($('#a', sh)?.value || '').replace(/\s/g, '') || 0, linked = lk ? lk.classList.contains('on') : false;
      if (a > 0 && linked && a > calc().balance) return toast(T('Не хватает на балансе: доступно ', 'Balansda yetarli emas: ', 'Not enough balance: ') + num(calc().balance));
      try { if (id) await API().update('savings', id, { name, target }); else { const row = await API().insert('savings', { name, target }); if (a > 0) await addMove(row, a, linked, linked ? 'transfer' : 'set'); } } catch (e) { return toast(String(e.message || e)); }
      close(); toast(t('saved')); await refresh(true);
    };
  });
}
function moveSheet(j, mode) {
  const a0 = jarAmount(j), bal = calc().balance;
  const title = { deposit: T('Положить в копилку', 'Jamg‘armaga solish', 'Add to jar'), withdraw: T('Снять из копилки', 'Jamg‘armadan yechish', 'Take from jar'), set: T('Сколько сейчас в копилке', 'Hozir jamg‘armada qancha', 'Current amount in the jar') }[mode];
  sheet(`<h3>${title}</h3><div class="small muted" style="text-align:center">${esc(j.name)} · ${mode === 'deposit' ? T('доступно на балансе', 'balansda', 'balance available') + ': ' + num(bal) : T('сейчас', 'hozir', 'now') + ': ' + num(a0)} ${esc(cur())}</div>
  <input class="amount" id="am" inputmode="numeric" placeholder="0" value="${mode === 'set' ? fmtInput(a0) : ''}">
  ${mode === 'set' ? `<div class="small muted" style="margin:0 6px 12px">${T('Баланс не изменится — копилка просто покажет нужную сумму.', 'Balans o‘zgarmaydi.', 'The balance will not change.')}</div>` : `<div class="setrow"><div class="grow" style="font-weight:600">${mode === 'deposit' ? T('Списать с баланса', 'Balansdan yechish', 'Take from balance') : T('Вернуть на баланс', 'Balansga qaytarish', 'Return to balance')}</div><button class="switch on" id="lk"></button></div>`}
  <button class="btn press" style="margin-top:14px" id="sv">${t('save')}</button>`, (sh, close) => {
    const am = $('#am', sh); am.oninput = () => am.value = fmtInput(am.value); setTimeout(() => { am.focus(); am.select(); }, 350); const lk = $('#lk', sh); if (lk) lk.onclick = () => lk.classList.toggle('on');
    $('#sv', sh).onclick = async () => {
      const v = +am.value.replace(/\s/g, ''); if (!(v >= 0) || (mode !== 'set' && !(v > 0))) return am.focus(); const linked = lk ? lk.classList.contains('on') : false;
      try {
        if (mode === 'deposit') { if (linked && v > bal) return toast(T('Не хватает на балансе: доступно ', 'Balansda yetarli emas: ', 'Not enough balance: ') + num(bal)); await addMove(j, v, linked, linked ? 'transfer' : 'set'); }
        else if (mode === 'withdraw') { if (v > a0) return toast(T('В копилке только ', 'Jamg‘armada faqat ', 'Only in the jar: ') + num(a0)); await addMove(j, -v, linked, linked ? 'transfer' : 'set'); }
        else { const d = v - a0; if (d === 0) return close(); await addMove(j, d, false, 'set'); }
      } catch (e) { return toast(String(e.message || e)); }
      close(); haptic(15); toast(t('saved')); await refresh(true);
    };
  });
}
function jarSheet(id) {
  const j = S.savings.find(x => x.id === id); if (!j) return; const a = jarAmount(j), mv = jarMoves(j), p = j.target > 0 ? Math.min(100, a / j.target * 100) : 0;
  const lab = m => m.kind === 'set' ? T('Указано вручную', 'Qo‘lda ko‘rsatilgan', 'Set manually') : +m.amount > 0 ? T('С баланса в копилку', 'Balansdan jamg‘armaga', 'Balance → jar') : T('Из копилки на баланс', 'Jamg‘armadan balansga', 'Jar → balance');
  sheet(`<div class="row" style="margin-bottom:10px"><div class="emo" style="background:var(--acc-soft);color:var(--inc)">${IC.piggy}</div><div class="grow"><div style="font-size:20px;font-weight:800">${esc(j.name)}</div>${j.target > 0 ? `<div class="small muted">${T('Цель', 'Maqsad', 'Goal')} ${num(j.target)}</div>` : ''}</div><b style="font-size:22px" class="inc">${num(a)}</b></div>
  ${j.target > 0 ? `<div class="bar" style="margin-bottom:12px"><i style="width:${p}%"></i></div>` : ''}
  <div class="row" style="margin-bottom:10px"><button class="btn green press" data-m="deposit">${T('Положить', 'Solish', 'Add')}</button><button class="btn sec press" data-m="withdraw">${T('Снять', 'Yechish', 'Take')}</button></div>
  <button class="btn sec press" data-m="set" style="margin-bottom:12px">${T('Указать сумму', 'Summani ko‘rsatish', 'Set amount')}</button>
  ${mv.length ? `<div class="small muted" style="margin:0 6px 6px;font-weight:700;text-transform:uppercase;letter-spacing:.5px">${T('История', 'Tarix', 'History')}</div><div class="glass list" style="margin-bottom:12px;max-height:220px;overflow:auto">${mv.map(m => `<div class="item"><div class="grow"><div style="font-weight:600">${lab(m)}</div><div class="small muted">${fmtDate(m.moved_on)}</div></div><div class="amt ${+m.amount > 0 ? 'inc' : 'exp'}">${+m.amount > 0 ? '+' : '−'}${num(Math.abs(m.amount))}</div></div>`).join('')}</div>` : ''}
  <div class="row"><button class="btn sec press" id="ed">${t('edit')}</button><button class="btn sec press" id="dl" style="color:var(--exp)">${t('delete')}</button></div>`, (sh, close) => {
    $$('[data-m]', sh).forEach(b => b.onclick = () => { close(); setTimeout(() => moveSheet(j, b.dataset.m), 300); });
    $('#ed', sh).onclick = () => { close(); setTimeout(() => jarEditSheet(id), 300); };
    $('#dl', sh).onclick = () => { close(); setTimeout(() => confirmSheet(T('Удалить копилку? Деньги, переведённые с баланса, вернутся на баланс.', 'Jamg‘arma o‘chirilsinmi? Balansdan o‘tkazilgan pul qaytadi.', 'Delete this jar? Money moved from your balance returns to it.'), t('delete'), async () => { try { await API().delWhere('savings_moves', { saving_id: id }); await API().remove('savings', id); toast(t('deleted')); } catch (e) { toast(String(e.message || e)); } await refresh(true); }), 300); };
  });
}
const _bind3 = bindView; bindView = function () { _bind3(); $$('[data-sv]', $('#view')).forEach(b => b.onclick = ev => { ev.stopPropagation(); openSavings(); }); };
const _refresh3 = refresh; refresh = async function (f) { const r = await _refresh3(f); if (SVP.el) drawSavings(); return r; };
const _back1 = window.__back; window.__back = () => { if ($('.lock')) return; if ($('.vo [data-x]') || (S.sheetStack && S.sheetStack.length)) return _back1(); if (SVP.el) { closeSavings(); return; } _back1(); };
