'use strict';
/* ===== icons ===== */
const IC = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  ops: '<svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r=".6"/><circle cx="3.5" cy="12" r=".6"/><circle cx="3.5" cy="18" r=".6"/></svg>',
  ai: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  income: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/><path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3H18"/></svg>',
  profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  logo: '<svg viewBox="0 0 24 24"><path d="M4 18V9M10 18V5M16 18v-7M22 18H2"/></svg>',
};
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/* ===== toast / sheet ===== */
let toastT;
function toast(msg, icon = '') {
  let e = $('.toast'); if (!e) { e = el('div', 'toast'); document.body.append(e); }
  e.innerHTML = (icon ? `<span>${icon}</span>` : '') + `<span>${esc(msg)}</span>`;
  requestAnimationFrame(() => e.classList.add('show')); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2400);
}
function sheet(html, mount) {
  const back = el('div', 'back'), sh = el('div', 'sheet', '<div class="grab"></div>' + html);
  document.body.append(back, sh);
  requestAnimationFrame(() => requestAnimationFrame(() => { back.classList.add('show'); sh.classList.add('show'); }));
  S.sheets = (S.sheets || 0) + 1;
  let closed = false;
  const close = () => { if (closed) return; closed = true; S.sheets--; S.sheetStack = (S.sheetStack || []).filter(f => f !== close); back.classList.remove('show'); sh.classList.remove('show'); setTimeout(() => { back.remove(); sh.remove(); }, 450); };
  back.onclick = close; (S.sheetStack = S.sheetStack || []).push(close);
  let sy = 0; sh.addEventListener('touchstart', e => { sy = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener('touchend', e => { if (sh.scrollTop <= 0 && e.changedTouches[0].clientY - sy > 110) close(); }, { passive: true });
  if (mount) mount(sh, close);
  return close;
}
function confirmSheet(text, okLabel, onOk, red = true) {
  sheet(`<h3>${esc(text)}</h3><div class="row"><button class="btn sec press" data-x>${t('cancel')}</button><button class="btn ${red ? 'red' : ''} press" data-ok>${okLabel}</button></div>`, (sh, close) => {
    $('[data-x]', sh).onclick = close; $('[data-ok]', sh).onclick = async () => { close(); await onOk(); };
  });
}
function countUp(node, to, ms = 800) {
  const from = +node.dataset.v || 0; node.dataset.v = to; const t0 = performance.now();
  const step = n => { const k = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - k, 3); node.textContent = num(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ===== splash + instant start from cache ===== */
const splashT0 = performance.now();
function hideSplash() {
  const s = document.getElementById('splash'); if (!s || s.dataset.done) return; s.dataset.done = 1;
  setTimeout(() => { s.classList.add('out'); setTimeout(() => s.remove(), 500); }, Math.max(0, 1000 - (performance.now() - splashT0)));
}
setTimeout(hideSplash, 15000);
const CACHE_KEYS = ['tx', 'sources', 'recurring', 'budgets', 'vault', 'reminders', 'chat', 'debts', 'dpays', 'people', 'groups', 'gm', 'friends', 'savings', 'smoves'];
function saveCache() { try { const o = { uid: S.uid || null, profile: S.profile }; CACHE_KEYS.forEach(k => o[k] = S[k]); localStorage.setItem('fin_cache_v1', JSON.stringify(o)); } catch {} }
function loadCache(uid) {
  try { const o = JSON.parse(localStorage.getItem('fin_cache_v1') || 'null'); if (!o || !o.tx || (o.uid && uid && o.uid !== uid)) return false; CACHE_KEYS.forEach(k => { if (o[k]) S[k] = o[k]; }); if (o.profile) S.profile = { ...S.profile, ...o.profile }; return true; } catch { return false; }
}

/* ===== data refresh ===== */
let lastSig = '';
async function refresh(force = false) {
  try {
    const A = API();
    const [tx, src, rec, bud, vault, rem, chat, prof, debts, dpays, people, groups, gm, friends, savings, smoves] = await Promise.all([
      A.list('transactions', { order: [['occurred_on', false], ['created_at', false]], limit: 3000 }), A.list('income_sources', { order: [['created_at', true]] }),
      A.list('recurring_payments', { order: [['day_of_month', true]] }), A.list('budgets'), A.list('vault_items', { order: [['created_at', true]] }),
      A.list('reminders', { order: [['remind_at', true]], limit: 300 }), A.list('chat_messages', { order: [['created_at', false]], limit: 40 }), A.profile(), A.list('debts', { order: [['created_at', false]] }), A.list('debt_payments', { order: [['paid_on', false], ['created_at', false]] }), A.list('people', { order: [['name', true]] }), A.list('groups', { order: [['created_at', true]] }), A.list('group_members'), A.rpc('friends_list').catch(() => []), A.list('savings', { order: [['created_at', true]] }), A.list('savings_moves', { order: [['moved_on', false], ['created_at', false]] }),
    ]);
    const sig = JSON.stringify([tx.length, tx[0]?.id, src, rec, bud, vault, rem, chat.length, prof, debts, dpays, people, groups, gm, friends, savings, smoves]);
    const changed = sig !== lastSig; lastSig = sig;
    Object.assign(S, { tx, sources: src, recurring: rec, budgets: bud, vault, reminders: rem, chat: chat.reverse(), debts, dpays, people, groups, gm, friends: friends || [], savings, smoves });
    try { if (window.Android?.syncReminders) Android.syncReminders(JSON.stringify(rem.filter(r => !r.done).map(r => ({ id: r.id, text: r.text, at: Date.parse(r.remind_at) })))); } catch {}
    const lang = prof.lang || S.profile.lang; S.profile = { ...S.profile, ...prof, lang }; if (!S.demo) saveCache();
    if (changed || force) { if (!S.sheets && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) && S.mode === 'app') renderView(!force && false); }
    return changed;
  } catch (e) { console.error(e); if (/JWT|auth/i.test(String(e.message))) { toast('' + e.message); } return false; }
}

/* ===== shell ===== */
const TABS = ['home', 'ops', 'ai', 'income', 'profile'];
function applyTheme() {
  const pref = store.get('theme', 'auto'); const dark = pref === 'dark' || (pref === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#05060b' : '#eef1f8';
  try { window.Android?.setBars?.(dark); } catch {}
}
function buildShell() {
  $('#app').innerHTML = `<div id="view"></div><nav class="nav"><div class="ind"></div>${TABS.map(k => `<button data-t="${k}" class="${k === 'ai' ? 'ai' : ''}">${IC[k]}<span>${t(k)}</span></button>`).join('')}</nav>`;
  $$('.nav button').forEach(b => b.onclick = () => { haptic(8); go(b.dataset.t); });
  updateNav();
}
function updateNav() {
  const i = TABS.indexOf(S.tab); const ind = $('.nav .ind'); if (ind) ind.style.transform = `translateX(${i * 100}%)`;
  $$('.nav button').forEach(b => { b.classList.toggle('on', b.dataset.t === S.tab); $('span', b).textContent = t(b.dataset.t); });
}
function go(tab) { S.tab = tab; updateNav(); renderView(true); const v = $('#view'); if (v) v.scrollTop = 0; }
function renderView(anim = true) {
  const v = $('#view'); if (!v) return; const keep = v.scrollTop;
  const fn = { home: viewHome, ops: viewOps, ai: viewAI, income: viewIncome, profile: viewProfile }[S.tab];
  v.innerHTML = `<div class="page ${anim ? 'stagger' : ''}" ${anim ? '' : 'style="animation:none"'}>${fn()}</div>`;
  if (!anim) $$('.stagger>*', v).forEach(n => n.style.animation = 'none');
  bindView(); v.scrollTop = anim ? 0 : keep;
  if (S.tab === 'ai') { const m = $('.chat'); if (m) v.scrollTop = v.scrollHeight; }
}
const txRow = x => { const ci = catInfo(x.type, x.category); return `<button class="item press" data-tx="${x.id}" style="width:100%;text-align:left"><div class="emo" style="background:${ci[2]}1f;color:${ci[2]}">${ico(ci[1])}</div><div class="grow"><div class="ellip" style="font-weight:650">${esc(catName(x.category))}</div><div class="small muted ellip">${esc(x.note || '')}</div></div><div class="amt ${x.type === 'income' ? 'inc' : ''}">${x.type === 'income' ? '+' : '−'}${num(x.amount)}</div></button>`; };

/* ===== HOME ===== */
function viewHome() {
  const c = calc(), f = c.forecast; const nm = (S.profile.name || '').split(' ')[0];
  const pending = S.reminders.filter(r => !r.done).sort((a, b) => a.remind_at.localeCompare(b.remind_at)).slice(0, 5);
  const bud = S.budgets.map(b => { const sp = c.byCat[b.category] || 0, p = sp / b.monthly_limit; return `<div style="margin-bottom:12px"><div class="row small"><b class="grow">${esc(catName(b.category))}</b><span class="muted">${num(sp)} / ${num(b.monthly_limit)}</span></div><div class="bar ${p > 1 ? 'bad' : p > .8 ? 'warn' : ''}"><i data-w="${Math.min(100, p * 100)}"></i></div></div>`; }).join('');
  const cats = Object.entries(c.byCat).sort((a, b) => b[1] - a[1]); const tot = cats.reduce((s, x) => s + x[1], 0);
  return `
  <div class="top"><div><div class="hi">${t('hello')}${nm ? ',' : ''}</div><div class="nm">${esc(nm || 'Finik')}</div></div><button class="avatar press" data-go="profile">${esc((nm || 'F')[0].toUpperCase())}</button></div>
  <div class="glass hero card">
    <div class="lbl">${t('balance')}</div>
    <div class="big hide"><span data-count="${c.balance}">0</span><small>${esc(cur())}</small></div>
    ${f ? `<div class="pill">${t('perDay')}: <b>${money(f.perDay)}</b></div><div class="small" style="opacity:.8;margin-top:8px">${t('until')} ${fmtShort(f.next.date)} · ${t('daysN')(f.days)}${f.reserved ? ` · −${money(f.reserved)} ${t('recurring').toLowerCase()}` : ''}</div>` : `<div class="small" style="opacity:.85;margin-top:8px">${t('noIncomeSet')}</div>`}
    <div class="duo" data-sv style="margin-top:10px;cursor:pointer"><div><span class="small" style="opacity:.8">${T('Копилка', 'Jamg‘arma', 'Savings')}</span><b class="hide">${num(c.saved)}</b></div><div><span class="small" style="opacity:.8">${T('Всего', 'Jami', 'Total')}</span><b class="hide">${num(c.total)}</b></div></div>
    <div class="duo"><div><span class="small" style="opacity:.8">${t('monthIncome')}</span><b class="hide">+${num(c.mInc)}</b></div><div><span class="small" style="opacity:.8">${t('monthExpense')}</span><b class="hide">−${num(c.mExp)}</b></div></div>
  </div>
  <div class="actions">
    <button class="glass act e press" data-add="expense"><span class="ic">${IC.minus}</span>${t('expense')}</button>
    <button class="glass act i press" data-add="income"><span class="ic">${IC.plus}</span>${t('incomeW')}</button>
    <button class="glass act v press" data-voice><span class="ic">${IC.mic}</span>${t('voice')}</button>
    <button class="glass act r press" data-remind><span class="ic">${IC.bell}</span>${t('remind')}</button>
  </div>
  <div class="glass card row"><div class="emo" style="background:rgba(220,38,38,.1);color:var(--exp)">${IC.bills}</div><div class="grow"><div class="small muted">${t('spentToday')}</div><div style="font-size:20px;font-weight:800;letter-spacing:-.5px;white-space:nowrap" class="hide">${money(c.tExp)}</div></div>${f ? `<div style="text-align:right"><div class="small muted">${t('perDay')}</div><div class="${c.tExp > f.perDay && f.perDay > 0 ? 'exp' : 'inc'}" style="font-weight:700">${money(Math.max(0, f.perDay - c.tExp))}</div></div>` : ''}</div>
  ${debtCard()}
  <h2>${t('reminders')}<button data-remind>+</button></h2>
  <div class="glass list">${pending.length ? pending.map(r => { const late = new Date(r.remind_at) <= new Date(); return `<div class="item"><button class="check press" data-rem="${r.id}">${IC.check}</button><div class="grow"><div style="font-weight:600">${esc(r.text)}</div><div class="small ${late ? 'exp' : 'muted'}">${late ? '⏰ ' : ''}${fmtTime(r.remind_at)}</div></div></div>`; }).join('') : `<div class="empty">${t('empty')}</div>`}</div>
  <h2>${t('nextIncomes')}<button data-go="income">${t('income')} ›</button></h2>
  ${c.ups.length ? `<div class="chips">${c.ups.slice(0, 6).map(u => `<button class="glass inc-chip press" data-recv="${u.src.id}" style="text-align:left"><div class="d">${fmtDate(u.date)}</div><div class="n ellip">${esc(u.src.name)}</div><div class="inc" style="font-weight:800">${u.src.amount > 0 ? '≈ ' + num(u.src.amount) : '—'}</div>${u.src.certain ? `<span class="badge ok">${t('exact')}</span>` : `<span class="badge">≈ ±${u.src.fuzz_days || 0} ${t('days')}</span>`}<div class="small" style="margin-top:8px;font-weight:700;color:var(--acc)">${T('Пришло', 'Keldi', 'Received')} ›</div></button>`).join('')}</div>` : `<button class="glass card press" data-go="income" style="width:100%">+ ${t('addIncomeSrc')}</button>`}
  ${cats.length ? `<h2>${t('byCat')}</h2><div class="glass card donut">${donut(cats, tot)}<div class="legend">${cats.slice(0, 5).map(([k, v]) => `<div><i style="background:${catInfo('expense', k)[2]}"></i>${esc(catName(k))}<span>${Math.round(v / tot * 100)}%</span></div>`).join('')}</div></div>` : ''}
  ${bud ? `<h2>${t('budgets')}</h2><div class="glass card">${bud}</div>` : ''}
  <h2>${t('aiAnalysis')}</h2>
  <div class="glass card"><div id="insight" style="white-space:pre-wrap;line-height:1.45;margin-bottom:${S.insight ? 12 : 0}px">${esc(S.insight)}</div><button class="btn press" data-insight>${t('aiAnalysisBtn')}</button></div>`;
}
function donut(cats, tot) {
  let off = 0; const R = 44, C = 2 * Math.PI * R;
  const arcs = cats.map(([k, v]) => { const len = v / tot * C; const s = `<circle r="${R}" cx="56" cy="56" fill="none" stroke="${catInfo('expense', k)[2]}" stroke-width="14" stroke-dasharray="${Math.max(0, len - 2)} ${C}" stroke-dashoffset="${-off}" stroke-linecap="round"/>`; off += len; return s; }).join('');
  return `<svg viewBox="0 0 112 112"><circle r="${R}" cx="56" cy="56" fill="none" stroke="var(--line)" stroke-width="14"/>${arcs}</svg>`;
}

/* ===== OPS ===== */
function viewOps() {
  let list = S.tx.filter(x => (S.filter === 'all' || x.type === S.filter) && (!S.q || (x.note || '').toLowerCase().includes(S.q) || catName(x.category).toLowerCase().includes(S.q)));
  const groups = {}; for (const x of list) (groups[x.occurred_on] = groups[x.occurred_on] || []).push(x);
  const days = Object.keys(groups).sort().reverse().slice(0, 60);
  return `<h1>${t('ops')}</h1>
  <input class="inp" id="q" placeholder="${t('search')}" value="${esc(S.q)}" style="margin-bottom:10px">
  <div class="chips">${['all', 'expense', 'income'].map(f => `<button class="chip ${S.filter === f ? 'on' : ''}" data-f="${f}">${f === 'all' ? t('all') : f === 'expense' ? t('expense') : t('incomeW')}</button>`).join('')}</div>
  ${days.length ? days.map(d => { const sum = groups[d].reduce((s, x) => s + (x.type === 'income' ? +x.amount : -x.amount), 0); return `<div class="day"><span>${fmtDate(d)}</span><span>${money(sum, true)}</span></div><div class="glass list">${groups[d].map(txRow).join('')}</div>`; }).join('') : `<div class="empty">${t('noOps')}</div>`}`;
}

/* ===== AI ===== */
function viewAI() {
  const msgs = S.chat.length ? S.chat : [{ role: 'assistant', content: t('aiHello') }];
  return `<h1>${t('ai')} </h1><div class="chat">${msgs.map(m => `<div class="bub ${m.role === 'user' ? 'u' : 'a'}">${esc(m.content)}</div>`).join('')}<div id="typing"></div></div>
  ${S.chat.length ? '' : `<div class="chips" style="flex-wrap:wrap;overflow:visible;margin-top:8px">${['sug1', 'sug2', 'sug3', 'sug4'].map(k => `<button class="chip" data-sug="${t(k)}">${esc(t(k))}</button>`).join('')}</div>`}
  <div style="height:70px"></div>
  <div class="composer glass"><input id="msg" placeholder="${t('typeMsg')}" enterkeyhint="send"><button class="send press" id="send">${IC.send}</button><button class="mic press" data-voice>${IC.mic}</button></div>`;
}
async function sendAI(payload, opts = {}) {
  const typing = $('#typing');
  if (payload.text && S.tab === 'ai') { const c = $('.chat'); if (c) { c.insertBefore(el('div', 'bub u', esc(payload.text)), typing); } }
  if (typing) typing.innerHTML = '<div class="bub a"><span class="dots"><i></i><i></i><i></i></span></div>';
  let res;
  try { res = await API().ai({ ...payload, source: opts.source || 'app', voice: !!opts.voice, tts: false }); } catch (e) { res = { error: 'error', detail: String(e) }; }
  if (typing) typing.innerHTML = '';
  let reply = res.reply;
  if (res.error === 'no_stt') reply = t('noStt'); else if (res.error === 'no_llm') reply = t('noLlm'); else if (res.error && !reply) reply = t('aiErr') + (res.detail ? '\n' + String(res.detail).slice(0, 140) : '');
  const acts = (res.actions || []).filter(a => a.result?.ok).map(actLabel).filter(Boolean);
  if (S.demo) { await LOCAL.insert('chat_messages', { role: 'user', content: res.transcript || payload.text || '' }); await LOCAL.insert('chat_messages', { role: 'assistant', content: reply || '' }); }
  await refresh(true);
  if (S.tab === 'ai') { const v = $('#view'); v.scrollTop = v.scrollHeight; }
  return { ...res, reply, acts };
}

/* ===== INCOME ===== */
function viewIncome() {
  const td = parts(); const cm = S.calMonth || { y: td.y, m: td.m };
  const first = new Date(Date.UTC(cm.y, cm.m - 1, 1)).getUTCDay(); const lead = (first + 6) % 7; const n = dim(cm.y, cm.m);
  const ev = {}; const push = (d, k) => (ev[d] = ev[d] || []).push(k);
  for (const s of S.sources) { if (!s.active) continue; for (const d of srcDates(s, iso(cm.y, cm.m, 1), iso(cm.y, cm.m, n))) push(d, { c: s.certain ? 'var(--inc)' : 'var(--warn)', s }); }
  for (const r of S.recurring) if (r.active) push(iso(cm.y, cm.m, Math.min(r.day_of_month, n)), { c: 'var(--exp)', r });
  for (const x of S.tx) if (x.type === 'income' && x.occurred_on.startsWith(iso(cm.y, cm.m, 1).slice(0, 8))) push(x.occurred_on, { c: 'var(--acc)', x });
  const sel = S.calSel || todayIso(); const selEv = ev[sel] || [];
  const mname = new Intl.DateTimeFormat(L()._loc, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(cm.y, cm.m - 1, 1)));
  let grid = L().weekdays.map(w => `<div class="h">${w}</div>`).join('') + '<div></div>'.repeat(lead);
  for (let d = 1; d <= n; d++) { const ds = iso(cm.y, cm.m, d); grid += `<button class="d press ${ds === todayIso() ? 'today' : ''} ${ds === sel ? 'sel' : ''}" data-cal="${ds}">${d}${ev[ds] ? `<i>${[...new Set(ev[ds].map(e => e.c))].slice(0, 3).map(c => `<b style="background:${c}"></b>`).join('')}</i>` : ''}</button>`; }
  const sched = s => s.kind === 'once' ? fmtDate(s.once_date, false) : s.kind === 'weekly' ? `${t('everyWeek')}: ${(s.weekdays || []).map(w => L().weekdays[w - 1]).join(', ')}` : s.kind === 'interval' ? ((+s.every_n || 1) === 1 ? t('everyDay') : (+s.every_n === 2 ? t('everyOther') : `${t('everyN')} ${s.every_n} ${t('days')}`)) : `${(s.pay_days || []).join(' & ')} ${t('on')}`;
  return `<h1>${t('income')}</h1>
  <div class="glass card"><div class="row" style="margin-bottom:10px"><button class="chip press" data-cm="-1">‹</button><b class="grow" style="text-align:center;text-transform:capitalize">${mname}</b><button class="chip press" data-cm="1">›</button></div><div class="cal">${grid}</div>
    <div style="margin-top:12px">${selEv.length ? selEv.map(e => e.s ? `<div class="row small" style="padding:4px 0"><span style="color:${e.c}">●</span><b>${esc(e.s.name)}</b><span class="muted grow">${e.s.certain ? t('exact') : t('approx')}</span><b class="inc">${e.s.amount ? '≈ ' + num(e.s.amount) : ''}</b></div>` : e.r ? `<div class="row small" style="padding:4px 0"><span class="exp">●</span><b>${esc(e.r.name)}</b><span class="muted grow">${t('payment')}</span><b class="exp">−${num(e.r.amount)}</b></div>` : `<div class="row small" style="padding:4px 0"><span style="color:var(--acc)">●</span><b>${esc(catName(e.x.category))}</b><span class="muted grow">${t('received')}</span><b class="inc">+${num(e.x.amount)}</b></div>`).join('') : `<div class="small muted" style="text-align:center">${fmtDate(sel)} — ${t('empty')}</div>`}</div></div>
  <h2>${t('sources')}<button data-src="">+ ${t('add')}</button></h2>
  <div class="glass list">${S.sources.length ? S.sources.map(s => `<div class="item"><button class="row press grow" data-src="${s.id}" style="text-align:left;min-width:0"><div class="emo" style="background:var(--acc-soft);color:var(--inc)">${IC.salary}</div><div class="grow"><div style="font-weight:650">${esc(s.name)}${(s.kind === 'monthly' || s.kind === 'once') && gotThisMonth(s) ? ` <span class="badge ok">${T('получено', 'olindi', 'received')}</span>` : ''}</div><div class="small muted">${sched(s)} · ${s.certain ? t('exact') : `${t('approx')} ±${s.fuzz_days || 0} ${t('days')}`}</div></div><div class="amt inc">${s.amount > 0 ? '≈ ' + num(s.amount) : '—'}</div></button><button class="btn sm green press" data-recv="${s.id}">${T('Пришло', 'Keldi', 'Received')}</button></div>`).join('') : `<div class="empty">${t('noIncomeSet')}</div>`}</div>
  <h2>${t('recurring')}<button data-rec="">+ ${t('add')}</button></h2>
  <div class="glass list">${S.recurring.length ? S.recurring.map(r => `<button class="item press" data-rec="${r.id}" style="width:100%;text-align:left"><div class="emo" style="background:rgba(220,38,38,.1);color:var(--exp)">${IC.repeat}</div><div class="grow"><div style="font-weight:650">${esc(r.name)}</div><div class="small muted">${r.day_of_month} ${t('on')}</div></div><div class="amt exp">−${num(r.amount)}</div></button>`).join('') : `<div class="empty">${t('empty')}</div>`}</div>
  <h2>${t('limits')}<button data-bud>+ ${t('add')}</button></h2>
  <div class="glass list">${S.budgets.length ? S.budgets.map(b => `<button class="item press" data-bud="${b.id}" style="width:100%;text-align:left"><div class="emo" style="background:${catInfo('expense', b.category)[2]}1f;color:${catInfo('expense', b.category)[2]}">${ico(catInfo('expense', b.category)[1])}</div><div class="grow" style="font-weight:650">${esc(catName(b.category))}</div><div class="amt">${num(b.monthly_limit)}</div></button>`).join('') : `<div class="empty">${t('empty')}</div>`}</div>`;
}

/* ===== PROFILE ===== */
const vItem = v => `<div class="item"><button class="star ${v.starred ? 'on' : ''} press" data-star="${v.id}">${IC.star}</button><button class="grow press" data-vault="${v.id}" style="text-align:left"><div style="font-weight:650"><span class="ti">${v.kind === 'card' ? IC.card : IC.doc}</span>${esc(v.title)}</div><div class="small muted ellip">${esc((v.fields[0]?.v) || '')}</div></button>${v.fields[0] ? `<button class="chip press" data-copy="${esc(v.fields[0].v)}">${t('copy')}</button>` : ''}</div>`;
function viewProfile() {
  const p = S.profile; const fav = S.vault.filter(v => v.starred), docs = S.vault.filter(v => v.kind !== 'card'), cards = S.vault.filter(v => v.kind === 'card');
  return `<h1>${t('profile')}</h1>
  <div class="glass card row"><div class="avatar" style="width:60px;height:60px;font-size:24px">${esc((p.name || 'F')[0].toUpperCase())}</div><div class="grow"><div style="font-size:20px;font-weight:800">${esc(p.name || 'Finik')}</div><div class="small muted">${p.tg_username ? '@' + esc(p.tg_username) : S.demo ? t('demoMode') : 'Telegram'}</div></div><button class="chip press" data-settings><span class="ti" style="margin:0 6px 0 0">${IC.sliders}</span>${t('settings')}</button></div>
  ${savingsCard()}
  ${debtCard()}
  ${peopleCard()}
  <div class="small muted" style="margin:0 8px 6px">${t('vaultHint')}</div>
  ${fav.length ? `<h2>${t('favorites')}</h2><div class="glass list">${fav.map(vItem).join('')}</div>` : ''}
  <h2>${t('cards')}<button data-vnew="card">+ ${t('add')}</button></h2><div class="glass list">${cards.length ? cards.map(vItem).join('') : `<div class="empty">${t('empty')}</div>`}</div>
  <h2>${t('docs')}<button data-vnew="document">+ ${t('add')}</button></h2><div class="glass list">${docs.length ? docs.map(vItem).join('') : `<div class="empty">${t('empty')}</div>`}</div>
  <div class="small muted" style="margin:10px 8px">${t('vaultWarn')}</div>`;
}

/* ===== view bindings ===== */
function bindView() {
  const v = $('#view');
  $$('[data-count]', v).forEach(n => countUp(n, +n.dataset.count));
  requestAnimationFrame(() => $$('[data-w]', v).forEach(n => n.style.width = n.dataset.w + '%'));
  $$('[data-go]', v).forEach(b => b.onclick = () => go(b.dataset.go));
  $$('[data-add]', v).forEach(b => b.onclick = () => { haptic(); txSheet(b.dataset.add); });
  $$('[data-voice]', v).forEach(b => b.onclick = () => { haptic(); Voice.run(); });
  $$('[data-remind]', v).forEach(b => b.onclick = () => remindSheet());
  $$('[data-rem]', v).forEach(b => b.onclick = async () => { b.classList.add('on'); haptic(15); await sleep(350); await API().update('reminders', b.dataset.rem, { done: true, done_at: new Date().toISOString() }); await refresh(true); });
  $$('[data-tx]', v).forEach(b => b.onclick = () => txDetail(b.dataset.tx));
  $$('[data-f]', v).forEach(b => b.onclick = () => { S.filter = b.dataset.f; renderView(false); });
  const q = $('#q', v); if (q) q.oninput = () => { S.q = q.value.toLowerCase(); const pos = q.selectionStart; renderView(false); const nq = $('#q'); nq.focus(); nq.setSelectionRange(pos, pos); };
  const ib = $('[data-insight]', v); if (ib) ib.onclick = async () => { ib.disabled = true; ib.textContent = '… ' + t('aiThinking'); const r = await sendAI({ text: { ru: 'Проанализируй мои финансы: куда уходят деньги, где можно сэкономить, хватит ли до следующего дохода. Дай 3 конкретных совета. Ничего не записывай.', uz: 'Moliyamni tahlil qil: pul qayerga ketyapti, qayerda tejash mumkin, keyingi daromadgacha yetadimi. 3 ta aniq maslahat ber. Hech narsa yozma.', en: 'Analyze my finances: where money goes, where to save, will it last until next income. Give 3 concrete tips. Do not record anything.' }[S.profile.lang] }); S.insight = r.reply || ''; renderView(false); };
  const msg = $('#msg', v), send = $('#send', v);
  if (msg) { const go_ = async txt => { txt = txt.trim(); if (!txt) return; msg.value = ''; const r = await sendAI({ text: txt }); if (store.get('speakTyped', false)) playReply(r); await showActs(r.acts); }; msg.onkeydown = e => { if (e.key === 'Enter') go_(msg.value); }; send.onclick = () => go_(msg.value); $$('[data-sug]', v).forEach(b => b.onclick = () => go_(b.dataset.sug)); }
  $$('[data-cm]', v).forEach(b => b.onclick = () => { const p = parts(); const c = S.calMonth || { y: p.y, m: p.m }; let m = c.m + +b.dataset.cm, y = c.y; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } S.calMonth = { y, m }; renderView(false); });
  $$('[data-cal]', v).forEach(b => b.onclick = () => { S.calSel = b.dataset.cal; renderView(false); });
  $$('[data-src]', v).forEach(b => b.onclick = () => srcSheet(b.dataset.src));
  $$('[data-rec]', v).forEach(b => b.onclick = () => recSheet(b.dataset.rec));
  $$('[data-bud]', v).forEach(b => b.onclick = () => budSheet(b.dataset.bud));
  $$('[data-star]', v).forEach(b => b.onclick = async () => { const it = S.vault.find(x => x.id === b.dataset.star); await API().update('vault_items', it.id, { starred: !it.starred }); haptic(10); await refresh(true); });
  $$('[data-copy]', v).forEach(b => b.onclick = () => copyText(b.dataset.copy));
  $$('[data-vault]', v).forEach(b => b.onclick = () => vaultView(b.dataset.vault));
  $$('[data-vnew]', v).forEach(b => b.onclick = () => vaultEdit(null, b.dataset.vnew));
  $$('[data-settings]', v).forEach(b => b.onclick = settingsSheet);
}
async function showActs(acts) { if (acts && acts.length) toast(acts.join(' · '), ''); }
async function copyText(s) {
  try { if (window.Android?.copy) Android.copy(s); else await navigator.clipboard.writeText(s); }
  catch { const ta = el('textarea'); ta.value = s; document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); }
  haptic(12); toast(t('copied'), '');
}

/* ===== sheets: transactions ===== */
function fmtInput(v) { const d = String(v).replace(/\D/g, ''); return d.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
function txSheet(type = 'expense', ex = null) {
  let ty = ex ? ex.type : type, cat = ex ? ex.category : (type === 'income' ? 'salary' : 'food');
  sheet(`${ex ? `<h3>${T('Изменить операцию', 'Amalni tahrirlash', 'Edit transaction')}</h3>` : ''}<div class="seg"><button data-ty="expense">${t('expense')}</button><button data-ty="income">${t('incomeW')}</button></div>
    <input class="amount" id="am" inputmode="numeric" placeholder="0" autocomplete="off" value="${ex ? fmtInput(Math.round(ex.amount)) : ''}"><div class="small muted" style="text-align:center;margin:-4px 0 12px">${esc(cur())}</div>
    <div class="catgrid" id="cg"></div>
    <div class="field"><input class="inp" id="nt" placeholder="${t('note')}" value="${ex ? esc(ex.note || '') : ''}"></div>
    <div class="field"><input class="inp" id="dt" type="date" value="${ex ? ex.occurred_on : todayIso()}"></div>
    <button class="btn press" id="sv">${t('save')}</button>`, (sh, close) => {
    const draw = () => { $$('.seg button', sh).forEach(b => b.classList.toggle('on', b.dataset.ty === ty)); $('#cg', sh).innerHTML = window.CATS[ty].map(c => `<button class="cat press ${c[0] === cat ? 'on' : ''}" data-c="${c[0]}"><span style="background:${c[2]}1f;color:${c[2]}">${ico(c[1])}</span>${esc(catName(c[0]))}</button>`).join(''); $$('[data-c]', sh).forEach(b => b.onclick = () => { cat = b.dataset.c; haptic(6); draw(); }); const s = $('#sv', sh); s.className = 'btn press ' + (ty === 'income' ? 'green' : 'red'); };
    $$('.seg button', sh).forEach(b => b.onclick = () => { ty = b.dataset.ty; cat = ty === 'income' ? 'salary' : 'food'; draw(); });
    const am = $('#am', sh); am.oninput = () => { am.value = fmtInput(am.value); }; setTimeout(() => am.focus(), 350); draw();
    $('#sv', sh).onclick = async () => {
      const amount = +am.value.replace(/\s/g, ''); if (!(amount > 0)) { am.focus(); haptic(40); return; }
      const row = { type: ty, amount, category: cat, note: $('#nt', sh).value.trim() || null, occurred_on: $('#dt', sh).value || todayIso() };
      try { if (ex) await API().update('transactions', ex.id, row); else await API().insert('transactions', { ...row, source: 'app' }); } catch (e) { return toast(String(e.message || e)); }
      close(); toast(`${ty === 'income' ? '+' : '−'}${num(amount)} · ${catName(cat)}`, ''); haptic(18); await refresh(true); if (ty === 'expense') budgetWarn(cat);
    };
  });
}
function txDetail(id) {
  const x = S.tx.find(r => r.id === id); if (!x) return; const ci = catInfo(x.type, x.category);
  sheet(`<div style="text-align:center"><div class="emo" style="margin:0 auto 10px;width:64px;height:64px;background:${ci[2]}1f;color:${ci[2]}">${ico(ci[1])}</div><div style="font-size:34px;font-weight:800;letter-spacing:-1px" class="${x.type === 'income' ? 'inc' : 'exp'}">${x.type === 'income' ? '+' : '−'}${num(x.amount)} <small style="font-size:16px">${esc(cur())}</small></div><div style="font-weight:650;margin-top:4px">${esc(catName(x.category))}</div><div class="muted small">${fmtDate(x.occurred_on)}${x.source && x.source !== 'app' ? ' · ' + (x.source === 'telegram' ? 'Telegram' : 'voice') : ''}</div>${x.note ? `<div style="margin:12px 0">${esc(x.note)}</div>` : ''}</div><div class="row" style="margin-top:16px"><button class="btn sec press" id="ed">${t('edit')}</button><button class="btn red press" id="del">${t('delete')}</button></div>`, (sh, close) => {
    $('#ed', sh).onclick = () => { close(); setTimeout(() => txSheet(x.type, x), 300); };
    $('#del', sh).onclick = () => { close(); confirmSheet(t('confirmDel'), t('delete'), async () => { await API().remove('transactions', id); toast(t('deleted'), ''); await refresh(true); }); };
  });
}
function remindSheet() {
  const d = new Date(Date.now() + 3600e3); d.setMinutes(0, 0, 0); const loc = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  sheet(`<h3>${t('remind')}</h3><div class="field"><label>${t('remindText')}</label><input class="inp" id="rt"></div><div class="field"><label>${t('remindWhen')}</label><input class="inp" id="rw" type="datetime-local" value="${loc}"></div><button class="btn press" id="sv">${t('save')}</button>`, (sh, close) => {
    setTimeout(() => $('#rt', sh).focus(), 350);
    $('#sv', sh).onclick = async () => { const text = $('#rt', sh).value.trim(); if (!text) return; await API().insert('reminders', { text, remind_at: new Date($('#rw', sh).value).toISOString(), done: false, source: 'app' }); close(); toast(t('reminderSet'), ''); await requestLocalNotif(); await refresh(true); };
  });
}

/* ===== sheets: income / recurring / budgets ===== */
function srcSheet(id) {
  const s = S.sources.find(x => x.id === id) || { name: '', amount: '', kind: 'monthly', pay_days: [], weekdays: [], every_n: 1, start_date: todayIso(), certain: true, fuzz_days: 0, active: true, once_date: todayIso() };
  let kind = s.kind, certain = s.certain, fuzz = s.fuzz_days || 0; const days = new Set(s.pay_days || []), wds = new Set(s.weekdays || []); let en = +s.every_n || 1;
  const dayBtns = Array.from({ length: 31 }, (_, i) => `<button type="button" class="dpick press" data-pd="${i + 1}">${i + 1}</button>`).join('');
  const wdBtns = L().weekdays.map((w, i) => `<button type="button" class="dpick wide press" data-wd="${i + 1}">${w}</button>`).join('');
  sheet(`<h3>${id ? t('edit') : t('addIncomeSrc')}</h3>
  <div class="seg" style="flex-wrap:wrap"><button data-k="monthly">${t('monthly')}</button><button data-k="weekly">${t('weekly')}</button><button data-k="interval">${t('interval')}</button><button data-k="once">${t('once')}</button></div>
  <div class="field"><label>${t('name')}</label><input class="inp" id="n" placeholder="${t('srcName')}" value="${esc(s.name)}"></div>
  <div class="field"><label>${t('amount')} (${esc(cur())})</label><input class="inp" id="a" inputmode="numeric" value="${s.amount ? fmtInput(s.amount) : ''}"></div>
  <div class="field" id="fd"><label>${t('pickDays')}</label><div class="dgrid">${dayBtns}</div></div>
  <div class="field" id="fw"><label>${t('pickWeekdays')}</label><div class="dgrid w">${wdBtns}</div></div>
  <div class="field" id="fi"><label>${t('repeatEvery')}</label>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button type="button" class="chip press" data-en="1">${t('everyDay')}</button><button type="button" class="chip press" data-en="2">${t('everyOther')}</button><button type="button" class="chip press" data-en="3">3</button><button type="button" class="chip press" data-en="14">14</button></div>
    <div class="setrow" style="padding:0"><div class="grow" style="font-weight:600">${t('everyN')} <span id="enl"></span> ${t('days')}</div><button type="button" class="chip press" id="em">−</button><button type="button" class="chip press" id="ep">+</button></div>
    <label style="margin-top:10px">${t('startFrom')}</label><input class="inp" id="sd" type="date" value="${s.start_date || todayIso()}"></div>
  <div class="field" id="fo"><label>${t('onceDate')}</label><input class="inp" id="o" type="date" value="${s.once_date || todayIso()}"></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${t('certain')}</div><button class="switch ${certain ? 'on' : ''}" id="c"></button></div>
  <div class="setrow" id="fz"><div class="grow" style="font-weight:600">${t('fuzz')}</div><button class="chip press" id="fm">−</button><b id="fv" style="min-width:20px;text-align:center">${fuzz}</b><button class="chip press" id="fp">+</button></div>
  <div class="row" style="margin-top:16px">${id ? `<button class="btn red press" id="del" style="flex:0 0 auto;width:auto"></button>` : ''}<button class="btn press" id="sv">${t('save')}</button></div>`, (sh, close) => {
    const draw = () => {
      $$('.seg button', sh).forEach(b => b.classList.toggle('on', b.dataset.k === kind));
      $('#fd', sh).style.display = kind === 'monthly' ? '' : 'none'; $('#fw', sh).style.display = kind === 'weekly' ? '' : 'none'; $('#fi', sh).style.display = kind === 'interval' ? '' : 'none'; $('#fo', sh).style.display = kind === 'once' ? '' : 'none';
      $$('[data-pd]', sh).forEach(b => b.classList.toggle('on', days.has(+b.dataset.pd))); $$('[data-wd]', sh).forEach(b => b.classList.toggle('on', wds.has(+b.dataset.wd)));
      $$('[data-en]', sh).forEach(b => b.classList.toggle('on', +b.dataset.en === en)); $('#enl', sh).textContent = en;
      $('#c', sh).classList.toggle('on', certain); $('#fz', sh).style.display = certain ? 'none' : ''; $('#fv', sh).textContent = fuzz;
    };
    $$('.seg button', sh).forEach(b => b.onclick = () => { kind = b.dataset.k; draw(); });
    $$('[data-pd]', sh).forEach(b => b.onclick = () => { const d = +b.dataset.pd; days.has(d) ? days.delete(d) : days.add(d); draw(); });
    $$('[data-wd]', sh).forEach(b => b.onclick = () => { const d = +b.dataset.wd; wds.has(d) ? wds.delete(d) : wds.add(d); draw(); });
    $$('[data-en]', sh).forEach(b => b.onclick = () => { en = +b.dataset.en; draw(); });
    $('#em', sh).onclick = () => { en = Math.max(1, en - 1); draw(); }; $('#ep', sh).onclick = () => { en = Math.min(365, en + 1); draw(); };
    $('#c', sh).onclick = () => { certain = !certain; if (!certain && !fuzz) fuzz = 2; draw(); };
    $('#fm', sh).onclick = () => { fuzz = Math.max(0, fuzz - 1); draw(); }; $('#fp', sh).onclick = () => { fuzz = Math.min(15, fuzz + 1); draw(); };
    const a = $('#a', sh); a.oninput = () => a.value = fmtInput(a.value); draw();
    if (id) $('#del', sh).onclick = () => { close(); confirmSheet(t('confirmDel'), t('delete'), async () => { await API().remove('income_sources', id); await refresh(true); }); };
    $('#sv', sh).onclick = async () => {
      const name = $('#n', sh).value.trim(); if (!name) { $('#n', sh).focus(); return; }
      if (kind === 'monthly' && !days.size) { toast(t('pickDays'), 'err'); return; }
      if (kind === 'weekly' && !wds.size) { toast(t('pickWeekdays'), 'err'); return; }
      const row = { name, amount: +a.value.replace(/\s/g, '') || 0, kind, pay_days: kind === 'monthly' ? [...days].sort((x, y) => x - y) : [], weekdays: kind === 'weekly' ? [...wds].sort((x, y) => x - y) : [], every_n: kind === 'interval' ? en : 1, start_date: kind === 'interval' ? ($('#sd', sh).value || todayIso()) : null, once_date: kind === 'once' ? $('#o', sh).value : null, certain, fuzz_days: certain ? 0 : fuzz, active: true };
      if (id) await API().update('income_sources', id, row); else await API().insert('income_sources', row);
      close(); toast(t('saved'), ''); await refresh(true);
    };
  });
}
function recSheet(id) {
  const r = S.recurring.find(x => x.id === id) || { name: '', amount: '', day_of_month: '', category: 'bills' };
  sheet(`<h3>${t('recurring')}</h3><div class="field"><label>${t('name')}</label><input class="inp" id="n" value="${esc(r.name)}"></div><div class="field"><label>${t('amount')}</label><input class="inp" id="a" inputmode="numeric" value="${r.amount ? fmtInput(r.amount) : ''}"></div><div class="field"><label>${t('dayOfMonth')}</label><input class="inp" id="d" inputmode="numeric" value="${r.day_of_month}"></div>
  <div class="row" style="margin-top:16px">${id ? `<button class="btn red press" id="del" style="flex:0 0 auto;width:auto"></button>` : ''}<button class="btn press" id="sv">${t('save')}</button></div>`, (sh, close) => {
    const a = $('#a', sh); a.oninput = () => a.value = fmtInput(a.value);
    if (id) $('#del', sh).onclick = () => { close(); confirmSheet(t('confirmDel'), t('delete'), async () => { await API().remove('recurring_payments', id); await refresh(true); }); };
    $('#sv', sh).onclick = async () => { const row = { name: $('#n', sh).value.trim(), amount: +a.value.replace(/\s/g, ''), day_of_month: Math.min(31, Math.max(1, +$('#d', sh).value)), category: r.category, active: true }; if (!row.name || !(row.amount > 0) || !row.day_of_month) return; if (id) await API().update('recurring_payments', id, row); else await API().insert('recurring_payments', row); close(); toast(t('saved'), ''); await refresh(true); };
  });
}
function budSheet(id) {
  const b = S.budgets.find(x => x.id === id); let cat = b?.category || 'food';
  sheet(`<h3>${t('limits')}</h3><div class="catgrid" id="cg"></div><div class="field"><label>${t('limit')} (${esc(cur())})</label><input class="inp" id="a" inputmode="numeric" value="${b ? fmtInput(b.monthly_limit) : ''}"></div>
  <div class="row">${id ? `<button class="btn red press" id="del" style="flex:0 0 auto;width:auto"></button>` : ''}<button class="btn press" id="sv">${t('save')}</button></div>`, (sh, close) => {
    const draw = () => { $('#cg', sh).innerHTML = window.CATS.expense.map(c => `<button class="cat press ${c[0] === cat ? 'on' : ''}" data-c="${c[0]}"><span style="background:${c[2]}1f;color:${c[2]}">${ico(c[1])}</span>${esc(catName(c[0]))}</button>`).join(''); $$('[data-c]', sh).forEach(x => x.onclick = () => { cat = x.dataset.c; draw(); }); }; draw();
    const a = $('#a', sh); a.oninput = () => a.value = fmtInput(a.value);
    if (id) $('#del', sh).onclick = () => { close(); API().remove('budgets', id).then(() => refresh(true)); };
    $('#sv', sh).onclick = async () => { const v = +a.value.replace(/\s/g, ''); if (!(v > 0)) return; await API().upsertBudget({ ...(S.demo ? {} : {}), category: cat, monthly_limit: v }); close(); toast(t('saved'), ''); await refresh(true); };
  });
}

/* ===== vault ===== */
function vaultView(id) {
  const v = S.vault.find(x => x.id === id); if (!v) return;
  sheet(`<div class="row"><h3 class="grow" style="margin:0">${v.kind === 'card' ? '' : ''} ${esc(v.title)}</h3><button class="star ${v.starred ? 'on' : ''} press" id="st">${IC.star}</button></div><div style="margin-top:12px">${v.fields.map((f, i) => `<button class="setrow press" data-i="${i}" style="width:100%;text-align:left"><div class="grow"><div class="small muted">${esc(f.l)}</div><div style="font-weight:700;font-size:17px;letter-spacing:.2px">${esc(f.v)}</div></div><span class="chip">${t('copy')}</span></button>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="btn sec press" id="ed">${t('edit')}</button><button class="btn red press" id="del" style="width:auto;flex:0 0 auto"></button></div>`, (sh, close) => {
    $$('[data-i]', sh).forEach(b => b.onclick = () => copyText(v.fields[+b.dataset.i].v));
    $('#st', sh).onclick = async () => { await API().update('vault_items', id, { starred: !v.starred }); close(); await refresh(true); };
    $('#ed', sh).onclick = () => { close(); setTimeout(() => vaultEdit(id), 300); };
    $('#del', sh).onclick = () => { close(); confirmSheet(t('confirmDel'), t('delete'), async () => { await API().remove('vault_items', id); await refresh(true); }); };
  });
}
function vaultEdit(id, kind = 'document') {
  const v = S.vault.find(x => x.id === id) || { kind, title: '', starred: false, fields: kind === 'card' ? [{ l: t('cardNumber'), v: '' }, { l: t('holder'), v: '' }, { l: t('expiry'), v: '' }] : [{ l: t('docNumber'), v: '' }, { l: t('issued'), v: '' }, { l: t('issuer'), v: '' }] };
  const fields = v.fields.map(f => ({ ...f }));
  sheet(`<h3>${v.kind === 'card' ? '' : ''} ${id ? t('edit') : v.kind === 'card' ? t('addCard') : t('addDoc')}</h3><div class="field"><label>${t('title')}</label><input class="inp" id="tt" value="${esc(v.title)}"></div><div id="fs"></div><button class="btn sec sm press" id="af" style="margin-bottom:16px">+ ${t('addField')}</button><button class="btn press" id="sv">${t('save')}</button>`, (sh, close) => {
    const draw = () => { $('#fs', sh).innerHTML = fields.map((f, i) => `<div class="field row" style="gap:8px"><input class="inp" data-l="${i}" placeholder="${t('fieldLabel')}" value="${esc(f.l)}" style="flex:.8"><input class="inp" data-v="${i}" placeholder="${t('fieldValue')}" value="${esc(f.v)}"></div>`).join(''); $$('[data-l]', sh).forEach(x => x.oninput = () => fields[+x.dataset.l].l = x.value); $$('[data-v]', sh).forEach(x => x.oninput = () => fields[+x.dataset.v].v = x.value); };
    draw(); $('#af', sh).onclick = () => { fields.push({ l: '', v: '' }); draw(); };
    $('#sv', sh).onclick = async () => { const title = $('#tt', sh).value.trim(); if (!title) return; const row = { kind: v.kind, title, fields: fields.filter(f => f.l || f.v), starred: v.starred }; if (id) await API().update('vault_items', id, row); else await API().insert('vault_items', row); close(); toast(t('saved'), ''); await refresh(true); };
  });
}

/* ===== settings ===== */
function exportCSV() {
  const rows = [['date', 'type', 'category', 'amount', 'note'], ...S.tx.map(x => [x.occurred_on, x.type, x.category, x.amount, (x.note || '').replace(/"/g, '""')])];
  const csv = rows.map(r => r.map(c => /[",\n;]/.test(String(c)) ? `"${c}"` : c).join(',')).join('\n');
  if (window.Android?.shareText) return Android.shareText('finance.csv', csv);
  const a = el('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'finance.csv'; document.body.append(a); a.click(); a.remove();
  copyText(csv);
}

/* ===== reminders watcher / notifications ===== */
async function requestLocalNotif() {
  if (window.Android?.requestNotifPermission) return Android.requestNotifPermission();
  try { if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission(); } catch {}
}
function notifyLocal(title, body) {
  if (!store.get('localNotif', true)) return;
  try {
    if (window.Android?.notify) return Android.notify(title, body);
    if ('Notification' in window && Notification.permission === 'granted') { if (navigator.serviceWorker?.controller) navigator.serviceWorker.ready.then(r => r.showNotification(title, { body, icon: 'icon-192.png', vibrate: [120, 60, 120] })); else new Notification(title, { body }); }
  } catch {}
}
function checkReminders() {
  if (S.mode !== 'app') return; const shown = store.get('shown', []); const now = Date.now();
  for (const r of S.reminders) {
    if (r.done || new Date(r.remind_at).getTime() > now || shown.includes(r.id)) continue;
    shown.push(r.id); store.set('shown', shown.slice(-200)); haptic([120, 60, 120]); notifyLocal('' + t('due').replace(':', ''), r.text);
    const b = el('div', 'banner glass', `<div class="emo">${IC.bell}</div><div class="grow"><div class="small muted">${t('due')}</div><div style="font-weight:700">${esc(r.text)}</div></div><button class="btn green sm press" data-ok>✓ ${t('done')}</button>`);
    document.body.append(b); $('[data-ok]', b).onclick = async () => { b.remove(); await API().update('reminders', r.id, { done: true, done_at: new Date().toISOString() }); await refresh(true); };
    setTimeout(() => b.remove(), 30000); break;
  }
}

/* ===== VOICE ===== */
const Voice = {
  active: null,
  mode() { if (isAndroid() && window.Android.startListening && !this.noNative) return 'native'; const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const ios = /iP(hone|ad|od)/.test(navigator.userAgent); if (SR && !ios) return 'web'; return 'rec'; },
  capture(onPartial) {
    const m = this.mode(); let stop = () => {};
    const p = new Promise((res, rej) => {
      if (m === 'native') {
        window.__onSpeech = (text, final, err) => { if (err) return rej(new Error(err)); onPartial(text); if (final) res({ text }); };
        stop = () => { try { Android.stopListening(); } catch {} }; Android.startListening(srLang());
      } else if (m === 'web') {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition; const r = new SR(); r.lang = srLang(); r.interimResults = true; r.continuous = false; let txt = '';
        r.onresult = e => { txt = [...e.results].map(x => x[0].transcript).join(' '); onPartial(txt); };
        r.onend = () => res({ text: txt }); r.onerror = e => rej(new Error(e.error)); stop = () => { try { r.stop(); } catch {} }; try { r.start(); } catch (e) { rej(e); }
      } else {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
          const mr = new MediaRecorder(stream); const chunks = []; mr.ondataavailable = e => chunks.push(e.data);
          mr.onstop = () => { stream.getTracks().forEach(x => x.stop()); const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); const fr = new FileReader(); fr.onload = () => res({ audio_b64: String(fr.result).split(',')[1], mime: blob.type }); fr.readAsDataURL(blob); };
          stop = () => { try { mr.stop(); } catch {} }; mr.start(); setTimeout(stop, 15000);
        }).catch(rej);
      }
    });
    return { promise: p, stop: () => stop() };
  },
  async run(preset) {
    if (this.active) return this.active.stop();
    Listen.pause();
    const vo = el('div', 'vo', `<button class="close" data-x>✕</button><div class="orb" data-orb>${IC.mic}</div><div class="tx" data-tx>${t('sayCmd')}</div><div class="hint" data-h>${t('tapToFinish')}</div><div class="rep" data-r></div>`);
    document.body.append(vo); requestAnimationFrame(() => vo.classList.add('show'));
    const tx = $('[data-tx]', vo), hint = $('[data-h]', vo), rep = $('[data-r]', vo);
    let cap = null, closed = false;
    const close = () => { if (closed) return; closed = true; vo.classList.remove('show'); setTimeout(() => vo.remove(), 350); this.active = null; Listen.resume(); };
    $('[data-x]', vo).onclick = () => { try { cap?.stop(); } catch {} close(); };
    this.active = { stop: () => cap?.stop() }; $('[data-orb]', vo).onclick = () => cap?.stop();
    try {
      let payload;
      if (preset) { payload = { text: preset }; tx.textContent = '«' + preset + '»'; }
      else { tx.textContent = t('listening'); cap = this.capture(txt => { if (txt) tx.textContent = '«' + txt + '»'; }); const r = await cap.promise; if (closed) return; if (!r.text && !r.audio_b64) { tx.textContent = t('noSpeech'); hint.textContent = ''; await sleep(1500); return close(); } payload = r.audio_b64 ? r : { text: r.text }; if (r.text) tx.textContent = '«' + r.text + '»'; }
      vo.classList.add('think'); hint.textContent = t('thinking');
      let text = payload.text; if (text) { const m = text.match(wakeRe()); if (m && text.slice(m[0].length).trim().length > 1) payload.text = text.slice(m[0].length); }
      const res = await sendAI(payload, { source: 'voice', voice: true });
      vo.classList.remove('think'); if (res.transcript && payload.audio_b64) tx.textContent = '«' + res.transcript + '»';
      hint.textContent = ''; rep.textContent = res.reply || ''; if (res.acts?.length) rep.innerHTML = esc(res.reply || '') + `<div class="acts" style="justify-content:center">${res.acts.map(a => `<span>${esc(a)}</span>`).join('')}</div>`;
      const pl = playReply(res); haptic(20); await Promise.all([sleep(1600), pl]).catch(() => {}); await sleep(400); close();
    } catch (e) {
      const msg = String(e.message || e);
      if (/unavailable|error\d/.test(msg) && this.mode() === 'native') { this.noNative = true; closed = true; vo.remove(); this.active = null; Listen.resume(); return this.run(preset); }
      tx.textContent = /not-allowed|denied|Permission/i.test(msg) ? t('micDenied') : /no-speech|nomatch/i.test(msg) ? t('noSpeech') : t('aiErr'); hint.textContent = ''; vo.classList.remove('think'); await sleep(2000); close();
    }
  },
};
const Listen = {
  on: false, rec: null, paused: false, busy: false,
  sync() { store.get('listen', false) ? this.start() : this.stop(); },
  start() {
    if (this.on || S.mode !== 'app') return; const m = Voice.mode(); if (m === 'rec') { toast('' + t('alwaysListen') + ': Chrome / Android'); return; }
    this.on = true; this.pill(true); m === 'native' ? this.loopNative() : this.loopWeb();
  },
  stop() { this.on = false; this.pill(false); try { this.rec?.stop(); } catch {} try { window.Android?.stopListening?.(); } catch {} this.rec = null; },
  pause() { this.paused = true; try { this.rec?.stop(); } catch {} try { window.Android?.stopListening?.(); } catch {} },
  resume() { this.paused = false; if (this.on) { Voice.mode() === 'native' ? setTimeout(() => this.loopNative(), 600) : setTimeout(() => this.loopWeb(), 600); } },
  pill(on) { $('.listen-pill')?.remove(); if (on) document.body.append(el('div', 'listen-pill', `Финик · ${t('listening')}`)); },
  loopWeb() {
    if (!this.on || this.paused || Voice.active) return; const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    const r = new SR(); r.lang = srLang(); r.continuous = true; r.interimResults = false; this.rec = r;
    r.onresult = e => { const x = e.results[e.results.length - 1]; if (x.isFinal) this.phrase(x[0].transcript); };
    r.onend = () => { if (this.on && !this.paused && !Voice.active && document.visibilityState === 'visible') setTimeout(() => this.loopWeb(), 500); }; r.onerror = () => {};
    try { r.start(); } catch {}
  },
  loopNative() {
    if (!this.on || this.paused || Voice.active || this.busy) return; this.busy = true;
    window.__onSpeech = (text, final, err) => { if (!final && !err) return; this.busy = false; if (final && text) this.phrase(text); setTimeout(() => this.loopNative(), err ? 1500 : 500); };
    try { Android.startListening(srLang()); } catch { this.busy = false; }
  },
  phrase(txt) { const m = txt.match(wakeRe()); if (!m) return; const cmd = txt.slice(m[0].length).trim(); this.pause(); if (cmd.length < 2) Voice.run(); else Voice.run(cmd); },
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.mode === 'app') { refresh(); Listen.resume(); } });

/* ===== AUTH ===== */
function renderAuth(state) {
  hideSplash();
  $('#app').innerHTML = `<div id="view" style="padding:0"><div class="auth page stagger">
    <div class="logo">${IC.logo}</div><h1>Finik</h1><p>${t('loginSub')}</p>
    <div class="feat"><div><span>${IC.mic}</span>${t('f1')}</div><div><span>${IC.calendar}</span>${t('f2')}</div><div><span>${IC.bell}</span>${t('f3')}</div><div><span>${IC.tg}</span>${t('f4')}</div></div>
    <div style="width:100%;max-width:340px">${state === 'wait' ? `<div class="glass card" style="text-align:center"><div class="dots" style="margin-bottom:8px"><i></i><i></i><i></i></div><div style="font-weight:600">${t('waitTg')}</div></div><button class="btn sec press" id="tg">${t('openTg')}</button>` : `<button class="btn tgbtn press" id="tg"><span class="ti" style="margin:0;color:#fff">${IC.tg}</span>${t('login')}</button>`}
    ${CFG.allowDemo ? `<button class="btn sec press" id="demo" style="margin-top:10px">${t('demo')}</button>` : ''}
    <div class="row" style="justify-content:center;margin-top:16px">${Object.keys(window.I18N).map(k => `<button class="chip ${k === S.profile.lang ? 'on' : ''}" data-lg="${k}">${window.I18N[k]._name}</button>`).join('')}</div></div></div></div>`;
  $$('[data-lg]').forEach(b => b.onclick = () => { S.profile.lang = b.dataset.lg; store.set('lang', b.dataset.lg); renderAuth(state); });
  $('#tg').onclick = loginTelegram; const d = $('#demo'); if (d) d.onclick = async () => { S.demo = true; await LOCAL.init(); enterApp(); };
}
let loginRun = 0;
async function loginTelegram() {
  const run = ++loginRun;
  try {
    const r = await SB.fn('auth', { action: 'start' }, false);
    if (r.error === 'no_bot') { toast(t('noBot'), ''); return; } if (!r.token) throw new Error(r.detail || 'start');
    const open = () => { if (window.Android?.openUrl) Android.openUrl(r.deep, r.url); else if (!window.open(r.url, '_blank')) location.href = r.url; };
    open(); renderAuth('wait'); $('#tg').onclick = open;
    for (let i = 0; i < 300 && run === loginRun; i++) {
      await sleep(2000); const p = await SB.fn('auth', { action: 'poll', token: r.token }, false);
      if (p.status === 'ok') { const { error } = await sb.auth.verifyOtp({ token_hash: p.token_hash, type: 'email' }); if (error) throw error; return enterApp(); }
      if (p.status === 'expired') break;
    }
    if (run === loginRun) { toast(t('loginFail'), ''); renderAuth(); }
  } catch (e) { console.error(e); toast(t('loginFail'), ''); renderAuth(); }
}

/* ===== boot ===== */
async function enterApp() {
  S.mode = 'app';
  if (!S.demo) { try { const s = await SB.session(); S.uid = s?.user?.id; } catch {} }
  if (!S.demo && loadCache(S.uid)) { buildShell(); renderView(true); hideSplash(); refresh(true).catch(() => {}); }   // instant start, data refreshes in the background
  else { await refresh(true); buildShell(); renderView(true); hideSplash(); }
  if (!S.sheets) S.sheets = 0; setInterval(() => { if (S.mode === 'app' && document.visibilityState === 'visible') refresh(); }, 15000); setInterval(checkReminders, 15000); setTimeout(checkReminders, 1500);
  if (store.get('listen', false)) Listen.sync();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
async function boot() {
  applyTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  if (CFG.demo) { S.demo = true; await LOCAL.init(); return renderAuth(); }
  const ok = await SB.init(); if (!ok) { S.demo = true; await LOCAL.init(); return renderAuth(); }
  const s = await SB.session(); if (s) { try { await enterApp(); } catch { renderAuth(); } } else renderAuth();
}
window.addEventListener('DOMContentLoaded', boot);
