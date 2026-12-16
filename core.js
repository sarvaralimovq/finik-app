'use strict';
/* ===== helpers ===== */
const CFG = window.CFG || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id' + Math.random().toString(16).slice(2) + Date.now());
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem(k); } catch {} } };
const isAndroid = () => !!window.Android;
const haptic = (n = 12) => { if (store.get('haptics', true) === false) return; try { navigator.vibrate && navigator.vibrate(n); } catch {} };

/* ===== state ===== */
const S = {
  mode: 'auth',            // auth | app
  demo: false,
  profile: { lang: store.get('lang', 'ru'), currency: 'UZS', tz: 'Asia/Tashkent', start_balance: 0, name: '', settings: {} },
  tx: [], sources: [], recurring: [], budgets: [], vault: [], reminders: [], chat: [], debts: [], dpays: [], people: [], groups: [], gm: [], friends: [], savings: [], smoves: [],
  tab: 'home', insight: '', filter: 'all', q: '', calSel: null, calMonth: null,
};
const L = () => window.I18N[S.profile.lang] || window.I18N.ru;
const t = k => { const v = L()[k]; return v === undefined ? (window.I18N.ru[k] ?? k) : v; };
const catName = k => (L().cat || {})[k] || window.I18N.ru.cat[k] || k;
const catInfo = (type, k) => (window.CATS[type].find(c => c[0] === k) || window.CATS[type].find(c => c[0] === 'other'));

/* ===== time/format ===== */
const tz = () => S.profile.tz || 'Asia/Tashkent';
function parts(d = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz(), year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = {}; for (const x of f.formatToParts(d)) p[x.type] = x.value;
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute };
}
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const todayIso = () => { const p = parts(); return iso(p.y, p.m, p.d); };
const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const addDays = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
function fmtDate(s, withDay = true) {
  const td = todayIso();
  if (s === td) return t('today');
  if (s === addDays(td, -1)) return t('yesterday');
  const d = new Date(s + 'T12:00:00Z');
  return new Intl.DateTimeFormat(L()._loc, { timeZone: 'UTC', day: 'numeric', month: 'short', ...(withDay ? { weekday: 'short' } : {}) }).format(d);
}
const fmtShort = s => new Intl.DateTimeFormat(L()._loc, { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(s + 'T12:00:00Z'));
const fmtTime = iso8 => new Intl.DateTimeFormat(L()._loc, { timeZone: tz(), hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).format(new Date(iso8));
const CUR = { UZS: { ru: 'сум', uz: "so'm", en: 'UZS' }, USD: { s: '$' }, EUR: { s: '€' }, RUB: { s: '₽' }, KZT: { s: '₸' } };
function cur() { const c = CUR[S.profile.currency]; if (!c) return S.profile.currency; return c.s || c[S.profile.lang] || c.en; }
const num = n => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(n)).replace(/ /g, ' ');
const money = (n, sign = false) => (sign ? (n >= 0 ? '+' : '−') : (n < 0 ? '−' : '')) + num(Math.abs(n)) + ' ' + cur();

/* ===== compute ===== */
/* all pay dates of an income source between two ISO dates (inclusive) */
function srcDates(s, from, to) {
  const out = []; const f = Date.parse(from), e = Date.parse(to);
  if (s.kind === 'once') { if (s.once_date && Date.parse(s.once_date) >= f && Date.parse(s.once_date) <= e) out.push(s.once_date); return out; }
  if (s.kind === 'weekly' || s.kind === 'interval') {
    const wd = new Set(s.weekdays || []); const n = Math.max(1, +s.every_n || 1); const st = Date.parse(s.start_date || from);
    for (let t = f; t <= e; t += 864e5) {
      const ds = new Date(t).toISOString().slice(0, 10);
      if (s.kind === 'weekly') { const w = new Date(t).getUTCDay() || 7; if (wd.has(w)) out.push(ds); }
      else if (t >= st && Math.round((t - st) / 864e5) % n === 0) out.push(ds);
    }
    return out;
  }
  const [fy, fm] = from.split('-').map(Number); const [ey, em] = to.split('-').map(Number);
  for (let yy = fy, mo = fm; yy < ey || (yy === ey && mo <= em); mo === 12 ? (yy++, mo = 1) : mo++) {
    for (const day of s.pay_days || []) { const ds = iso(yy, mo, Math.min(day, dim(yy, mo))); if (Date.parse(ds) >= f && Date.parse(ds) <= e) out.push(ds); }
  }
  return out;
}
function upcomingIncome(horizon = 60) {
  const today = todayIso(); const to = new Date(Date.parse(today) + horizon * 864e5).toISOString().slice(0, 10); const out = [];
  for (const s of S.sources) { if (!s.active) continue; for (const date of srcDates(s, today, to)) out.push({ src: s, date }); }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
function recurringBetween(from, to) {
  const [fy, fm] = from.split('-').map(Number); const out = [];
  for (const r of S.recurring) {
    if (!r.active) continue;
    for (let k = 0; k < 3; k++) {
      const mm = fm - 1 + k, yy = fy + Math.floor(mm / 12), mo = mm % 12 + 1;
      const ds = iso(yy, mo, Math.min(r.day_of_month, dim(yy, mo)));
      if (ds >= from && ds <= to) out.push({ r, date: ds });
    }
  }
  return out;
}
function calc() {
  const today = todayIso(), ms = today.slice(0, 8) + '01';
  let inc = 0, exp = 0, mInc = 0, mExp = 0, tExp = 0; const byCat = {};
  for (const x of S.tx) {
    const a = +x.amount;
    if (x.type === 'income') inc += a; else exp += a;
    if (x.occurred_on >= ms) { if (x.type === 'income') mInc += a; else { mExp += a; byCat[x.category] = (byCat[x.category] || 0) + a; } }
    if (x.occurred_on === today && x.type === 'expense') tExp += a;
  }
  const lm = S.smoves.reduce((s, m) => s + (m.linked ? +m.amount : 0), 0), saved = S.smoves.reduce((s, m) => s + +m.amount, 0);
  const balance = +S.profile.start_balance + inc - exp - lm;
  const ups = upcomingIncome(); const next = ups.find(u => u.date > today) || ups[0];
  let forecast = null;
  if (next) {
    const rc = (S.profile.settings || {}).useRecurring === false ? [] : recurringBetween(today, next.date); const reserved = rc.reduce((s, x) => s + +x.r.amount, 0);
    const days = Math.max(1, dayDiff(today, next.date));
    forecast = { next, days, reserved, perDay: Math.floor((balance - reserved) / days) };
  }
  return { today, balance, saved, total: balance + saved, mInc, mExp, tExp, byCat, ups, forecast };
}

/* ===== backend: Supabase ===== */
let sb = null;
const SB = {
  async init() {
    if (!window.supabase || !CFG.SUPABASE_URL) return false;
    sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    return true;
  },
  async session() { const { data } = await sb.auth.getSession(); return data.session; },
  async list(table, o = {}) {
    let q = sb.from(table).select('*');
    if (o.order) for (const [c, asc] of o.order) q = q.order(c, { ascending: asc });
    if (o.limit) q = q.limit(o.limit);
    const { data, error } = await q; if (error) throw error; return data || [];
  },
  async insert(table, row) { const { data, error } = await sb.from(table).insert(row).select().single(); if (error) throw error; return data; },
  async update(table, id, patch) { const { error } = await sb.from(table).update(patch).eq('id', id); if (error) throw error; },
  async remove(table, id) { const { data, error } = await sb.from(table).delete().eq('id', id).select('id'); if (error) throw error; if (!data || !data.length) throw new Error('Не удалось удалить (нет прав или запись уже удалена)'); },
  async upsertBudget(row) { const { error } = await sb.from('budgets').upsert(row, { onConflict: 'user_id,category' }); if (error) throw error; },
  async uid() { const { data } = await sb.auth.getSession(); return data.session?.user?.id; },
  async profile() { const id = await this.uid(); const { data, error } = await sb.from('profiles').select('*').eq('id', id).single(); if (error) throw error; return data; },
  async saveProfile(patch) { const id = await this.uid(); const { error } = await sb.from('profiles').update(patch).eq('id', id); if (error) throw error; },
  async wipe() { for (const tb of ['transactions', 'income_sources', 'recurring_payments', 'budgets', 'vault_items', 'reminders', 'chat_messages', 'debt_payments', 'debts', 'groups', 'people', 'savings_moves', 'savings']) { await sb.from(tb).delete().not('id', 'is', null); } },
  async fn(name, body, authed = true) {
    const s = authed ? await this.session() : null;
    const r = await fetch(`${CFG.SUPABASE_URL}/functions/v1/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: CFG.SUPABASE_KEY, authorization: 'Bearer ' + (s ? s.access_token : CFG.SUPABASE_KEY) }, body: JSON.stringify(body) });
    return await r.json();
  },
  async ai(payload) { return this.fn('ai', payload); },
  async logout() { await sb.auth.signOut(); store.del('fin_cache_v1'); },
};

/* ===== backend: local (demo / offline) ===== */
const LOCAL = {
  db() { return store.get('fin_demo', null); },
  save(d) { store.set('fin_demo', d); },
  seed() {
    const td = todayIso(); const y = +td.slice(0, 4), m = +td.slice(5, 7);
    const mk = (type, amount, category, note, back) => ({ id: uid(), type, amount, category, note, occurred_on: addDays(td, -back), source: 'app', created_at: new Date().toISOString() });
    const L_ = S.profile.lang !== 'ru';
    const d = {
      profile: { name: 'Demo', lang: S.profile.lang, currency: 'UZS', tz: 'Asia/Tashkent', start_balance: 350000, settings: {} },
      transactions: [mk('income', 3200000, 'advance', 'Аванс', 9), mk('expense', 180000, 'food', 'Продукты', 8), mk('expense', 45000, 'transport', 'Такси', 6), mk('expense', 320000, 'bills', 'Интернет и свет', 5), mk('expense', 12000, 'water', 'Вода', 3), mk('expense', 95000, 'shopping', 'Одежда', 2), mk('expense', 38000, 'food', 'Обед', 1), mk('expense', 10000, 'water', 'Вода', 0)],
      income_sources: [{ id: uid(), name: 'Аванс', amount: 3200000, kind: 'monthly', pay_days: [15], certain: false, fuzz_days: 2, active: true }, { id: uid(), name: 'Зарплата', amount: 4800000, kind: 'monthly', pay_days: [25], certain: false, fuzz_days: 3, active: true }],
      recurring_payments: [{ id: uid(), name: 'Аренда', amount: 1500000, day_of_month: 28, category: 'home', active: true }, { id: uid(), name: 'Интернет', amount: 90000, day_of_month: 20, category: 'bills', active: true }],
      budgets: [{ id: uid(), category: 'food', monthly_limit: 1200000 }, { id: uid(), category: 'fun', monthly_limit: 400000 }],
      vault_items: [{ id: uid(), kind: 'card', title: 'Uzcard', starred: true, fields: [{ l: 'Номер карты', v: '8600 1234 5678 9012' }, { l: 'Владелец', v: 'SARVAR ALIMOV' }, { l: 'Срок', v: '09/28' }] }, { id: uid(), kind: 'document', title: 'Паспорт', starred: true, fields: [{ l: 'Номер / серия', v: 'AA 1234567' }, { l: 'Дата выдачи', v: '12.03.2019' }] }, { id: uid(), kind: 'document', title: 'ИНН', starred: false, fields: [{ l: 'Номер', v: '123456789' }] }],
      reminders: [{ id: uid(), text: (L_ ? 'Internetni to‘lash' : 'Оплатить интернет'), remind_at: new Date(Date.now() + 3600e3 * 3).toISOString(), done: false }, { id: uid(), text: (L_ ? 'Bankka qo‘ng‘iroq' : 'Позвонить в банк'), remind_at: new Date(Date.now() - 3600e3).toISOString(), done: false }],
      chat_messages: [],
      people: [{ id: 'pa', name: (L_ ? 'Aziz' : 'Азиз'), contact: '+998 90 111 22 33', friend_user_id: null }, { id: 'pb', name: (L_ ? 'Aka' : 'Брат'), contact: '', friend_user_id: null }, { id: 'pc', name: (L_ ? 'Dilora' : 'Дилора'), contact: '@dilora', friend_user_id: null }, { id: 'pd', name: (L_ ? 'Bahrom' : 'Бахром'), contact: '', friend_user_id: null }],
      groups: [{ id: 'g1', name: 'Поездка', created_at: new Date().toISOString() }],
      group_members: [{ id: 'm1', group_id: 'g1', person_id: 'pa' }, { id: 'm2', group_id: 'g1', person_id: 'pc' }, { id: 'm3', group_id: 'g1', person_id: 'pd' }],
      savings: [{ id: 's1', name: (L_ ? 'Ta’til' : 'Отпуск'), target: 6000000, created_at: new Date().toISOString() }],
      savings_moves: [{ id: 'sm1', saving_id: 's1', amount: 1500000, linked: true, kind: 'transfer', moved_on: addDays(td, -14), created_at: new Date().toISOString() }, { id: 'sm2', saving_id: 's1', amount: 700000, linked: false, kind: 'set', moved_on: addDays(td, -5), created_at: new Date().toISOString() }],
      debts: [{ id: 'd1', direction: 'owed', person: (L_ ? 'Aziz' : 'Азиз'), person_id: 'pa', confirm: 'none', amount: 500000, note: (L_ ? 'Telefon ta’miriga' : 'На ремонт телефона'), created_on: addDays(td, -12), due_date: addDays(td, 6), status: 'open', created_at: new Date().toISOString() }, { id: 'd2', direction: 'owe', person: (L_ ? 'Aka' : 'Брат'), person_id: 'pb', confirm: 'none', amount: 1200000, note: (L_ ? 'Oylikkacha' : 'До зарплаты'), created_on: addDays(td, -30), due_date: addDays(td, -3), status: 'open', created_at: new Date().toISOString() }],
      debt_payments: [{ id: 'p1', debt_id: 'd2', amount: 400000, paid_on: addDays(td, -10), created_at: new Date().toISOString() }],
    };
    this.save(d); return d;
  },
  async init() { if (!this.db()) this.seed(); return true; },
  async list(table, o = {}) {
    let r = [...(this.db()[table] || [])];
    if (o.order) r.sort((a, b) => { for (const [c, asc] of o.order) { if (a[c] === b[c]) continue; return (a[c] > b[c] ? 1 : -1) * (asc ? 1 : -1); } return 0; });
    return o.limit ? r.slice(0, o.limit) : r;
  },
  async insert(table, row) { const d = this.db(); this.last = Math.max(Date.now(), (this.last || 0) + 1); const r = { id: uid(), created_at: new Date(this.last).toISOString(), ...row }; (d[table] = d[table] || []).push(r); this.save(d); return r; },
  async update(table, id, patch) { const d = this.db(); const r = d[table].find(x => x.id === id); if (r) Object.assign(r, patch); this.save(d); },
  async remove(table, id) { const d = this.db(); d[table] = d[table].filter(x => x.id !== id); this.save(d); },
  async upsertBudget(row) { const d = this.db(); const r = d.budgets.find(x => x.category === row.category); if (r) r.monthly_limit = row.monthly_limit; else d.budgets.push({ id: uid(), ...row }); this.save(d); },
  async profile() { return this.db().profile; },
  async saveProfile(patch) { const d = this.db(); Object.assign(d.profile, patch); this.save(d); },
  async wipe() { const d = this.db(); for (const k of Object.keys(d)) if (k !== 'profile') d[k] = []; this.save(d); },
  async logout() { store.del('fin_demo'); },
  async ai(p) { return localAI(p.text || ''); },
};
const API = () => (S.demo ? LOCAL : SB);

/* ===== local AI (demo / fallback parser) ===== */
function parseAmount(s) {
  const m = s.replace(/ /g, ' ').match(/(\d[\d ]*(?:[.,]\d+)?)\s*(млн|миллион\w*|mln|million|тыс\w*|ming|k|к)?(?![\p{L}])/iu);
  if (!m) return 0;
  let n = parseFloat(m[1].replace(/ /g, '').replace(',', '.'));
  const u = (m[2] || '').toLowerCase();
  if (/млн|милли|mln|million/.test(u)) n *= 1e6; else if (/тыс|ming|^k$|^к$/.test(u)) n *= 1e3;
  return n;
}
const KW = { food: /еда|еду|продукт|обед|ужин|кафе|ресторан|хлеб|ovqat|food|lunch|dinner/i, water: /вод[уаы]|suv|water/i, transport: /такси|бензин|метро|автобус|проезд|transport|taxi|fuel/i, bills: /интернет|свет|газ|коммун|телефон|связь|bill|internet/i, health: /лекарств|аптек|врач|doctor|health/i, shopping: /одежд|купил|магазин|shop|кроссов/i, fun: /кино|игр|отдых|fun|cinema/i, home: /аренд|дом|квартир|rent/i, education: /учеб|курс|school|course/i, family: /семь|дет|подар|family/i };
function guessCat(s) { for (const [k, re] of Object.entries(KW)) if (re.test(s)) return k; return 'other'; }
async function localAI(text) {
  const c = calc(); const actions = []; let reply = '';
  const low = text.toLowerCase();
  const amount = parseAmount(text);
  if (/напомн|eslat|remind/i.test(low)) {
    const tm = text.match(/(\d{1,2})[:.](\d{2})/) || text.match(/в\s*(\d{1,2})\b/i) || text.match(/\bat\s*(\d{1,2})\b/i);
    const h = tm ? +tm[1] : 9, mi = tm && tm[2] ? +tm[2] : 0;
    const p = parts(); let day = iso(p.y, p.m, p.d);
    if (/завтра|ertaga|tomorrow/i.test(low)) day = addDays(day, 1); else if (/послезавтра/i.test(low)) day = addDays(day, 2);
    else if (!tm || (h * 60 + mi) <= p.h * 60 + p.mi) day = addDays(day, tm ? 1 : 0);
    const when = new Date(`${day}T${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}:00`);
    const what = text.replace(/напомни(ть)?( мне)?|eslat|remind( me)?|завтра|послезавтра|tomorrow|ertaga|\bв\s*\d{1,2}([:.]\d{2})?( час\w*)?|\bat\s*\d{1,2}/gi, '').replace(/\s+/g, ' ').trim() || text;
    const r = await LOCAL.insert('reminders', { text: what, remind_at: when.toISOString(), done: false });
    actions.push({ tool: 'add_reminder', result: { ok: true, text: what } });
    reply = `${t('reminderSet')}: «${what}», ${fmtTime(r.remind_at)}`;
  } else if (amount > 0 && /qarz berdim|qarz oldim|дал в долг|занял|lent|borrowed/i.test(low)) {
    const owe = /qarz oldim|занял|borrowed/i.test(low); const raw = (text.match(/[\p{L}’']+/u) || ['?'])[0]; const name = raw.replace(/(ga|ka|qa|dan|ni)$/i, '') || raw;
    let pr = S.people.find(p => p.name.toLowerCase().startsWith(name.toLowerCase())); if (!pr) pr = await LOCAL.insert('people', { name: name[0].toUpperCase() + name.slice(1), contact: null });
    await LOCAL.insert('debts', { direction: owe ? 'owe' : 'owed', person: pr.name, person_id: pr.id, amount, note: null, status: 'open', confirm: 'none', created_on: todayIso() });
    actions.push({ tool: 'add_debt', result: { ok: true }, input: { direction: owe ? 'owe' : 'owed', person: pr.name } });
    reply = `${T('Долг записан', 'Qarz yozildi', 'Debt saved')}: ${pr.name} — ${money(amount)}`;
  } else if (amount > 0 && /получил|получила|зарплат|аванс|доход|пришл|дали|received|income|salary|oylik|avans/i.test(low)) {
    const cat = /аванс|avans|advance/i.test(low) ? 'advance' : /зарплат|oylik|salary/i.test(low) ? 'salary' : 'other';
    await LOCAL.insert('transactions', { type: 'income', amount, category: cat, note: text, occurred_on: todayIso(), source: 'voice' });
    actions.push({ tool: 'add_transaction', result: { ok: true, type: 'income', amount, category: cat } });
    reply = `+${money(amount)} · ${catName(cat)}`;
  } else if (amount > 0 && /потрат|купил|заплат|оплат|расход|ушло|spent|paid|bought|sarfla|xarajat|на\s/i.test(low)) {
    const cat = guessCat(low);
    await LOCAL.insert('transactions', { type: 'expense', amount, category: cat, note: text, occurred_on: todayIso(), source: 'voice' });
    actions.push({ tool: 'add_transaction', result: { ok: true, type: 'expense', amount, category: cat } });
    const c2 = calc();
    reply = `−${money(amount)} · ${catName(cat)}\n${t('spentToday')}: ${money(c2.tExp)}`;
  } else {
    const f = c.forecast;
    const top = Object.entries(c.byCat).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${catName(k)} — ${money(v)}`).join('\n');
    reply = `${t('balance')}: ${money(c.balance)}` + (f ? `\n${t('perDay')}: ${money(f.perDay)} (${t('until')} ${fmtShort(f.next.date)}, ${t('daysN')(f.days)})` : '') + (top ? `\n\n${t('byCat')}:\n${top}` : '') + `\n\n(${t('demoMode')})`;
  }
  return { reply, actions, transcript: text };
}
