'use strict';
/* ===== helpers: language, icons ===== */
const T = (ru, uz, en) => ({ ru, uz, en }[S.profile.lang] || ru);
Object.assign(IC, {
  tg: '<svg viewBox="0 0 24 24"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/></svg>',
  sliders: '<svg viewBox="0 0 24 24"><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
  food: '<svg viewBox="0 0 24 24"><path d="M7 3v7a2 2 0 0 0 2 2v9M11 3v7M7 7h4M17 3c-2 2-3 4-3 7 0 2 1 3 3 3v8"/></svg>',
  water: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  car: '<svg viewBox="0 0 24 24"><path d="M5 16v-5l2-5h10l2 5v5M3 16h18M7 16v2M17 16v2"/><circle cx="8" cy="13" r=".7"/><circle cx="16" cy="13" r=".7"/></svg>',
  bills: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>',
  health: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  play: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.5 2.4 3.5 5.2"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M7 7h13l-3-3M17 17H4l3 3"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/></svg>',
  salary: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  layers: '<svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
  gift: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-2 0-4-1-4-3s3-2 4 3c1-5 4-5 4-3s-2 3-4 3"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6 15h4"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h6M9.5 16h6"/></svg>',
  repeat: '<svg viewBox="0 0 24 24"><path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  appear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  wallet: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/></svg>',
});
const ico = n => IC[n] || IC.dots;
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

/* ===== prefs ===== */
const pref = (k, d) => store.get(k, d);
function applyPrefs() {
  const h = document.documentElement, acc = pref('accent', null);
  if (acc) { h.style.setProperty('--acc', acc); h.style.setProperty('--acc-soft', hexA(acc, .13)); } else { h.style.removeProperty('--acc'); h.style.removeProperty('--acc-soft'); }
  h.classList.toggle('noanim', pref('anim', true) === false);
  h.style.setProperty('--zoom', { s: .92, m: 1, l: 1.1 }[pref('fs', 'm')] || 1);
  document.body.classList.toggle('nolabels', pref('labels', true) === false);
  document.body.classList.toggle('priv', !!pref('privacy', false));
}
const setPref = (k, v) => { store.set(k, v); applyPrefs(); };
const srv = (k, d) => { const v = (S.profile.settings || {})[k]; return v === undefined ? d : v; };
async function setSrv(k, v) { S.profile.settings = { ...(S.profile.settings || {}), [k]: v }; try { await API().saveProfile({ settings: S.profile.settings }); } catch (e) { toast(String(e.message || e)); } }
function srLang() { const v = pref('sr', 'auto'); return v === 'auto' ? L()._sr : v; }
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function wakeWords() { const w = String(pref('wake', 'Финик') || 'Финик').trim().toLowerCase(); return [...new Set([w, 'финик', 'финек', 'финнык', 'фини', 'finik', 'finnik', 'fenik', 'finick'])]; }
function wakeRe() { return new RegExp('^\\s*(' + wakeWords().map(escRe).join('|') + ')[,.!:\\s]*', 'i'); }

/* ===== speech output: Gemini voice (human) with device fallback ===== */
let actx;
function playPcm(b64, rate = 24000, mime = '') {
  return new Promise(res => {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      const bin = atob(b64);
      const play = buf => { const src = actx.createBufferSource(); src.buffer = buf; src.connect(actx.destination); src.onended = () => res(); src.start(); };
      if (/wav|mpeg|mp3|ogg/.test(mime) || bin.slice(0, 4) === 'RIFF') {
        const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        actx.decodeAudioData(u.buffer, play, () => res()); return;
      }
      const n = bin.length >> 1, f = new Float32Array(n);
      for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; f[i] = v / 32768; }
      const buf = actx.createBuffer(1, n, rate); buf.copyToChannel(f, 0); play(buf);
    } catch { res(); }
  });
}
function speak(text) {
  return new Promise(res => {
    const clean = String(text || '').replace(/[−+≈]/g, ' ').slice(0, 400); if (!clean) return res();
    try {
      if (window.Android?.speak) { Android.speak(clean, srLang()); return setTimeout(res, Math.min(9000, clean.length * 65)); }
      const u = new SpeechSynthesisUtterance(clean); u.lang = srLang(); u.onend = res; u.onerror = res; speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(res, 12000);
    } catch { res(); }
  });
}
async function playReply(res) {
  if (!store.get('speak', true) || !res || !res.reply) return;
  if (S.demo || pref('ttsEngine', 'gemini') === 'device') return speak(res.reply);
  try { const r = await API().ai({ tts_only: true, text: res.reply, voice_name: pref('voiceName', 'Sulafat') }); if (r.audio?.pcm_b64) return playPcm(r.audio.pcm_b64, r.audio.rate || 24000, r.audio.mime || ''); } catch {}
  return speak(res.reply);
}
function actLabel(a) {
  const i = a.input || a.result || {};
  switch (a.tool) {
    case 'add_transaction': return `${i.type === 'income' ? '+' : '−'}${num(i.amount)} · ${catName(i.category)}`;
    case 'add_reminder': return T('Напоминание', 'Eslatma', 'Reminder') + ': ' + (i.text || '');
    case 'add_income_source': return T('Доход', 'Daromad', 'Income') + ': ' + (i.name || '');
    case 'add_recurring_payment': return T('Платёж', "To'lov", 'Payment') + ': ' + (i.name || '');
    case 'set_budget': return T('Лимит', 'Limit', 'Limit') + ': ' + catName(i.category);
    case 'set_balance': return T('Баланс', 'Balans', 'Balance') + ': ' + num(i.amount);
    case 'add_debt': return (i.direction === 'owe' ? T('Я должен', 'Qarzdorman', 'I owe') : T('Мне должны', 'Menga qarz', 'Owed to me')) + ': ' + (i.person || '');
    case 'pay_debt': return T('Платёж по долгу', "Qarz to'lovi", 'Debt payment') + ': ' + (i.person || '');
    case 'delete_transaction': return T('Удалено', "O'chirildi", 'Deleted');
    case 'complete_reminder': return T('Готово', 'Tayyor', 'Done');
  }
}

/* ===== DEBTS ===== */
const debtCounts = d => !['pending_in', 'pending_out', 'rejected'].includes(d.confirm);
const debtPaid = d => S.dpays.filter(p => p.debt_id === d.id).reduce((s, p) => s + +p.amount, 0);
const debtLeft = d => Math.max(0, +d.amount - debtPaid(d));
function debtTotals() {
  const o = { owe: 0, owed: 0, took: 0, gave: 0, back: 0, got: 0 };
  for (const d of S.debts) { if (!debtCounts(d)) continue; const paid = debtPaid(d), left = debtLeft(d); if (d.direction === 'owe') { o.took += +d.amount; o.back += paid; if (d.status === 'open') o.owe += left; } else { o.gave += +d.amount; o.got += paid; if (d.status === 'open') o.owed += left; } }
  return o;
}
function debtCard() {
  const o = debtTotals(); const none = !S.debts.some(d => d.status === 'open' && debtCounts(d));
  return `<button class="glass card row press" data-debts style="width:100%;text-align:left"><div class="emo">${IC.swap}</div><div class="grow"><div style="font-weight:650">${T('Долги', 'Qarzlar', 'Debts')}${pendBadge()}</div><div class="small muted">${none ? T('Нет открытых долгов', "Ochiq qarz yo'q", 'No open debts') : `${T('Мне должны', 'Menga qarz', 'Owed to me')}: <b class="inc hide">${num(o.owed)}</b> · ${T('Я должен', 'Qarzdorman', 'I owe')}: <b class="exp hide">${num(o.owe)}</b>`}</div></div><span class="ch">${IC.chev}</span></button>`;
}
const DBP = { el: null, tab: 'owed' };
function openDebts(tab) {
  if (tab) DBP.tab = tab;
  if (!DBP.el) { DBP.el = el('div', 'spage'); document.body.append(DBP.el); requestAnimationFrame(() => requestAnimationFrame(() => DBP.el && DBP.el.classList.add('show'))); }
  drawDebts();
}
function closeDebts() { const e = DBP.el; if (!e) return; DBP.el = null; e.classList.remove('show'); setTimeout(() => e.remove(), 400); }
function dueBadge(d) {
  if (d.status !== 'open' || !d.due_date) return '';
  const n = dayDiff(todayIso(), d.due_date);
  return n < 0 ? `<span class="badge" style="background:rgba(220,38,38,.12);color:var(--exp)">${T('Просрочено', "Muddati o'tgan", 'Overdue')} ${-n} ${t('days')}</span>` : `<span class="badge">${n === 0 ? t('today') : T('Через', 'Yana', 'In') + ' ' + n + ' ' + t('days')}</span>`;
}
function drawDebts() {
  if (!DBP.el) return; const st = DBP.el.scrollTop; const o = debtTotals(); const tab = DBP.tab;
  const mk = d => { const paid = debtPaid(d), left = debtLeft(d), p = Math.min(100, paid / d.amount * 100); return `<button class="item press" data-d="${d.id}" style="width:100%;text-align:left"><div class="emo" style="background:${d.direction === 'owed' ? 'var(--acc-soft);color:var(--inc)' : 'rgba(220,38,38,.1);color:var(--exp)'}">${esc((d.person || '?')[0].toUpperCase())}</div><div class="grow"><div class="row" style="gap:8px"><b class="ellip">${esc(d.person)}</b>${dueBadge(d)}${d.status === 'closed' ? `<span class="badge ok">${T('Закрыт', 'Yopilgan', 'Closed')}</span>` : ''}</div><div class="bar" style="margin-top:6px"><i style="width:${p}%"></i></div><div class="small muted" style="margin-top:4px">${T('Выплачено', "To'langan", 'Paid')} ${num(paid)} ${T('из', 'dan', 'of')} ${num(d.amount)}</div></div><div class="amt ${d.direction === 'owed' ? 'inc' : 'exp'}">${num(left)}</div></button>`; };
  let body = '';
  if (tab === 'hist') {
    const ev = [];
    for (const d of S.debts.filter(debtCounts)) { ev.push({ date: d.created_on, ts: d.created_at, k: d.direction === 'owe' ? 'took' : 'gave', who: d.person, amt: +d.amount, id: d.id }); }
    for (const p of S.dpays) { const d = S.debts.find(x => x.id === p.debt_id); if (d) ev.push({ date: p.paid_on, ts: p.created_at, k: d.direction === 'owe' ? 'ret' : 'rec', who: d.person, amt: +p.amount, id: d.id }); }
    ev.sort((a, b) => (b.date + b.ts).localeCompare(a.date + a.ts));
    const lab = { took: T('Взял у', 'Oldim:', 'Borrowed from'), gave: T('Дал(а)', 'Berdim:', 'Lent to'), ret: T('Вернул(а)', 'Qaytardim:', 'Repaid'), rec: T('Вернули мне', 'Qaytardi:', 'Got back from') };
    const col = { took: 'inc', gave: 'exp', ret: 'exp', rec: 'inc' }; const sg = { took: '+', gave: '−', ret: '−', rec: '+' };
    body = `<div class="glass card"><div class="row small" style="padding:3px 0"><span class="grow muted">${T('Всего взял', 'Jami oldim', 'Total borrowed')}</span><b>${num(o.took)}</b></div><div class="row small" style="padding:3px 0"><span class="grow muted">${T('Из них вернул', 'Qaytardim', 'Repaid')}</span><b>${num(o.back)}</b></div><div class="row small" style="padding:3px 0"><span class="grow muted">${T('Всего дал', 'Jami berdim', 'Total lent')}</span><b>${num(o.gave)}</b></div><div class="row small" style="padding:3px 0"><span class="grow muted">${T('Мне вернули', 'Menga qaytardi', 'Returned to me')}</span><b>${num(o.got)}</b></div></div>` +
      (ev.length ? `<div class="glass list">${ev.map(e => `<button class="item press" data-d="${e.id}" style="width:100%;text-align:left"><div class="grow"><div style="font-weight:600">${lab[e.k]} ${esc(e.who)}</div><div class="small muted">${fmtDate(e.date)}</div></div><div class="amt ${col[e.k]}">${sg[e.k]}${num(e.amt)}</div></button>`).join('')}</div>` : `<div class="empty">${t('empty')}</div>`);
  } else {
    const list = S.debts.filter(d => d.direction === tab && debtCounts(d)).sort((a, b) => (a.status === b.status ? 0 : a.status === 'open' ? -1 : 1) || (a.due_date || '9').localeCompare(b.due_date || '9'));
    body = list.length ? `<div class="glass list">${groupDebts(list).map(g => g.length === 1 ? mk(g[0]) : groupRow(g)).join('')}</div>` : `<div class="empty">${T('Здесь пока пусто', 'Bu yerda hozircha bo‘sh', 'Nothing here yet')}</div>`;
  }
  DBP.el.innerHTML = `<div class="shead"><button data-back>${IC.back}${T('Назад', 'Orqaga', 'Back')}</button><div class="grow"></div><button data-addd>${T('Добавить', "Qo'shish", 'Add')}</button></div><h1 style="margin-top:0">${T('Долги', 'Qarzlar', 'Debts')}</h1>
  <div class="row" style="gap:10px;margin-bottom:12px"><div class="glass card grow" style="margin:0"><div class="small muted">${T('Мне должны', 'Menga qarz', 'Owed to me')}</div><div class="inc hide" style="font-size:22px;font-weight:800">${num(o.owed)}</div></div><div class="glass card grow" style="margin:0"><div class="small muted">${T('Я должен', 'Qarzdorman', 'I owe')}</div><div class="exp hide" style="font-size:22px;font-weight:800">${num(o.owe)}</div></div></div>
  <div class="seg"><button data-tb="owed" class="${tab === 'owed' ? 'on' : ''}">${T('Мне должны', 'Menga', 'Owed to me')}</button><button data-tb="owe" class="${tab === 'owe' ? 'on' : ''}">${T('Я должен', 'Men', 'I owe')}</button><button data-tb="hist" class="${tab === 'hist' ? 'on' : ''}">${T('История', 'Tarix', 'History')}</button></div>${body}`;
  DBP.el.scrollTop = st;
  $('[data-back]', DBP.el).onclick = closeDebts; $('[data-addd]', DBP.el).onclick = () => debtAddSheet(tab === 'owe' ? 'owe' : 'owed');
  $$('[data-tb]', DBP.el).forEach(b => b.onclick = () => { DBP.tab = b.dataset.tb; drawDebts(); });
  $$('[data-d]', DBP.el).forEach(b => b.onclick = () => debtSheet(b.dataset.d));
}
async function debtTx(direction, kind, person, amount, date) {
  // borrowed -> money in; lent -> money out; repay reverses
  const income = (direction === 'owe' && kind === 'open') || (direction === 'owed' && kind === 'pay');
  await API().insert('transactions', { type: income ? 'income' : 'expense', amount, category: 'debt', note: (kind === 'open' ? T('Долг: ', 'Qarz: ', 'Debt: ') : T('Возврат долга: ', 'Qarz qaytarildi: ', 'Debt repayment: ')) + person, occurred_on: date, source: 'app' });
}
function debtAddSheet(dir = 'owed') {
  let d = dir;
  sheet(`<h3>${T('Новый долг', 'Yangi qarz', 'New debt')}</h3>
  <div class="seg"><button data-dir="owed">${T('Мне должны', 'Menga qarz', 'Owed to me')}</button><button data-dir="owe">${T('Я должен', 'Qarzdorman', 'I owe')}</button></div>
  <div class="field"><label>${T('Кто', 'Kim', 'Who')}</label><input class="inp" id="pn" placeholder="${T('Имя', 'Ism', 'Name')}"></div>
  <div class="field"><label>${t('amount')} (${esc(cur())})</label><input class="inp" id="am" inputmode="numeric"></div>
  <div class="field"><label>${T('Срок возврата', 'Qaytarish muddati', 'Due date')}</label><input class="inp" id="dd" type="date"></div>
  <div class="field"><input class="inp" id="nt" placeholder="${t('note')}"></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Учесть в балансе', "Balansga qo'shish", 'Count in balance')}<div class="small muted" id="hint"></div></div><button class="switch on" id="af"></button></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Напомнить в срок', 'Muddatda eslatish', 'Remind on due date')}</div><button class="switch on" id="rm"></button></div>
  <button class="btn press" style="margin-top:14px" id="sv">${t('save')}</button>`, (sh, close) => {
    const draw = () => { $$('.seg button', sh).forEach(b => b.classList.toggle('on', b.dataset.dir === d)); $('#hint', sh).textContent = d === 'owe' ? T('Деньги, которые вы взяли, добавятся в доход', "Olingan pul daromadga qo'shiladi", 'Borrowed money is added as income') : T('Деньги, которые вы дали, спишутся как расход', 'Berilgan pul xarajat sifatida yoziladi', 'Lent money is deducted as an expense'); };
    $$('.seg button', sh).forEach(b => b.onclick = () => { d = b.dataset.dir; draw(); }); draw();
    const am = $('#am', sh); am.oninput = () => am.value = fmtInput(am.value);
    ['af', 'rm'].forEach(id => $('#' + id, sh).onclick = e => e.currentTarget.classList.toggle('on'));
    setTimeout(() => $('#pn', sh).focus(), 350);
    $('#sv', sh).onclick = async () => {
      const person = $('#pn', sh).value.trim(), amount = +am.value.replace(/\s/g, ''); if (!person) return $('#pn', sh).focus(); if (!(amount > 0)) return am.focus();
      const due = $('#dd', sh).value || null, today = todayIso();
      await API().insert('debts', { direction: d, person, amount, note: $('#nt', sh).value.trim() || null, created_on: today, due_date: due, status: 'open' });
      if ($('#af', sh).classList.contains('on')) await debtTx(d, 'open', person, amount, today);
      if (due && $('#rm', sh).classList.contains('on')) await API().insert('reminders', { text: (d === 'owe' ? T('Вернуть долг: ', 'Qarzni qaytarish: ', 'Repay: ') : T('Напомнить о долге: ', 'Qarzni eslatish: ', 'Collect from: ')) + person + ' — ' + num(amount), remind_at: new Date(due + 'T09:00:00').toISOString(), done: false, source: 'app' });
      close(); toast(T('Долг записан', 'Qarz yozildi', 'Debt saved')); await refresh(true);
    };
  });
}
function debtSheet(id) {
  const d = S.debts.find(x => x.id === id); if (!d) return; const pays = S.dpays.filter(p => p.debt_id === id).sort((a, b) => (b.paid_on + b.created_at).localeCompare(a.paid_on + a.created_at));
  const paid = debtPaid(d), left = debtLeft(d);
  sheet(`<div class="row" style="margin-bottom:12px"><div class="emo" style="background:${d.direction === 'owed' ? 'var(--acc-soft);color:var(--inc)' : 'rgba(220,38,38,.1);color:var(--exp)'}">${esc((d.person || '?')[0].toUpperCase())}</div><div class="grow"><div style="font-size:20px;font-weight:800">${esc(d.person)}</div><div class="small muted">${d.direction === 'owed' ? T('должен(на) мне', 'menga qarz', 'owes me') : T('я должен', 'men qarzdorman', 'I owe')} · ${fmtDate(d.created_on)}</div></div>${dueBadge(d)}</div>
  <div class="glass card" style="margin-bottom:12px"><div class="row small" style="padding:3px 0"><span class="grow muted">${T('Сумма', 'Summa', 'Amount')}</span><b>${num(d.amount)} ${esc(cur())}</b></div><div class="row small" style="padding:3px 0"><span class="grow muted">${T('Выплачено', "To'langan", 'Paid')}</span><b>${num(paid)}</b></div><div class="row" style="padding:3px 0"><span class="grow muted">${T('Осталось', 'Qoldi', 'Left')}</span><b style="font-size:20px" class="${d.direction === 'owed' ? 'inc' : 'exp'}">${num(left)}</b></div><div class="bar"><i style="width:${Math.min(100, paid / d.amount * 100)}%"></i></div>${d.due_date ? `<div class="small muted" style="margin-top:8px">${T('Срок', 'Muddat', 'Due')}: ${fmtDate(d.due_date, false)}</div>` : ''}${d.note ? `<div class="small" style="margin-top:6px"><b>${T('За что', 'Nima uchun', 'For')}:</b> ${esc(d.note)}</div>` : ''}${d.contact ? `<div class="small muted" style="margin-top:4px">${esc(d.contact)}</div>` : ''}</div>
  ${pays.length ? `<div class="small muted" style="margin:0 6px 6px;font-weight:700;text-transform:uppercase;letter-spacing:.5px">${T('Платежи', "To'lovlar", 'Payments')}</div><div class="glass list" style="margin-bottom:12px">${pays.map(p => `<div class="item"><div class="grow"><div style="font-weight:600">${num(p.amount)} ${esc(cur())}</div><div class="small muted">${fmtDate(p.paid_on)}</div></div><button class="chip press" data-rp="${p.id}">${T('Отменить', 'Bekor', 'Undo')}</button></div>`).join('')}</div>` : ''}
  ${d.status === 'open' ? `<div class="row"><button class="btn sec press" id="pp">${T('Внести часть', "Qisman to'lash", 'Partial payment')}</button><button class="btn green press" id="pf">${T('Закрыть полностью', 'To‘liq yopish', 'Close in full')}</button></div>` : `<button class="btn sec press" id="ro">${T('Открыть снова', 'Qayta ochish', 'Reopen')}</button>`}
  ${d.shared_id && d.confirm === 'confirmed' ? '' : `<button class="btn sec press" style="margin-top:10px;color:var(--exp)" id="dl">${t('delete')}</button>`}`, (sh, close) => {
    $$('[data-rp]', sh).forEach(b => b.onclick = async () => { close(); await API().remove('debt_payments', b.dataset.rp); if (d.status === 'closed') await API().update('debts', id, { status: 'open' }); toast(T('Платёж отменён', "To'lov bekor qilindi", 'Payment undone')); await refresh(true); });
    const pay = async (amount, affect) => { if (d.shared_id && d.confirm === 'confirmed') { const rr = await API().rpc('debt_share_pay', { p_debt: id, p_amount: amount, p_date: todayIso() }); if (rr && rr.error) throw new Error(rr.error); } else await API().insert('debt_payments', { debt_id: id, amount, paid_on: todayIso() }); if (affect) await debtTx(d.direction, 'pay', d.person, amount, todayIso()); if (amount >= left - 0.001) await API().update('debts', id, { status: 'closed' }); toast(T('Платёж записан', "To'lov yozildi", 'Payment saved')); await refresh(true); };
    const pp = $('#pp', sh); if (pp) pp.onclick = () => { close(); setTimeout(() => paySheet(d, left, pay), 300); };
    const pf = $('#pf', sh); if (pf) pf.onclick = () => { close(); setTimeout(() => confirmSheet(T('Закрыть долг на ', 'Qarzni yopish: ', 'Close debt for ') + num(left) + ' ' + cur() + '?', T('Закрыть', 'Yopish', 'Close'), () => pay(left, true), false), 300); };
    const ro = $('#ro', sh); if (ro) ro.onclick = async () => { close(); await API().update('debts', id, { status: 'open' }); await refresh(true); };
    if ($('#dl', sh)) $('#dl', sh).onclick = () => { close(); setTimeout(() => confirmSheet(T('Удалить запись о долге? Операции в истории останутся.', "Qarz yozuvi o'chirilsinmi? Amallar tarixda qoladi.", 'Delete this debt? Transactions stay in history.'), t('delete'), async () => { try { await deleteDebtFully(d); toast(t('deleted')); } catch (e) { toast(String(e.message || e)); } await refresh(true); }), 300); };
  });
}
async function deleteDebtFully(d) {
  if (d.shared_id) { const r = await API().rpc('debt_share_delete', { p_debt: d.id }); if (r && r.error) throw new Error(r.error === 'confirmed' ? T('Подтверждённый долг нельзя удалить — закройте его платежами', 'Tasdiqlangan qarzni o‘chirib bo‘lmaydi', 'A confirmed debt cannot be deleted — close it with payments') : r.error); return; }
  await API().delWhere('debt_payments', { debt_id: d.id }); await API().remove('debts', d.id);
}
function paySheet(d, left, pay) {
  sheet(`<h3>${T('Платёж', "To'lov", 'Payment')}: ${esc(d.person)}</h3><div class="small muted" style="text-align:center">${T('Осталось', 'Qoldi', 'Left')}: ${num(left)} ${esc(cur())}</div><input class="amount" id="am" inputmode="numeric" placeholder="0">
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Учесть в балансе', "Balansga qo'shish", 'Count in balance')}</div><button class="switch on" id="af"></button></div><button class="btn press" style="margin-top:14px" id="sv">${t('save')}</button>`, (sh, close) => {
    const am = $('#am', sh); am.oninput = () => am.value = fmtInput(am.value); setTimeout(() => am.focus(), 350);
    $('#af', sh).onclick = e => e.currentTarget.classList.toggle('on');
    $('#sv', sh).onclick = async () => { const a = Math.min(left, +am.value.replace(/\s/g, '')); if (!(a > 0)) return am.focus(); close(); await pay(a, $('#af', sh).classList.contains('on')); };
  });
}

/* ===== SETTINGS ===== */
const SP = { el: null, stack: [], rows: [] };
function settingsSheet() { SP.stack = ['main']; if (!SP.el) { SP.el = el('div', 'spage'); document.body.append(SP.el); requestAnimationFrame(() => requestAnimationFrame(() => SP.el && SP.el.classList.add('show'))); } drawSP(); }
function closeSP() { const e = SP.el; if (!e) return; SP.el = null; SP.stack = []; e.classList.remove('show'); setTimeout(() => e.remove(), 400); }
function backSP() { SP.stack.pop(); SP.stack.length ? drawSP() : closeSP(); }
const nav_ = (to, ic, c, label, val) => ({ t: 'nav', to, ic, c, label, val });
const tog_ = (label, sub, get, set, ic, c) => ({ t: 'toggle', label, sub, get, set, ic, c });
const sel_ = (label, opts, get, set, ic, c) => ({ t: 'select', label, opts, get, set, ic, c });
const inp_ = (label, get, set, mode, ic, c, ph) => ({ t: 'input', label, get, set, mode, ic, c, ph });
const btn_ = (label, action, red, ic, c, sub) => ({ t: 'btn', label, action, red, ic, c, sub });
const TZS = ['Asia/Tashkent', 'Asia/Almaty', 'Asia/Bishkek', 'Asia/Dushanbe', 'Europe/Moscow', 'Europe/Istanbul', 'Asia/Dubai', 'Europe/Kyiv', 'Europe/London', 'UTC'];
const ACCENTS = [['#16a34a', null], ['#2563eb', '#2563eb'], ['#0d9488', '#0d9488'], ['#dc2626', '#dc2626'], ['#d97706', '#d97706']];
const hours = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, String(a + i).padStart(2, '0') + ':00']);
const PAGES = {
  main: () => ({ title: T('Настройки', 'Sozlamalar', 'Settings'), groups: [
    { rows: [{ t: 'profile' }] },
    { rows: [nav_('voice', 'mic', '#2563eb', T('Голос и помощник', 'Ovoz va yordamchi', 'Voice & assistant')), nav_('notif', 'bell', '#dc2626', T('Уведомления', 'Bildirishnomalar', 'Notifications')), nav_('fin', 'wallet', '#16a34a', T('Финансы', 'Moliya', 'Finance')), nav_('look', 'appear', '#0d9488', T('Внешний вид', "Ko'rinish", 'Appearance')), nav_('sec', 'lock', '#475569', T('Безопасность', 'Xavfsizlik', 'Security')), nav_('data', 'download', '#d97706', T('Данные', "Ma'lumotlar", 'Data'))] },
    { rows: [nav_('about', 'info', '#64748b', T('О приложении', 'Ilova haqida', 'About'))] },
  ] }),
  voice: () => {
    const A = !!(window.Android && Android.setWake);
    return { title: T('Голос и помощник', 'Ovoz va yordamchi', 'Voice & assistant'), groups: [
      { cap: T('Ответы', 'Javoblar', 'Replies'), rows: [
        tog_(T('Озвучивать ответы', 'Javoblarni ovozlash', 'Speak replies'), T('После голосовой команды помощник отвечает вслух', 'Ovozli buyruqdan keyin javob beradi', 'Answers aloud after a voice command'), () => pref('speak', true), v => setPref('speak', v)),
        sel_(T('Движок голоса', 'Ovoz dvigateli', 'Voice engine'), [['gemini', T('Живой голос (Gemini)', 'Jonli ovoz (Gemini)', 'Natural voice (Gemini)')], ['device', T('Голос телефона', 'Telefon ovozi', 'Phone voice')]], () => pref('ttsEngine', 'gemini'), v => setPref('ttsEngine', v)),
        sel_(T('Голос', 'Ovoz', 'Voice'), [['Sulafat', T('Тёплый женский', 'Iliq ayol', 'Warm female')], ['Aoede', T('Лёгкий женский', 'Yengil ayol', 'Breezy female')], ['Kore', T('Спокойный женский', 'Sokin ayol', 'Calm female')], ['Zephyr', T('Яркий женский', 'Yorqin ayol', 'Bright female')], ['Achird', T('Дружелюбный мужской', 'Do‘stona erkak', 'Friendly male')], ['Puck', T('Бодрый мужской', 'Tetik erkak', 'Upbeat male')], ['Charon', T('Спокойный мужской', 'Sokin erkak', 'Calm male')], ['Orus', T('Уверенный мужской', 'Ishonchli erkak', 'Confident male')]], () => pref('voiceName', 'Sulafat'), v => { setPref('voiceName', v); previewVoice(); }),
        tog_(T('Озвучивать и текстовый чат', 'Matnli chatni ham ovozlash', 'Also speak typed chat'), '', () => pref('speakTyped', false), v => setPref('speakTyped', v)),
      ] },
      { cap: T('Распознавание', 'Aniqlash', 'Recognition'), rows: [
        sel_(T('Язык речи', 'Nutq tili', 'Speech language'), [['auto', T('Как в приложении', 'Ilova tili', 'Same as app')], ['ru-RU', 'Русский'], ['uz-UZ', "O'zbekcha"], ['en-US', 'English']], () => pref('sr', 'auto'), v => { setPref('sr', v); wakeSync(); }),
        inp_(T('Слово активации', 'Faollashtirish so‘zi', 'Wake word'), () => pref('wake', 'Финик'), v => { setPref('wake', (v || 'Финик').trim()); wakeSync(); }, 'text', null, null, 'Финик'),
        tog_(T('Слушать «Финик» в приложении', 'Ilovada «Finik»ni tinglash', 'Listen for the wake word in app'), T('Пока приложение открыто, достаточно сказать слово и команду', 'Ilova ochiq paytda', 'While the app is open, say the word and a command'), () => pref('listen', false), v => { setPref('listen', v); Listen.sync(); }),
        tog_(T('Сразу слушать после слова', "So'zdan keyin darhol tinglash", 'Listen right after the wake word'), T('Если сказали только «Финик» — помощник ждёт команду', '', 'If you only say the word, the assistant waits for a command'), () => pref('wakeOpen', true), v => setPref('wakeOpen', v)),
      ] },
      { cap: T('Быстрый вызов', 'Tez chaqirish', 'Quick launch'), note: A ? T('Плитка «Финик» — в шторке уведомлений (карандаш → Финик). Ярлык «Слушать» — долгое нажатие на значок приложения. Если сделать Финика помощником по умолчанию, долгое нажатие кнопки питания (или жест из угла) откроет его и сразу начнёт слушать; Google Assistant можно вернуть в тех же настройках.', 'Tezkor plitka — bildirishnoma pardasida. «Tinglash» yorlig‘i — ilova belgisini bosib turing. Standart yordamchi qilsangiz, quvvat tugmasini bosib turish ochadi.', 'The “Finik” tile is in the notification shade (pencil → Finik). The “Listen” shortcut is a long-press on the app icon. As the default assistant, a long-press on the power button (or a corner swipe) opens it and starts listening; you can switch Google Assistant back in the same screen.') : '', rows: [
        tog_(T('Слушать сразу при открытии', 'Ochilganda darhol tinglash', 'Listen as soon as the app opens'), T('Открыли приложение — можно сразу говорить', 'Ilovani ochdingiz — gapiring', 'Open the app and just talk'), () => pref('autoListen', false), v => setPref('autoListen', v)),
        ...(A ? [btn_(T('Сделать Финика помощником по умолчанию', 'Finikni standart yordamchi qilish', 'Make Finik the default assistant'), () => Android.openAssistSettings(), false, 'mic', '#16a34a')] : []),
      ] },
      ...(A ? [{ cap: T('Вызов из любого экрана', 'Istalgan ekrandan chaqirish', 'Call from any screen'), note: T('Работает фоновая служба с уведомлением «слушает». Она ждёт слово активации, и приложение откроется поверх других окон. Нужны разрешение «Поверх других окон» и отключённая экономия батареи; заряд расходуется быстрее.', 'Fon xizmati faollashtirish so‘zini kutadi va ilovani ochadi. «Boshqa oynalar ustida» ruxsati va batareya tejash o‘chirilishi kerak.', 'A background service waits for the wake word and opens the app over other windows. Needs the “Display over other apps” permission and no battery restriction; uses more battery.'), rows: [
        tog_(T('Вызывать голосом из любого места', "Istalgan joydan ovoz bilan chaqirish", 'Wake by voice from anywhere'), '', () => pref('bgwake', false), v => { setPref('bgwake', v); const r = wakeSync(); if (v && r === 'need_overlay') { setPref('bgwake', false); toast(T('Разрешите «Поверх других окон» и включите снова', 'Ruxsat bering va qayta yoqing', 'Allow “Display over other apps”, then turn on again')); } drawSP(); }, 'mic', '#2563eb'),
        btn_(T('Разрешение «Поверх других окон»', '«Boshqa oynalar ustida» ruxsati', '“Display over other apps” permission'), () => Android.openOverlaySettings()),
        btn_(T('Не ограничивать батарею', 'Batareya cheklovisiz', 'Remove battery restriction'), () => Android.openBatterySettings()),
      ] }] : []),
    ] };
  },
  notif: () => ({ title: T('Уведомления', 'Bildirishnomalar', 'Notifications'), groups: [
    { cap: T('Куда присылать', 'Qayerga', 'Where'), rows: [
      tog_(T('На телефоне', 'Telefonda', 'On this phone'), T('Напоминания приходят даже при закрытом приложении', 'Ilova yopiq bo‘lsa ham', 'Reminders arrive even when the app is closed'), () => pref('localNotif', true), async v => { setPref('localNotif', v); if (v) await requestLocalNotif(); }),
      ...(S.demo ? [] : [tog_('Telegram', T('Бот пишет вам напоминания с кнопкой «Готово»', 'Bot eslatmalarni yuboradi', 'The bot sends reminders with a Done button'), () => srv('notifications', true) !== false, v => setSrv('notifications', v))]),
    ] },
    ...(S.demo ? [] : [{ cap: T('Подсказки бота', 'Bot maslahatlari', 'Bot nudges'), rows: [
      tog_(T('Утром: ожидается доход', 'Ertalab: kutilayotgan daromad', 'Morning: income expected today'), '', () => srv('morning', true) !== false, v => setSrv('morning', v)),
      sel_(T('Время утром', 'Ertalabki vaqt', 'Morning time'), hours(6, 12), () => srv('morning_hour', 9), v => setSrv('morning_hour', +v)),
      tog_(T('Вечером: записать расходы', 'Kechqurun: xarajatlarni yozish', 'Evening: log your spending'), T('Только если за день нет ни одной записи', 'Faqat bugun yozuv bo‘lmasa', 'Only if nothing was logged today'), () => srv('evening', true) !== false, v => setSrv('evening', v)),
      sel_(T('Время вечером', 'Kechki vaqt', 'Evening time'), hours(17, 23), () => srv('evening_hour', 21), v => setSrv('evening_hour', +v)),
    ] }]),
    { cap: T('Лимиты', 'Limitlar', 'Budgets'), rows: [tog_(T('Предупреждать о лимите', 'Limit haqida ogohlantirish', 'Warn near a limit'), T('Сообщение, когда категория выбрана на 90%', 'Kategoriya 90% ga yetganda', 'When a category reaches 90%'), () => pref('budgetWarn', true), v => setPref('budgetWarn', v))] },
  ] }),
  fin: () => ({ title: T('Финансы', 'Moliya', 'Finance'), groups: [
    { rows: [
      sel_(T('Валюта', 'Valyuta', 'Currency'), ['UZS', 'USD', 'EUR', 'RUB', 'KZT'].map(c => [c, c]), () => S.profile.currency, async v => { S.profile.currency = v; await API().saveProfile({ currency: v }); }),
      inp_(T('Стартовый баланс', 'Boshlang‘ich balans', 'Starting balance'), () => fmtInput(Math.round(S.profile.start_balance || 0)), async v => { const n = +String(v).replace(/\s/g, '') || 0; S.profile.start_balance = n; await API().saveProfile({ start_balance: n }); }, 'numeric'),
      sel_(T('Часовой пояс', 'Vaqt zonasi', 'Time zone'), TZS.map(z => [z, z]), () => S.profile.tz, async v => { S.profile.tz = v; await API().saveProfile({ tz: v }); }),
    ] },
    { cap: T('Прогноз', 'Prognoz', 'Forecast'), note: T('Показывает, сколько можно тратить в день до ближайшего дохода.', 'Eng yaqin daromadgacha kuniga qancha sarflash mumkinligini ko‘rsatadi.', 'Shows how much you can spend per day until the next income.'), rows: [tog_(T('Вычитать обязательные платежи', 'Majburiy to‘lovlarni ayirish', 'Subtract recurring payments'), '', () => srv('useRecurring', true) !== false, v => { setSrv('useRecurring', v); })] },
    { cap: T('Управление', 'Boshqaruv', 'Manage'), rows: [btn_(T('Источники дохода, платежи, лимиты', 'Daromad manbalari, to‘lovlar, limitlar', 'Income sources, payments, limits'), () => { closeSP(); go('income'); }, false, 'salary', '#16a34a'), btn_(T('Долги', 'Qarzlar', 'Debts'), () => { closeSP(); openDebts(); }, false, 'swap', '#a16207')] },
  ] }),
  look: () => ({ title: T('Внешний вид', "Ko'rinish", 'Appearance'), groups: [
    { rows: [
      sel_(T('Тема', 'Mavzu', 'Theme'), [['auto', t('themeAuto')], ['light', t('themeLight')], ['dark', t('themeDark')]], () => pref('theme', 'auto'), v => { store.set('theme', v); applyTheme(); }),
      { t: 'swatches', label: T('Цвет акцента', 'Urg‘u rangi', 'Accent color') },
      sel_(T('Размер текста', 'Matn o‘lchami', 'Text size'), [['s', T('Мелкий', 'Kichik', 'Small')], ['m', T('Обычный', 'Oddiy', 'Normal')], ['l', T('Крупный', 'Katta', 'Large')]], () => pref('fs', 'm'), v => setPref('fs', v)),
      sel_(T('Главный экран при запуске', 'Ishga tushganda ekran', 'Start screen'), [['home', t('home')], ['ops', t('ops')], ['ai', t('ai')], ['income', t('income')]], () => pref('startTab', 'home'), v => setPref('startTab', v)),
      sel_(t('language'), Object.keys(window.I18N).map(k => [k, window.I18N[k]._name]), () => S.profile.lang, async v => { S.profile.lang = v; store.set('lang', v); await API().saveProfile({ lang: v }); buildShell(); renderView(true); }),
    ] },
    { rows: [
      tog_(T('Подписи на нижней панели', 'Pastki panelda yozuvlar', 'Tab bar labels'), '', () => pref('labels', true), v => setPref('labels', v)),
      tog_(T('Анимации', 'Animatsiyalar', 'Animations'), '', () => pref('anim', true), v => setPref('anim', v)),
      tog_(T('Вибрация', 'Tebranish', 'Haptics'), '', () => pref('haptics', true), v => setPref('haptics', v)),
    ] },
  ] }),
  sec: () => ({ title: T('Безопасность', 'Xavfsizlik', 'Security'), groups: [
    { rows: [
      btn_(pinHash() ? T('Изменить код-пароль', 'Kodni o‘zgartirish', 'Change passcode') : T('Включить код-пароль', 'Kodni yoqish', 'Turn on passcode'), () => pinSetup(), false, 'lock', '#475569', pinHash() ? T('Включён', 'Yoqilgan', 'On') : T('Выключен', "O'chiq", 'Off')),
      ...(pinHash() ? [sel_(T('Блокировать через', 'Bloklash', 'Lock after'), [[0, T('Сразу', 'Darhol', 'Immediately')], [30, '30 ' + T('сек', 'soniya', 'sec')], [60, '1 ' + T('мин', 'daqiqa', 'min')], [300, '5 ' + T('мин', 'daqiqa', 'min')]], () => pref('lockAfter', 30), v => setPref('lockAfter', +v)), btn_(T('Отключить код-пароль', 'Kodni o‘chirish', 'Turn off passcode'), () => pinRemove(), true)] : []),
    ] },
    { rows: [tog_(T('Скрывать суммы', 'Summalarni yashirish', 'Hide amounts'), T('Суммы размыты, нажмите на карточку баланса, чтобы показать', 'Summalar xiralashgan, ko‘rsatish uchun balans kartasini bosing', 'Amounts are blurred; tap the balance card to reveal'), () => pref('privacy', false), v => setPref('privacy', v))] },
  ] }),
  data: () => ({ title: T('Данные', "Ma'lumotlar", 'Data'), groups: [
    { rows: [btn_(t('export'), exportCSV, false, 'download', '#d97706'), btn_(T('Скопировать резервную копию', 'Zaxira nusxasini nusxalash', 'Copy a backup'), () => copyText(JSON.stringify({ transactions: S.tx, income_sources: S.sources, recurring: S.recurring, budgets: S.budgets, debts: S.debts, debt_payments: S.dpays }, null, 1)), false, 'doc', '#64748b')] },
    { rows: [btn_(t('logout'), async () => { closeSP(); await API().logout(); S.mode = 'auth'; S.demo = false; Listen.stop(); renderAuth(); }, true), btn_(t('wipe'), () => { confirmSheet(t('wipeConfirm'), t('wipe'), async () => { await API().wipe(); toast(t('deleted')); await refresh(true); }); }, true)] },
  ] }),
  about: () => ({ title: T('О приложении', 'Ilova haqida', 'About'), groups: [
    { note: T('Виджет баланса: долгое нажатие на рабочем столе → Виджеты → Finik. Круглая кнопка на нём открывает помощника. Цифры обновляются, когда вы открываете приложение.', 'Balans vidjeti: ish stolida bosib turing → Vidjetlar → Finik. Raqamlar ilovani ochganingizda yangilanadi.', 'Balance widget: long-press the home screen → Widgets → Finik. The round button opens the assistant. Numbers refresh whenever you open the app.'), rows: [] },
    { rows: [{ t: 'info', label: T('Версия', 'Versiya', 'Version'), val: (() => { try { return JSON.parse(Android.appVersion()).name; } catch { return 'web'; } })() }, { t: 'info', label: T('Режим', 'Rejim', 'Mode'), val: S.demo ? 'Demo' : 'Cloud' }, btn_(T('Проверить обновления', 'Yangilanishni tekshirish', 'Check for updates'), () => checkUpdate(true), false, 'download', '#16a34a'), btn_(T('Открыть Telegram-бота', 'Telegram botni ochish', 'Open Telegram bot'), () => { const u = 'https://t.me/Finikuz_bot'; window.Android?.openUrl ? Android.openUrl('tg://resolve?domain=Finikuz_bot', u) : window.open(u, '_blank'); })] },
  ] }),
};
async function previewVoice() { if (S.demo) return; const r = await API().ai({ tts_only: true, text: T('Привет! Я Финик, ваш помощник.', 'Salom! Men Finikman.', 'Hi! I am Finik, your assistant.'), voice_name: pref('voiceName', 'Sulafat') }); if (r.audio?.pcm_b64) playPcm(r.audio.pcm_b64, r.audio.rate || 24000, r.audio.mime || ''); }
function drawSP() {
  if (!SP.el) return; const page = PAGES[SP.stack[SP.stack.length - 1]](); const st = SP.el.scrollTop; SP.rows = [];
  const rowHtml = r => {
    const i = SP.rows.push(r) - 1; const icon = r.ic ? `<span class="sic" style="background:${r.c || '#64748b'}">${ico(r.ic)}</span>` : ''; const hasic = r.ic ? ' hasic' : '';
    const lb = `<div class="grow"><div class="lb">${esc(r.label || '')}</div>${r.sub ? `<div class="sb">${esc(r.sub)}</div>` : ''}</div>`;
    switch (r.t) {
      case 'profile': return `<div class="prof"><div class="avatar" style="width:56px;height:56px;font-size:22px">${esc((S.profile.name || 'F')[0].toUpperCase())}</div><div class="grow"><div style="font-size:19px;font-weight:700">${esc(S.profile.name || 'Finik')}</div><div class="small muted">${S.profile.tg_username ? '@' + esc(S.profile.tg_username) : S.demo ? t('demoMode') : 'Telegram'}</div></div></div>`;
      case 'nav': return `<button class="srow${hasic} press" data-r="${i}">${icon}<div class="grow"><div class="lb">${esc(r.label)}</div></div>${r.val ? `<span class="val">${esc(r.val)}</span>` : ''}<span class="ch">${IC.chev}</span></button>`;
      case 'toggle': return `<div class="srow${hasic}" data-r="${i}">${icon}${lb}<span class="switch ${r.get() ? 'on' : ''}"></span></div>`;
      case 'select': return `<label class="srow${hasic}" data-r="${i}">${icon}${lb}<select>${r.opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(r.get()) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select><span class="ch">${IC.chev}</span></label>`;
      case 'input': return `<label class="srow${hasic}" data-r="${i}">${icon}${lb}<input class="si" inputmode="${r.mode === 'numeric' ? 'numeric' : 'text'}" placeholder="${esc(r.ph || '')}" value="${esc(r.get())}"></label>`;
      case 'btn': return `<button class="srow${hasic} press ${r.red ? 'red' : ''}" data-r="${i}">${icon}${lb}${r.sub ? `<span class="val">${esc(r.sub)}</span>` : ''}</button>`;
      case 'swatches': return `<div class="srow" data-r="${i}">${lb}<div class="swatches">${ACCENTS.map((a, k) => `<i data-k="${k}" class="${(pref('accent', null) || null) === a[1] ? 'on' : ''}" style="background:${a[0]}"></i>`).join('')}</div></div>`;
      case 'info': return `<div class="srow"><div class="grow lb">${esc(r.label)}</div><span class="val">${esc(r.val)}</span></div>`;
    }
    return '';
  };
  SP.el.innerHTML = `<div class="shead"><button data-back>${IC.back}${SP.stack.length > 1 ? T('Назад', 'Orqaga', 'Back') : T('Закрыть', 'Yopish', 'Close')}</button></div><h1 style="margin-top:0">${esc(page.title)}</h1>` +
    page.groups.map(g => `<div class="sgroup">${g.cap ? `<div class="cap">${esc(g.cap)}</div>` : ''}<div class="slist">${g.rows.map(rowHtml).join('')}</div>${g.note ? `<div class="note">${esc(g.note)}</div>` : ''}</div>`).join('');
  SP.el.scrollTop = st; $('[data-back]', SP.el).onclick = backSP;
  $$('[data-r]', SP.el).forEach(n => {
    const r = SP.rows[+n.dataset.r]; if (!r) return;
    if (r.t === 'nav') n.onclick = () => { SP.stack.push(r.to); drawSP(); SP.el.scrollTop = 0; };
    else if (r.t === 'toggle') n.onclick = async () => { haptic(8); await r.set(!r.get()); drawSP(); };
    else if (r.t === 'btn') n.onclick = () => r.action();
    else if (r.t === 'select') $('select', n).onchange = async e => { await r.set(e.target.value); drawSP(); };
    else if (r.t === 'input') $('input', n).onchange = async e => { if (r.mode === 'numeric') e.target.value = fmtInput(e.target.value); await r.set(e.target.value); };
    else if (r.t === 'swatches') $$('i', n).forEach(sw => sw.onclick = () => { setPref('accent', ACCENTS[+sw.dataset.k][1]); drawSP(); });
  });
  $$('input[inputmode=numeric]', SP.el).forEach(inp => inp.oninput = () => inp.value = fmtInput(inp.value));
}

/* ===== PIN lock ===== */
function cyrb(str) { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
const pinHash = () => store.get('pinh', null);
const pinOf = p => cyrb('finik:' + p);
function pinPrompt(title, cancellable, validate) {
  return new Promise(res => {
    const o = el('div', 'lock', `<h2>${esc(title)}</h2><div class="pdots"><i></i><i></i><i></i><i></i></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button class="x" data-k="${cancellable ? 'c' : ''}">${cancellable ? T('Отмена', 'Bekor', 'Cancel') : ''}</button><button data-k="0">0</button><button class="x" data-k="b">⌫</button></div>`);
    document.body.append(o); let v = ''; const dots = $$('.pdots i', o);
    const paint = () => dots.forEach((d, i) => d.classList.toggle('on', i < v.length));
    $$('[data-k]', o).forEach(b => b.onclick = () => {
      const k = b.dataset.k; haptic(6);
      if (k === 'c') { o.remove(); return res(null); } if (k === 'b') { v = v.slice(0, -1); return paint(); } if (!k) return;
      if (v.length < 4) v += k; paint();
      if (v.length === 4) { if (validate && !validate(v)) { const p = $('.pdots', o); p.classList.add('shake'); haptic(60); setTimeout(() => { p.classList.remove('shake'); v = ''; paint(); }, 400); return; } o.remove(); res(v); }
    });
  });
}
async function pinSetup() {
  const a = await pinPrompt(T('Придумайте код из 4 цифр', 'Kod o‘ylab toping (4 raqam)', 'Choose a 4-digit passcode'), true); if (!a) return;
  const b = await pinPrompt(T('Повторите код', 'Kodni takrorlang', 'Repeat the passcode'), true, v => v === a); if (!b) return;
  store.set('pinh', pinOf(a)); toast(T('Код-пароль включён', 'Kod yoqildi', 'Passcode on')); drawSP();
}
async function pinRemove() { const p = await pinPrompt(T('Введите текущий код', 'Joriy kodni kiriting', 'Enter current passcode'), true, v => pinOf(v) === pinHash()); if (p) { store.del('pinh'); toast(T('Код-пароль выключен', "Kod o'chirildi", 'Passcode off')); drawSP(); } }
let locking = false, hiddenAt = 0;
async function lockNow() { if (locking || !pinHash()) return; locking = true; await pinPrompt(T('Введите код', 'Kodni kiriting', 'Enter passcode'), false, v => pinOf(v) === pinHash()); locking = false; }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') hiddenAt = Date.now();
  else if (S.mode === 'app' && pinHash() && hiddenAt && Date.now() - hiddenAt > (pref('lockAfter', 30)) * 1000) lockNow();
});

/* ===== wake word (Android background service) ===== */
function wakeSync() { try { if (!window.Android?.setWake) return 'na'; return Android.setWake(!!pref('bgwake', false), JSON.stringify(wakeWords()), srLang()); } catch { return 'err'; } }
window.__wake = (cmd, force) => { if (S.mode !== 'app' || Voice.active) return; if (cmd && cmd.trim().length > 1) Voice.run(cmd.trim()); else if (force || pref('wakeOpen', true)) Voice.run(); };
function pollWake() { try { const w = window.Android?.pendingWake?.(); if (w) { const o = JSON.parse(w); window.__wake(o.cmd || '', !!o.force); } } catch {} }
window.addEventListener('focus', pollWake);

/* ===== income received ===== */
function gotThisMonth(src) {
  const ms = todayIso().slice(0, 8);
  return S.tx.some(x => x.type === 'income' && x.occurred_on.startsWith(ms) && (x.note || '').trim().toLowerCase() === String(src.name).trim().toLowerCase());
}
function receiveSheet(id) {
  const src = S.sources.find(x => x.id === id); if (!src) return;
  const low = (src.name || '').toLowerCase(); const cat = /аванс|avans|advance/.test(low) ? 'advance' : /зарплат|oylik|salary/.test(low) ? 'salary' : 'side';
  sheet(`<h3>${T('Пришёл доход', 'Daromad keldi', 'Income received')}</h3><div class="small muted" style="text-align:center">${esc(src.name)}</div>
  <input class="amount inc" id="am" inputmode="numeric" placeholder="0" value="${src.amount > 0 ? fmtInput(src.amount) : ''}"><div class="small muted" style="text-align:center;margin:-4px 0 12px">${esc(cur())} · ${T('впишите точную сумму, если она отличается', 'aniq summani kiriting', 'enter the exact amount if different')}</div>
  <div class="field"><input class="inp" id="dt" type="date" value="${todayIso()}"></div>
  <button class="btn green press" id="sv">${T('Добавить в баланс', "Balansga qo'shish", 'Add to balance')}</button>`, (sh, close) => {
    const am = $('#am', sh); am.oninput = () => am.value = fmtInput(am.value); setTimeout(() => { am.focus(); am.select(); }, 350);
    $('#sv', sh).onclick = async () => {
      const amount = +am.value.replace(/\s/g, ''); if (!(amount > 0)) { am.focus(); return; }
      await API().insert('transactions', { type: 'income', amount, category: cat, note: src.name, occurred_on: $('#dt', sh).value || todayIso(), source: 'app' });
      close(); haptic(18); toast(`+${num(amount)} · ${src.name}`); await refresh(true);
    };
  });
}

/* ===== budget warning, hooks ===== */
function budgetWarn(category) {
  if (!pref('budgetWarn', true)) return; const b = S.budgets.find(x => x.category === category); if (!b) return;
  const c = calc(), sp = c.byCat[category] || 0, p = sp / b.monthly_limit;
  if (p >= .9) toast(`${catName(category)}: ${Math.round(p * 100)}% ${T('лимита', 'limit', 'of limit')}`);
}
function pushWidget() {
  try {
    if (!window.Android?.setWidget) return; const c = calc(), f = c.forecast, hide = !!pref('privacy', false);
    Android.setWidget(hide ? '••••••' : money(c.balance), f ? T('В день', 'Kuniga', 'Per day') + ': ' + (hide ? '••••' : money(f.perDay)) : T('Откройте Finik', 'Finikni oching', 'Open Finik'), T('Баланс', 'Balans', 'Balance'));
  } catch {}
}
/* Android back button: close the top layer, else go Home; never exit (only the Home button leaves the app) */
window.__back = () => {
  if ($('.lock')) return;
  const vo = $('.vo [data-x]'); if (vo) { vo.click(); return; }
  if (S.sheetStack && S.sheetStack.length) { S.sheetStack[S.sheetStack.length - 1](); return; }
  if (SP.el) { backSP(); return; }
  if (DBP.el) { closeDebts(); return; }
  if (S.mode === 'app' && S.tab !== 'home') go('home');
};
const _refresh = refresh; refresh = async function (f) { const r = await _refresh(f); if (DBP.el) drawDebts(); pushWidget(); return r; };
const _bind = bindView; bindView = function () { _bind(); const v = $('#view'); $$('[data-debts]', v).forEach(b => b.onclick = () => openDebts()); $$('[data-recv]', v).forEach(b => b.onclick = ev => { ev.stopPropagation(); receiveSheet(b.dataset.recv); }); const h = $('.hero', v); if (h) h.onclick = () => document.body.classList.toggle('reveal'); };
const _enter = enterApp; enterApp = async function () { applyPrefs(); if (pinHash()) { hideSplash(); await lockNow(); } await _enter(); const st = pref('startTab', 'home'); if (st !== 'home') go(st); wakeSync(); pollWake(); if (/[?&]listen=1/.test(location.search) || pref('autoListen', false)) setTimeout(() => window.__wake('', true), 700); };
window.addEventListener('DOMContentLoaded', applyPrefs);
