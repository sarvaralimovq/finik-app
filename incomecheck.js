/* ===== income check: ask "did it arrive?" on the first visit after 10:00, plus phone notifications ===== */
const IC_HOUR = 10;
function icPersistent(s) { return s.kind === 'monthly' || s.kind === 'once' || (!s.certain && +s.fuzz_days > 0); }
function icWindow(s) { return s.certain ? 0 : (+s.fuzz_days || 0); }
function icCat(name) { const low = (name || '').toLowerCase(); return /аванс|avans|advance/.test(low) ? 'advance' : /зарплат|oylik|salary/.test(low) ? 'salary' : 'side'; }
function icReceived(s, d, f, persistent) {
  const lo = addDays(d, -f), hi = persistent ? todayIso() : d;
  const nm = String(s.name).trim().toLowerCase();
  return S.tx.some(x => x.type === 'income' && x.occurred_on >= lo && x.occurred_on <= hi && (x.note || '').trim().toLowerCase() === nm);
}
function icOpen() {
  const today = todayIso(), out = [];
  for (const s of S.sources) {
    if (!s.active) continue;
    const persistent = icPersistent(s), f = icWindow(s), back = persistent ? 45 : 6;
    const created = (s.created_at || '').slice(0, 10); let ds = srcDates(s, addDays(today, -back), today).filter(d => !created || d >= created);
    if (s.kind === 'monthly') ds = ds.slice(-Math.max(1, (s.pay_days || []).length)).filter(d => dayDiff(d, today) <= 40);
    for (const d of ds) {
      const chk = (S.checks || []).find(c => c.source_id === s.id && c.due_date === d);
      if (chk && chk.status === 'skipped') continue;
      if (icReceived(s, d, f, persistent)) continue;
      out.push({ s, d, f, persistent, chk, final: persistent && dayDiff(d, today) > f });
    }
  }
  return out.sort((a, b) => a.d.localeCompare(b.d));
}
const icPeriod = s => s.kind === 'weekly' ? T('на этой неделе', 'bu hafta', 'this week') : s.kind === 'monthly' ? T('в этом месяце', 'bu oyda', 'this month') : T('в этот раз', 'bu safar', 'this time');
async function icMark(o, status) {
  const row = { source_id: o.s.id, due_date: o.d, status, asked_on: todayIso() };
  const ex = (S.checks || []).find(c => c.source_id === o.s.id && c.due_date === o.d);
  if (ex) { await API().update('income_checks', ex.id, row); Object.assign(ex, row); } else { const r = await API().insert('income_checks', row); (S.checks = S.checks || []).push(r); }
}
async function icReceive(o, amount) {
  await API().insert('transactions', { type: 'income', amount, category: icCat(o.s.name), note: o.s.name, occurred_on: todayIso(), source: 'app' });
}
function icWhen(o) {
  if (o.d === todayIso()) return T('Сегодня', 'Bugun', 'Today');
  if (dayDiff(o.d, todayIso()) === 1) return T('Вчера нужно было прийти', 'Kecha kelishi kerak edi', 'Was due yesterday');
  return T('Ожидалось', 'Kutilgan edi', 'Expected') + ' ' + fmtDate(o.d, false);
}
function icAsk(manual) {
  const list = icOpen().filter(o => manual || !(o.chk && o.chk.asked_on === todayIso()));
  if (!list.length) { if (manual) toast(T('Сейчас ничего не ожидается', 'Hozir hech narsa kutilmayapti', 'Nothing is pending right now')); return false; }
  const card = (o, i) => `<div class="glass card" data-ic="${i}" style="margin:0 0 10px;padding:14px">
    <div class="small muted">${esc(o.final ? T('Срок прошёл — придёт ли ' + icPeriod(o.s) + '?', 'Muddat o‘tdi — ' + icPeriod(o.s) + ' keladimi?', 'The window passed — will it arrive ' + icPeriod(o.s) + '?') : icWhen(o))}</div>
    <div style="font-weight:700;font-size:17px;margin:2px 0 8px">${esc(o.s.name)}</div>
    <input class="inp" data-am inputmode="numeric" placeholder="${T('Сумма', 'Summa', 'Amount')}" value="${o.s.amount > 0 ? fmtInput(o.s.amount) : ''}" style="margin-bottom:10px">
    <div class="row" style="gap:8px"><button class="btn green press" data-yes>${T('Пришло', 'Keldi', 'Received')}</button><button class="btn press" data-no style="background:var(--surf2);color:var(--text)">${o.final ? T('Ещё жду', 'Hali kutaman', 'Still waiting') : T('Не пришло', 'Kelmadi', 'Not yet')}</button></div>
    <button class="small press" data-never style="margin-top:10px;color:var(--exp);width:100%;text-align:center">${esc(T('Не будет ' + icPeriod(o.s), icPeriod(o.s) + ' bo‘lmaydi', 'Won’t come ' + icPeriod(o.s)))}</button></div>`;
  sheet(`<h3>${T('Пришли деньги?', 'Pul keldimi?', 'Did the money arrive?')}</h3><div style="max-height:62vh;overflow:auto">${list.map(card).join('')}</div>`, (sh, close) => {
    const done = el => { el.style.transition = 'opacity .25s'; el.style.opacity = 0; setTimeout(() => { el.remove(); if (!$('[data-ic]', sh)) close(); }, 260); };
    $$('[data-ic]', sh).forEach(c => {
      const o = list[+c.dataset.ic], am = $('[data-am]', c); am.oninput = () => am.value = fmtInput(am.value);
      $('[data-yes]', c).onclick = async () => { const a = +am.value.replace(/\s/g, ''); if (!(a > 0)) { am.focus(); return; } try { await icReceive(o, a); haptic(18); toast(`+${num(a)} · ${o.s.name}`); done(c); await refresh(true); } catch (e) { toast('' + (e.message || e)); } };
      $('[data-no]', c).onclick = async () => { try { await icMark(o, o.persistent ? 'asked' : 'skipped'); done(c); } catch (e) { toast('' + (e.message || e)); } };
      $('[data-never]', c).onclick = async () => { try { await icMark(o, 'skipped'); done(c); await refresh(true); } catch (e) { toast('' + (e.message || e)); } };
    });
  });
  return true;
}
function icMaybeAsk() {
  if (S.mode !== 'app' || S.sheets || $('.lock')) return;
  const td = todayIso(); if (new Date().getHours() < IC_HOUR) return;
  if (store.get('ic_day', '') === td) return;
  if (!icOpen().some(o => !(o.chk && o.chk.asked_on === td))) return;
  store.set('ic_day', td);
  setTimeout(() => icAsk(false), 600);
}
/* phone notifications at 10:00 for the coming days (Android) */
function icSyncAlarms() {
  try {
    if (!window.Android?.syncReminders) return;
    const today = todayIso(), end = addDays(today, 10), byDay = {};
    for (const s of S.sources) {
      if (!s.active) continue; const f = icWindow(s);
      for (const d of srcDates(s, addDays(today, -f), end)) for (let k = 0; k <= f; k++) { const day = addDays(d, k); if (day >= today && day <= end) (byDay[day] = byDay[day] || new Set()).add(s.name); }
    }
    const items = (S.reminders || []).filter(r => !r.done).map(r => ({ id: r.id, text: r.text, at: Date.parse(r.remind_at) }));
    for (const [day, names] of Object.entries(byDay)) {
      const at = new Date(day + 'T00:00:00').setHours(IC_HOUR, 0, 0, 0);
      items.push({ id: 'inc-' + day, text: T('Сегодня ожидается: ', 'Bugun kutilmoqda: ', 'Expected today: ') + [...names].join(', ') + T('. Пришло? Откройте Finik и ответьте.', '. Keldimi? Finikni ochib javob bering.', '. Did it arrive? Open Finik and answer.'), at });
    }
    Android.syncReminders(JSON.stringify(items));
  } catch {}
}
const _icRefresh = refresh;
refresh = async function (f) {
  const r = await _icRefresh(f);
  try { S.checks = await API().list('income_checks'); } catch { S.checks = S.checks || []; }
  icSyncAlarms(); icMaybeAsk();
  return r;
};
/* banner in the Income tab */
const _icView = viewIncome;
viewIncome = function () {
  const h = _icView(); let n = 0; try { n = icOpen().length; } catch {}
  if (!n) return h;
  const b = `<button class="glass card press" data-icq style="width:100%;text-align:left;display:flex;gap:10px;align-items:center;border:1px solid var(--inc)"><b class="inc" style="font-size:20px">${n}</b><div class="grow"><b>${T('Ждём поступления', 'Kutilayotgan tushumlar', 'Waiting for income')}</b><div class="small muted">${T('Нажмите, чтобы отметить — пришло или нет', 'Belgilash uchun bosing', 'Tap to mark received or not')}</div></div>›</button>`;
  return h.replace(/(<h1>[^<]*<\/h1>)/, '$1' + b);
};
document.addEventListener('click', e => { if (e.target.closest('[data-icq]')) icAsk(true); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.mode === 'app') icMaybeAsk(); });
