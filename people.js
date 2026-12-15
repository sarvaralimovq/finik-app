'use strict';
/* ===== data layer additions ===== */
SB.rpc = async (name, args) => { const { data, error } = await sb.rpc(name, args || {}); if (error) throw error; return data; };
SB.delWhere = async (t, m) => { const { error } = await sb.from(t).delete().match(m); if (error) throw error; };
LOCAL.rpc = async name => { if (name === 'friends_list') return []; return { error: 'demo' }; };
LOCAL.delWhere = async (t, m) => { const d = LOCAL.db(); d[t] = (d[t] || []).filter(r => !Object.keys(m).every(k => r[k] === m[k])); LOCAL.save(d); };

/* ===== exact split: integer math, the sum always equals the total ===== */
const DEC = () => (['USD', 'EUR'].includes(S.profile.currency) ? 2 : 0);
function splitShares(total, extras) {
  const u = Math.pow(10, DEC()), T_ = Math.round(total * u); if (!(T_ > 0)) throw new Error('total');
  const ex = extras.map(x => Math.round((+x || 0) * u)), base = T_ - ex.reduce((a, b) => a + b, 0);
  if (base < 0) throw new Error('extras');
  const n = extras.length, q = Math.floor(base / n), r = base - q * n;
  const sh = extras.map((_, i) => q + ex[i] + (i < r ? 1 : 0));
  if (sh.reduce((a, b) => a + b, 0) !== T_) throw new Error('mismatch');
  return sh.map(s => s / u);
}

/* ===== people helpers ===== */
const nameKey = s => String(s || '').trim().toLowerCase();
/* same person regardless of script/spelling: "Азим ака" = "Azim aka" = "azim" */
const TRL = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'u', қ: 'q', ғ: 'g', ҳ: 'h' };
const HONOR = new Set(['aka', 'oka', 'opa', 'uka', 'jon', 'bro', 'akam', 'akajon']);
function nameNorm(s) {
  const t = [...String(s || '').toLowerCase().replace(/[’'`ʻʼ‘]/g, '')].map(c => (c in TRL ? TRL[c] : c)).join('');
  return t.split(/[^a-z]+/).filter(Boolean).filter(x => !HONOR.has(x)).join('').replace(/(.)\1+/g, '$1');
}
function lev(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 1) return 2; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
function sameName(a, b) { const x = nameNorm(a), y = nameNorm(b); if (!x || !y) return false; return x === y || (Math.min(x.length, y.length) >= 5 && lev(x, y) <= 1); }
const personByName = n => S.people.find(p => nameKey(p.name) === nameKey(n)) || S.people.find(p => sameName(p.name, n));
const joinNote = (a, b) => [...new Set([a, b].filter(Boolean))].join(' · ') || null;
function askMerge(person, exist, amount) {
  return new Promise(res => {
    let done = false; const fin = v => { if (!done) { done = true; res(v); } }; const left = exist.reduce((s, d) => s + debtLeft(d), 0);
    sheet(`<h3>${T('Такой человек уже есть', 'Bunday odam bor', 'This person already exists')}</h3><div style="line-height:1.45;margin-bottom:14px"><b>${esc(person.name)}</b> — ${T('уже есть долг', 'qarz bor', 'there is already a debt of')} <b>${num(left)} ${esc(cur())}</b>. ${T('Добавить', "Qo'shilsinmi", 'Add')} <b>${num(amount)}</b> ${T('к нему или записать отдельно?', 'unga yoki alohida yozilsinmi?', 'to it, or record separately?')}</div>
    <button class="btn green press" data-m="merge">${T('Добавить к существующему', "Mavjudiga qo'shish", 'Add to the existing one')}</button><button class="btn sec press" style="margin-top:10px" data-m="separate">${T('Записать отдельно', 'Alohida yozish', 'Record separately')}</button><button class="btn sec press" style="margin-top:10px" data-m="">${t('cancel')}</button>`, (sh, close) => {
      $$('[data-m]', sh).forEach(b => b.onclick = () => { fin(b.dataset.m || null); close(); });
      const iv = setInterval(() => { if (!document.body.contains(sh)) { clearInterval(iv); fin(null); } }, 200);
    });
  });
}
const isFriend = p => !!(p && p.friend_user_id && S.friends.some(f => f.status === 'accepted' && f.friend_id === p.friend_user_id));
const groupMembers = g => S.gm.filter(m => m.group_id === g.id).map(m => S.people.find(p => p.id === m.person_id)).filter(Boolean);
async function ensurePersonC(name, contact) {
  let p = personByName(name);
  if (p) { if (contact && !p.contact) { await API().update('people', p.id, { contact }); p.contact = contact; } return p; }
  p = await API().insert('people', { name: String(name).trim(), contact: contact || null }); S.people.push(p); return p;
}
async function createDebtC(o) {
  const p = o.person;
  if (isFriend(p)) {
    const r = await API().rpc('debt_share', { p_direction: o.direction, p_friend: p.friend_user_id, p_amount: o.amount, p_note: o.note || null, p_due: o.due || null, p_split: o.split || null });
    if (r && r.error) throw new Error(r.error); return { shared: true };
  }
  await API().insert('debts', { direction: o.direction, person: p.name, person_id: p.id, contact: o.contact || p.contact || null, amount: o.amount, note: o.note || null, due_date: o.due || null, status: 'open', confirm: 'none', split_id: o.split || null, created_on: todayIso() });
  return { shared: false };
}
const pendingIn = () => S.debts.filter(d => d.confirm === 'pending_in');
const friendReqIn = () => S.friends.filter(f => f.status === 'pending' && f.incoming);
const pendBadge = () => { const n = pendingIn().length + friendReqIn().length; return n ? `<span class="badge" style="background:var(--exp);color:#fff;margin-left:6px">${n}</span>` : ''; };
function peopleCard() {
  return `<button class="glass card row press" data-ppl style="width:100%;text-align:left"><div class="emo">${IC.users}</div><div class="grow"><div style="font-weight:650">${T('Друзья и группы', "Do'stlar va guruhlar", 'Friends & groups')}${pendBadge()}</div><div class="small muted">${T('Контакты, друзья из приложения, деление счёта', 'Kontaktlar, do‘stlar, hisobni bo‘lish', 'Contacts, app friends, bill splitting')}</div></div><span class="ch">${IC.chev}</span></button>`;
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
    case 'savings_move': return T('Копилка', 'Jamg‘arma', 'Savings') + ': ' + num(i.amount) + (i.jar ? ' · ' + i.jar : '');
    case 'create_savings_jar': return T('Копилка', 'Jamg‘arma', 'Savings') + ': ' + (i.name || '');
    case 'split_bill': return T('Деление', 'Bo‘lish', 'Split') + ': ' + num(i.total);
    case 'create_group': return T('Группа', 'Guruh', 'Group') + ': ' + (i.name || '');
    case 'delete_transaction': return T('Удалено', "O'chirildi", 'Deleted');
    case 'complete_reminder': return T('Готово', 'Tayyor', 'Done');
  }
}

/* ===== new debt sheet: person + contact + purpose ===== */
function debtAddSheet(dir = 'owed', preset = null) {
  let d = dir, sel = preset;
  sheet(`<h3>${T('Новый долг', 'Yangi qarz', 'New debt')}</h3>
  <div class="seg"><button data-dir="owed">${T('Мне должны', 'Menga qarz', 'Owed to me')}</button><button data-dir="owe">${T('Я должен', 'Qarzdorman', 'I owe')}</button></div>
  ${S.people.length ? `<div class="chips" id="pc">${S.people.slice(0, 12).map(p => `<button class="chip" data-p="${p.id}">${esc(p.name)}</button>`).join('')}</div>` : ''}
  <div class="field"><label>${T('Имя человека', 'Odam ismi', 'Person')}</label><input class="inp" id="pn" placeholder="${T('Имя', 'Ism', 'Name')}" value="${esc(preset ? preset.name : '')}"></div>
  <div class="small" id="mh" style="display:none;margin:-6px 4px 10px;color:var(--acc);font-weight:600"></div>
  <div class="field"><label>${T('Контакт', 'Kontakt', 'Contact')}</label><input class="inp" id="ct" placeholder="${T('Телефон или @username', 'Telefon yoki @username', 'Phone or @username')}" value="${esc(preset ? preset.contact || '' : '')}"></div>
  <div class="field"><label>${t('amount')} (${esc(cur())})</label><input class="inp" id="am" inputmode="numeric"></div>
  <div class="field"><label>${T('За что / зачем', 'Nima uchun', 'What for')}</label><input class="inp" id="nt" placeholder="${T('На ремонт, до зарплаты…', 'Ta’mirlash uchun…', 'Repairs, until payday…')}"></div>
  <div class="field"><label>${T('Срок возврата', 'Qaytarish muddati', 'Due date')}</label><input class="inp" id="dd" type="date"></div>
  <div class="small muted" id="fh" style="display:none;margin:0 4px 10px;color:var(--acc);font-weight:600"></div>
  <div class="setrow" id="afr"><div class="grow" style="font-weight:600">${T('Учесть в балансе', "Balansga qo'shish", 'Count in balance')}<div class="small muted" id="hint"></div></div><button class="switch on" id="af"></button></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Напомнить в срок', 'Muddatda eslatish', 'Remind on due date')}</div><button class="switch on" id="rm"></button></div>
  <button class="btn press" style="margin-top:14px" id="sv">${t('save')}</button>`, (sh, close) => {
    const pn = $('#pn', sh), ct = $('#ct', sh);
    const draw = () => {
      $$('.seg button', sh).forEach(b => b.classList.toggle('on', b.dataset.dir === d));
      $('#hint', sh).textContent = d === 'owe' ? T('Взятые деньги добавятся в доход', "Olingan pul daromadga qo'shiladi", 'Borrowed money is added as income') : T('Данные деньги спишутся как расход', 'Berilgan pul xarajat bo‘ladi', 'Lent money is deducted as an expense');
      const mt = sel || personByName(pn.value), mh = $('#mh', sh); if (mt && nameKey(mt.name) !== nameKey(pn.value) && pn.value.trim()) { mh.style.display = 'block'; mh.textContent = T('Найден контакт: ', 'Kontakt topildi: ', 'Found contact: ') + mt.name + ' — ' + T('долг добавится к нему', 'qarz unga yoziladi', 'the debt goes to them'); } else mh.style.display = 'none';
      const fr = isFriend(mt); $('#fh', sh).style.display = fr ? 'block' : 'none';
      $('#fh', sh).textContent = T('Друг в приложении: долг уйдёт ему на подтверждение. Баланс можно учесть после ответа.', 'Do‘st ilovada: qarz tasdiqlash uchun yuboriladi.', 'App friend: the debt is sent to them for confirmation. You can count it in your balance after they confirm.');
      $('#afr', sh).style.display = fr ? 'none' : '';
      $$('#pc [data-p]', sh).forEach(b => b.classList.toggle('on', sel && b.dataset.p === sel.id));
    };
    $$('.seg button', sh).forEach(b => b.onclick = () => { d = b.dataset.dir; draw(); });
    $$('#pc [data-p]', sh).forEach(b => b.onclick = () => { sel = S.people.find(p => p.id === b.dataset.p); pn.value = sel.name; ct.value = sel.contact || ''; draw(); });
    pn.oninput = () => { sel = personByName(pn.value) || null; if (sel && !ct.value) ct.value = sel.contact || ''; draw(); };
    const am = $('#am', sh); am.oninput = () => am.value = fmtInput(am.value);
    ['af', 'rm'].forEach(id => $('#' + id, sh).onclick = e => e.currentTarget.classList.toggle('on'));
    draw(); setTimeout(() => (preset ? am : pn).focus(), 350);
    $('#sv', sh).onclick = async () => {
      const name = pn.value.trim(), amount = +am.value.replace(/\s/g, ''); if (!name) return pn.focus(); if (!(amount > 0)) return am.focus();
      const due = $('#dd', sh).value || null, today = todayIso(), note = $('#nt', sh).value.trim() || null;
      try {
        const person = await ensurePersonC(name, ct.value.trim() || null);
        const exist = isFriend(person) ? [] : S.debts.filter(x => x.person_id === person.id && x.direction === d && x.status === 'open' && x.confirm === 'none');
        let r, mode = 'separate'; if (exist.length) { mode = await askMerge(person, exist, amount); if (!mode) return; }
        if (mode === 'merge') { const t0 = exist[0]; await API().update('debts', t0.id, { amount: +t0.amount + amount, note: joinNote(t0.note, note), due_date: due || t0.due_date || null }); r = { shared: false }; }
        else r = await createDebtC({ direction: d, person, amount, note, due, contact: ct.value.trim() || null });
        if (!r.shared && $('#af', sh).classList.contains('on')) await debtTx(d, 'open', person.name, amount, today);
        if (due && $('#rm', sh).classList.contains('on')) await API().insert('reminders', { text: (d === 'owe' ? T('Вернуть долг: ', 'Qarzni qaytarish: ', 'Repay: ') : T('Напомнить о долге: ', 'Qarzni eslatish: ', 'Collect from: ')) + person.name + ' — ' + num(amount), remind_at: new Date(due + 'T09:00:00').toISOString(), done: false, source: 'app' });
        close(); toast(r.shared ? T('Отправлено другу на подтверждение', 'Do‘stga tasdiqlash uchun yuborildi', 'Sent to your friend for confirmation') : T('Долг записан', 'Qarz yozildi', 'Debt saved')); await refresh(true);
      } catch (e) { toast(String(e.message || e)); }
    };
  });
}

/* ===== debts page: confirmations, shortcuts ===== */
const _drawDebts = drawDebts;
drawDebts = function () {
  _drawDebts(); if (!DBP.el) return; const seg = $('.seg', DBP.el); if (!seg) return;
  const bal = store.get('balanced', []);
  const toBalance = S.debts.filter(d => d.confirm === 'confirmed' && d.shared_id && !bal.includes(d.shared_id));
  let h = `<div class="chips"><button class="chip" data-ppl>${T('Люди и друзья', 'Odamlar va do‘stlar', 'People & friends')}</button><button class="chip" data-grp>${T('Группы', 'Guruhlar', 'Groups')}</button><button class="chip" data-split>${T('Разделить счёт', 'Hisobni bo‘lish', 'Split a bill')}</button></div>`;
  for (const d of pendingIn()) {
    h += `<div class="glass card"><div class="small muted">${T('Нужно подтвердить', 'Tasdiqlash kerak', 'Needs your confirmation')}</div><div style="font-weight:650;margin:4px 0">${esc(d.person)}: ${d.direction === 'owe' ? T('вы должны', 'siz qarzdorsiz', 'you owe') : T('должен(на) вам', 'sizga qarz', 'owes you')} ${num(d.amount)} ${esc(cur())}</div>${d.note ? `<div class="small" style="margin-bottom:8px">${T('За что', 'Nima uchun', 'For')}: ${esc(d.note)}</div>` : ''}<div class="row"><button class="btn red sm press" data-dn="${d.shared_id}">${T('Отклонить', 'Rad etish', 'Decline')}</button><button class="btn green sm press grow" data-ok="${d.shared_id}">${T('Подтвердить', 'Tasdiqlash', 'Confirm')}</button></div></div>`;
  }
  for (const d of S.debts.filter(x => x.confirm === 'pending_out' || x.confirm === 'rejected')) {
    h += `<div class="glass card row"><div class="grow"><div style="font-weight:600">${esc(d.person)} · ${num(d.amount)} ${esc(cur())}</div><div class="small ${d.confirm === 'rejected' ? 'exp' : 'muted'}">${d.confirm === 'rejected' ? T('Друг отклонил', 'Do‘st rad etdi', 'Declined by your friend') : T('Ждёт подтверждения друга', 'Do‘st tasdig‘ini kutmoqda', 'Waiting for your friend')}</div></div><button class="chip press" data-rm="${d.id}">${d.confirm === 'rejected' ? T('Убрать', 'Olib tashlash', 'Remove') : T('Отозвать', 'Qaytarib olish', 'Withdraw')}</button></div>`;
  }
  for (const d of toBalance) {
    const inc = d.direction === 'owe';
    h += `<div class="glass card"><div style="font-weight:600">${T('Долг подтверждён', 'Qarz tasdiqlandi', 'Debt confirmed')}: ${esc(d.person)} ${num(d.amount)} ${esc(cur())}</div><div class="small muted" style="margin:4px 0 8px">${inc ? T('Добавить как доход в баланс?', 'Daromad sifatida qo‘shilsinmi?', 'Add to balance as income?') : T('Списать как расход из баланса?', 'Xarajat sifatida yozilsinmi?', 'Deduct from balance as an expense?')}</div><div class="row"><button class="btn sec sm press" data-bs="${d.shared_id}" data-skip="1">${T('Не нужно', 'Kerak emas', 'No')}</button><button class="btn sm press grow" data-bs="${d.shared_id}" data-amt="${d.amount}" data-who="${esc(d.person)}" data-dir="${d.direction}">${T('Учесть в балансе', "Balansga qo'shish", 'Count in balance')}</button></div></div>`;
  }
  seg.insertAdjacentHTML('beforebegin', h);
  $$('[data-pg]', DBP.el).forEach(b => b.onclick = () => personDebtsSheet(b.dataset.pg.split(',')));
  const E = DBP.el, resp = async (sid, ok) => { try { await API().rpc('debt_respond', { p_shared: sid, p_accept: ok }); toast(ok ? T('Подтверждено', 'Tasdiqlandi', 'Confirmed') : T('Отклонено', 'Rad etildi', 'Declined')); } catch (e) { toast(String(e.message || e)); } await refresh(true); };
  $$('[data-ok]', E).forEach(b => b.onclick = () => resp(b.dataset.ok, true)); $$('[data-dn]', E).forEach(b => b.onclick = () => resp(b.dataset.dn, false));
  $$('[data-rm]', E).forEach(b => b.onclick = async () => { const d = S.debts.find(x => x.id === b.dataset.rm); try { if (d.shared_id) await API().rpc('debt_share_delete', { p_debt: d.id }); else await API().remove('debts', d.id); } catch (e) { toast(String(e.message || e)); } await refresh(true); });
  $$('[data-bs]', E).forEach(b => b.onclick = async () => { const l = store.get('balanced', []); l.push(b.dataset.bs); store.set('balanced', l); if (!b.dataset.skip) await debtTx(b.dataset.dir, 'open', b.dataset.who, +b.dataset.amt, todayIso()); await refresh(true); });
  $$('[data-ppl]', E).forEach(b => b.onclick = () => openPeople('people')); $$('[data-grp]', E).forEach(b => b.onclick = () => openPeople('groups')); $$('[data-split]', E).forEach(b => b.onclick = () => splitSheet());
};

/* ===== one row per person in the debts list ===== */
function groupDebts(list) { const m = new Map(); for (const d of list) { const k = (d.person_id || nameNorm(d.person) || d.person) + '|' + d.status; if (!m.has(k)) m.set(k, []); m.get(k).push(d); } return [...m.values()]; }
function groupRow(arr) {
  const d0 = arr[0], amount = arr.reduce((s, d) => s + +d.amount, 0), paid = arr.reduce((s, d) => s + debtPaid(d), 0), left = arr.reduce((s, d) => s + debtLeft(d), 0), pr = Math.min(100, paid / amount * 100);
  return `<button class="item press" data-pg="${arr.map(x => x.id).join(',')}" style="width:100%;text-align:left"><div class="emo" style="background:${d0.direction === 'owed' ? 'var(--acc-soft);color:var(--inc)' : 'rgba(220,38,38,.1);color:var(--exp)'}">${esc((d0.person || '?')[0].toUpperCase())}</div><div class="grow"><div class="row" style="gap:8px"><b class="ellip">${esc(d0.person)}</b><span class="badge">${arr.length} ${T('записи', 'yozuv', 'entries')}</span>${arr.some(x => x.due_date && dayDiff(todayIso(), x.due_date) < 0 && x.status === 'open') ? `<span class="badge" style="background:rgba(220,38,38,.12);color:var(--exp)">${T('Просрочено', "Muddati o'tgan", 'Overdue')}</span>` : ''}</div><div class="bar" style="margin-top:6px"><i style="width:${pr}%"></i></div><div class="small muted" style="margin-top:4px">${T('Выплачено', "To'langan", 'Paid')} ${num(paid)} ${T('из', 'dan', 'of')} ${num(amount)}</div></div><div class="amt ${d0.direction === 'owed' ? 'inc' : 'exp'}">${num(left)}</div></button>`;
}
function personDebtsSheet(ids) {
  const arr = ids.map(id => S.debts.find(x => x.id === id)).filter(Boolean); if (!arr.length) return; const d0 = arr[0], person = S.people.find(p => p.id === d0.person_id) || personByName(d0.person);
  const open = arr.filter(d => d.status === 'open' && d.confirm === 'none'), left = arr.reduce((s, d) => s + debtLeft(d), 0);
  sheet(`<div class="row" style="margin-bottom:10px"><div class="emo">${esc((d0.person || '?')[0].toUpperCase())}</div><div class="grow"><div style="font-size:20px;font-weight:800">${esc(d0.person)}</div><div class="small muted">${d0.direction === 'owed' ? T('должен(на) мне', 'menga qarz', 'owes me') : T('я должен', 'men qarzdorman', 'I owe')}${d0.contact ? ' · ' + esc(d0.contact) : ''}</div></div><b class="${d0.direction === 'owed' ? 'inc' : 'exp'}" style="font-size:20px">${num(left)}</b></div>
  <div class="glass list" style="margin-bottom:12px">${arr.map(d => `<button class="item press" data-e="${d.id}" style="width:100%;text-align:left"><div class="grow"><div style="font-weight:600">${num(d.amount)} ${esc(cur())} · ${fmtDate(d.created_on)}</div><div class="small muted ellip">${esc(d.note || '—')}</div></div><div class="amt">${num(debtLeft(d))}</div></button>`).join('')}</div>
  <div class="row"><button class="btn sec press" id="ad">${T('Добавить ещё', "Yana qo'shish", 'Add more')}</button><button class="btn sec press" id="da" style="width:auto;flex:0 0 auto;color:var(--exp)">${t('delete')}</button>${open.length > 1 ? `<button class="btn press" id="mg">${T('Объединить в одну', 'Bittaga birlashtirish', 'Merge into one')}</button>` : ''}</div>`, (sh, close) => {
    $$('[data-e]', sh).forEach(b => b.onclick = () => { close(); setTimeout(() => debtSheet(b.dataset.e), 300); });
    $('#ad', sh).onclick = () => { close(); setTimeout(() => debtAddSheet(d0.direction, person), 300); };
    $('#da', sh).onclick = () => { close(); setTimeout(() => confirmSheet(T('Удалить все записи по этому человеку?', 'Bu odam bo‘yicha barcha yozuvlar o‘chirilsinmi?', 'Delete all entries for this person?'), t('delete'), async () => { try { for (const d of arr.filter(x => !(x.shared_id && x.confirm === 'confirmed'))) await deleteDebtFully(d); toast(t('deleted')); } catch (e) { toast(String(e.message || e)); } await refresh(true); }), 300); };
    const mg = $('#mg', sh); if (mg) mg.onclick = () => { close(); setTimeout(() => confirmSheet(T('Объединить записи в одну? Платежи сохранятся.', 'Yozuvlar birlashtirilsinmi? To‘lovlar saqlanadi.', 'Merge these entries into one? Payments are kept.'), T('Объединить', 'Birlashtirish', 'Merge'), () => mergeDebts(open.map(x => x.id)), false), 300); };
  });
}
async function mergeDebts(ids) {
  const arr = ids.map(id => S.debts.find(x => x.id === id)).filter(Boolean).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))); if (arr.length < 2) return; const t0 = arr[0];
  try {
    for (const d of arr.slice(1)) for (const p of S.dpays.filter(x => x.debt_id === d.id)) await API().update('debt_payments', p.id, { debt_id: t0.id });
    await API().update('debts', t0.id, { amount: arr.reduce((s, d) => s + +d.amount, 0), note: [...new Set(arr.map(d => d.note).filter(Boolean))].join(' · ') || null });
    for (const d of arr.slice(1)) await API().remove('debts', d.id);
    toast(T('Записи объединены', 'Yozuvlar birlashtirildi', 'Entries merged'));
  } catch (e) { toast(String(e.message || e)); } await refresh(true);
}
function dupPairs() { const out = []; for (let i = 0; i < S.people.length; i++) for (let j = i + 1; j < S.people.length; j++) if (sameName(S.people[i].name, S.people[j].name)) out.push([S.people[i], S.people[j]]); return out; }
async function mergePeopleCore(a, b) {
  for (const d of S.debts.filter(x => x.person_id === b.id)) await API().update('debts', d.id, { person_id: a.id, person: a.name });
  for (const m of S.gm.filter(x => x.person_id === b.id)) { await API().delWhere('group_members', { group_id: m.group_id, person_id: b.id }); if (!S.gm.some(x => x.group_id === m.group_id && x.person_id === a.id)) await API().insert('group_members', { group_id: m.group_id, person_id: a.id }); }
  if (!a.contact && b.contact) await API().update('people', a.id, { contact: b.contact });
  await API().remove('people', b.id);
}
async function mergePeople(a, b) {
  try { await mergePeopleCore(a, b); toast(T('Контакты объединены', 'Kontaktlar birlashtirildi', 'Contacts merged')); } catch (e) { toast(String(e.message || e)); } await refresh(true);
}
/* the same person written in different scripts is merged automatically (older record wins) */
async function autoMergePeople() {
  if (S._merging || S.demo || (S._mergeTry || 0) > 3) return false; const pairs = dupPairs(); if (!pairs.length) return false;
  S._merging = true; S._mergeTry = (S._mergeTry || 0) + 1; const gone = new Set();
  try {
    for (let [a, b] of pairs) {
      if (gone.has(a.id) || gone.has(b.id)) continue;
      if (b.friend_user_id && !a.friend_user_id) [a, b] = [b, a]; else if (!(a.friend_user_id && !b.friend_user_id) && String(b.created_at) < String(a.created_at)) [a, b] = [b, a];
      await mergePeopleCore(a, b); gone.add(b.id);
    }
  } catch (e) { console.error(e); }
  S._merging = false; return true;
}

/* ===== People & groups page ===== */
const PPL = { el: null, tab: 'people' };
function openPeople(tab) { if (tab) PPL.tab = tab; if (!PPL.el) { PPL.el = el('div', 'spage'); document.body.append(PPL.el); requestAnimationFrame(() => requestAnimationFrame(() => PPL.el && PPL.el.classList.add('show'))); } drawPeople(); }
function closePeople() { const e = PPL.el; if (!e) return; PPL.el = null; e.classList.remove('show'); setTimeout(() => e.remove(), 400); }
function netWith(p) { let o = 0; for (const d of S.debts) if (d.person_id === p.id && d.status === 'open' && debtCounts(d)) o += (d.direction === 'owed' ? 1 : -1) * debtLeft(d); return o; }
function drawPeople() {
  if (!PPL.el) return; const st = PPL.el.scrollTop, tab = PPL.tab; let body = '';
  if (tab === 'people') {
    const code = S.profile.friend_code;
    body += S.demo ? `<div class="glass card small muted">${T('В демо-режиме друзья из приложения недоступны, но контакты и группы работают.', 'Demo rejimida do‘stlar mavjud emas, kontaktlar va guruhlar ishlaydi.', 'App friends are unavailable in demo, but contacts and groups work.')}</div>` : `
    <div class="glass card"><div class="small muted">${T('Ваш код друга', 'Sizning do‘st kodingiz', 'Your friend code')}</div><div class="row" style="margin:6px 0 10px"><b style="font-size:26px;letter-spacing:3px" class="grow">${esc(code || '—')}</b><button class="chip press" data-sharecode>${T('Поделиться', 'Ulashish', 'Share')}</button></div>
      <div class="row"><input class="inp" id="fc" placeholder="${T('Код друга или @username', 'Do‘st kodi yoki @username', 'Friend code or @username')}" style="flex:1"><button class="btn sm press" data-addf>${T('Добавить', "Qo'shish", 'Add')}</button></div><div class="small muted" style="margin-top:8px">${T('Друг должен войти в Finik через Telegram. Долги между друзьями видны у обоих и требуют подтверждения.', 'Do‘st Finikga Telegram orqali kirgan bo‘lishi kerak. Qarzlar ikkalangizda ko‘rinadi.', 'Your friend must sign in to Finik with Telegram. Debts between friends show on both sides and need confirmation.')}</div></div>`;
    for (const f of friendReqIn()) body += `<div class="glass card row"><div class="grow"><div style="font-weight:650">${esc(f.name || f.tg_username || 'Friend')}</div><div class="small muted">${T('хочет добавить вас в друзья', 'do‘st bo‘lishni xohlaydi', 'wants to be your friend')}</div></div><button class="btn red sm press" data-fr="${f.id}" data-acc="0">✕</button><button class="btn green sm press" data-fr="${f.id}" data-acc="1">${T('Принять', 'Qabul', 'Accept')}</button></div>`;
    const outg = S.friends.filter(f => f.status === 'pending' && !f.incoming);
    if (outg.length) body += `<div class="small muted" style="margin:0 8px 8px">${T('Ждут ответа', 'Javob kutilmoqda', 'Awaiting reply')}: ${outg.map(f => esc(f.name || f.tg_username)).join(', ')}</div>`;
    for (const [a, b] of dupPairs()) body += `<div class="glass card"><div style="font-weight:650">${T('Похоже, это один человек', 'Bu bir odamga o‘xshaydi', 'These look like the same person')}: ${esc(a.name)} / ${esc(b.name)}</div><button class="btn sm press" style="margin-top:8px" data-mp="${a.id},${b.id}">${T('Объединить', 'Birlashtirish', 'Merge')}</button></div>`;
    body += `<h2>${T('Люди', 'Odamlar', 'People')}<button data-newp>+ ${T('Контакт', 'Kontakt', 'Contact')}</button></h2>`;
    body += S.people.length ? `<div class="glass list">${[...S.people].sort((a, b) => (isFriend(b) - isFriend(a)) || a.name.localeCompare(b.name)).map(p => { const n = netWith(p); return `<button class="item press" data-pe="${p.id}" style="width:100%;text-align:left"><div class="emo" style="${isFriend(p) ? 'background:var(--acc-soft);color:var(--inc)' : ''}">${esc(p.name[0].toUpperCase())}</div><div class="grow"><div style="font-weight:650">${esc(p.name)}${isFriend(p) ? ` <span class="badge ok">${T('друг', 'do‘st', 'friend')}</span>` : ''}</div><div class="small muted ellip">${esc(p.contact || '')}</div></div>${n ? `<div class="amt ${n > 0 ? 'inc' : 'exp'}">${n > 0 ? '+' : '−'}${num(Math.abs(n))}</div>` : ''}</button>`; }).join('')}</div>` : `<div class="empty">${T('Пока никого. Люди сохраняются сами, когда вы записываете долг.', 'Hozircha hech kim yo‘q.', 'Nobody yet. People are saved automatically when you add a debt.')}</div>`;
  } else {
    body += `<h2>${T('Группы', 'Guruhlar', 'Groups')}<button data-newg>+ ${T('Группа', 'Guruh', 'Group')}</button></h2>`;
    body += S.groups.length ? `<div class="glass list">${S.groups.map(g => { const m = groupMembers(g); return `<button class="item press" data-gr="${g.id}" style="width:100%;text-align:left"><div class="emo">${IC.users}</div><div class="grow"><div style="font-weight:650">${esc(g.name)}</div><div class="small muted ellip">${m.map(p => esc(p.name)).join(', ') || T('нет участников', 'ishtirokchilar yo‘q', 'no members')}</div></div><span class="ch">${IC.chev}</span></button>`; }).join('')}</div>` : `<div class="empty">${T('Создайте группу из друзей и контактов, чтобы делить счета одним словом: «поделить 300 тысяч на группу».', 'Guruh yarating — hisobni bir so‘z bilan bo‘lasiz.', 'Create a group of friends and contacts to split bills with one phrase: “split 300k across the group”.')}</div>`;
    body += `<button class="btn sec press" style="margin-top:12px" data-split2>${T('Разделить счёт', 'Hisobni bo‘lish', 'Split a bill')}</button>`;
  }
  PPL.el.innerHTML = `<div class="shead"><button data-back>${IC.back}${T('Назад', 'Orqaga', 'Back')}</button></div><h1 style="margin-top:0">${T('Друзья и группы', "Do'stlar va guruhlar", 'Friends & groups')}</h1><div class="seg"><button data-pt="people" class="${tab === 'people' ? 'on' : ''}">${T('Люди', 'Odamlar', 'People')}</button><button data-pt="groups" class="${tab === 'groups' ? 'on' : ''}">${T('Группы', 'Guruhlar', 'Groups')}</button></div>${body}`;
  PPL.el.scrollTop = st; const E = PPL.el;
  $('[data-back]', E).onclick = closePeople; $$('[data-pt]', E).forEach(b => b.onclick = () => { PPL.tab = b.dataset.pt; drawPeople(); });
  $$('[data-pe]', E).forEach(b => b.onclick = () => personSheet(b.dataset.pe)); $$('[data-gr]', E).forEach(b => b.onclick = () => groupSheet(b.dataset.gr));
  $$('[data-mp]', E).forEach(b => b.onclick = () => { const [x, y] = b.dataset.mp.split(',').map(id => S.people.find(q => q.id === id)); mergePeople(x, y); });
  const np = $('[data-newp]', E); if (np) np.onclick = () => personSheet(null); const ng = $('[data-newg]', E); if (ng) ng.onclick = () => groupSheet(null);
  const s2 = $('[data-split2]', E); if (s2) s2.onclick = () => splitSheet();
  const sc = $('[data-sharecode]', E); if (sc) sc.onclick = () => { const txt = T('Добавь меня в Finik, мой код: ', 'Meni Finikda qo‘sh, kodim: ', 'Add me in Finik, my code: ') + S.profile.friend_code; if (window.Android?.shareText) Android.shareText('Finik', txt); else copyText(txt); };
  const af = $('[data-addf]', E); if (af) af.onclick = async () => {
    const v = $('#fc', E).value.trim(); if (!v) return;
    try {
      const r = await API().rpc('friend_add', { p_code: v });
      const m = { not_found: T('Не найден. Проверьте код или @username; человек должен войти в Finik через Telegram.', 'Topilmadi.', 'Not found. Check the code or @username; they must sign in to Finik with Telegram.'), self: T('Это вы', 'Bu siz', 'That is you'), exists: T('Уже в друзьях', 'Allaqachon do‘st', 'Already friends'), already_sent: T('Запрос уже отправлен', 'So‘rov yuborilgan', 'Request already sent') };
      if (r.error) return toast(m[r.error] || r.error); toast(r.status === 'accepted' ? T('Теперь вы друзья', 'Endi do‘stsiz', 'You are friends now') : T('Запрос отправлен', 'So‘rov yuborildi', 'Request sent')); await refresh(true);
    } catch (e) { toast(String(e.message || e)); }
  };
  $$('[data-fr]', E).forEach(b => b.onclick = async () => { try { await API().rpc('friend_respond', { p_id: b.dataset.fr, p_accept: b.dataset.acc === '1' }); } catch (e) { toast(String(e.message || e)); } await refresh(true); });
}
function personSheet(id) {
  const p = id ? S.people.find(x => x.id === id) : { name: '', contact: '' }; if (!p) return;
  const mine = id ? S.debts.filter(d => d.person_id === id && d.status === 'open' && debtCounts(d)) : [];
  sheet(`<h3>${id ? esc(p.name) : T('Новый контакт', 'Yangi kontakt', 'New contact')}${isFriend(p) ? ` <span class="badge ok">${T('друг', 'do‘st', 'friend')}</span>` : ''}</h3>
  <div class="field"><label>${T('Имя', 'Ism', 'Name')}</label><input class="inp" id="n" value="${esc(p.name)}"></div>
  <div class="field"><label>${T('Контакт', 'Kontakt', 'Contact')}</label><input class="inp" id="c" placeholder="${T('Телефон или @username', 'Telefon yoki @username', 'Phone or @username')}" value="${esc(p.contact || '')}"></div>
  ${mine.length ? `<div class="glass list" style="margin-bottom:12px">${mine.map(d => `<div class="item"><div class="grow"><div style="font-weight:600">${d.direction === 'owed' ? T('должен(на) мне', 'menga qarz', 'owes me') : T('я должен', 'men qarzdorman', 'I owe')}</div><div class="small muted">${esc(d.note || '')}</div></div><div class="amt ${d.direction === 'owed' ? 'inc' : 'exp'}">${num(debtLeft(d))}</div></div>`).join('')}</div>` : ''}
  ${id ? `<div class="row" style="margin-bottom:10px"><button class="btn sec sm press grow" id="d1">${T('Он должен мне', 'U menga qarz', 'Owes me')}</button><button class="btn sec sm press grow" id="d2">${T('Я должен ему', 'Men unga qarzman', 'I owe')}</button></div>` : ''}
  <div class="row">${id ? `<button class="btn red press" id="dl" style="width:auto;flex:0 0 auto">${IC.trash.replace('<svg', '<svg style="width:20px;height:20px;stroke:#fff;fill:none;stroke-width:2"')}</button>` : ''}<button class="btn press" id="sv">${t('save')}</button></div>`, (sh, close) => {
    $('#sv', sh).onclick = async () => { const n = $('#n', sh).value.trim(); if (!n) return; const row = { name: n, contact: $('#c', sh).value.trim() || null }; try { if (id) await API().update('people', id, row); else await API().insert('people', row); } catch (e) { return toast(String(e.message || e)); } close(); await refresh(true); };
    if (id) {
      $('#d1', sh).onclick = () => { close(); setTimeout(() => debtAddSheet('owed', p), 300); }; $('#d2', sh).onclick = () => { close(); setTimeout(() => debtAddSheet('owe', p), 300); };
      $('#dl', sh).onclick = () => { close(); setTimeout(() => confirmSheet(T('Удалить контакт? Долги останутся.', 'Kontakt o‘chirilsinmi? Qarzlar qoladi.', 'Delete contact? Debts stay.'), t('delete'), async () => { await API().remove('people', id); await refresh(true); }), 300); };
    }
  });
}
function groupSheet(id) {
  const g = id ? S.groups.find(x => x.id === id) : { name: '' }; if (!g) return; const ids = new Set(id ? groupMembers(g).map(p => p.id) : []);
  sheet(`<h3>${id ? T('Группа', 'Guruh', 'Group') : T('Новая группа', 'Yangi guruh', 'New group')}</h3><div class="field"><label>${T('Название', 'Nomi', 'Name')}</label><input class="inp" id="n" value="${esc(g.name)}" placeholder="${T('Например: Поездка', 'Masalan: Sayohat', 'e.g. Trip')}"></div>
  <div class="small muted" style="margin:0 4px 6px;font-weight:700;text-transform:uppercase">${T('Участники', 'Ishtirokchilar', 'Members')}</div><div class="chips" id="mm" style="flex-wrap:wrap;overflow:visible"></div>
  <div class="row" style="margin:6px 0 12px"><input class="inp" id="np" placeholder="${T('Новый человек: имя', 'Yangi odam: ism', 'New person: name')}"><button class="btn sec sm press" id="ap">+</button></div>
  <div class="row">${id ? `<button class="btn red press" id="dl" style="width:auto;flex:0 0 auto">${t('delete')}</button><button class="btn sec press" id="sp">${T('Разделить', 'Bo‘lish', 'Split')}</button>` : ''}<button class="btn press" id="sv">${t('save')}</button></div>`, (sh, close) => {
    const draw = () => { $('#mm', sh).innerHTML = S.people.length ? S.people.map(p => `<button class="chip ${ids.has(p.id) ? 'on' : ''}" data-m="${p.id}">${esc(p.name)}</button>`).join('') : `<span class="small muted">${T('Добавьте людей ниже', 'Pastda odam qo‘shing', 'Add people below')}</span>`; $$('[data-m]', sh).forEach(b => b.onclick = () => { ids.has(b.dataset.m) ? ids.delete(b.dataset.m) : ids.add(b.dataset.m); draw(); }); };
    draw();
    $('#ap', sh).onclick = async () => { const n = $('#np', sh).value.trim(); if (!n) return; const p = await ensurePersonC(n); ids.add(p.id); $('#np', sh).value = ''; draw(); };
    $('#sv', sh).onclick = async () => {
      const n = $('#n', sh).value.trim(); if (!n) return $('#n', sh).focus();
      try {
        let gid = id; if (id) await API().update('groups', id, { name: n }); else gid = (await API().insert('groups', { name: n })).id;
        const cur_ = new Set(id ? groupMembers(g).map(p => p.id) : []);
        for (const pid of ids) if (!cur_.has(pid)) await API().insert('group_members', { group_id: gid, person_id: pid });
        for (const pid of cur_) if (!ids.has(pid)) await API().delWhere('group_members', { group_id: gid, person_id: pid });
      } catch (e) { return toast(String(e.message || e)); } close(); toast(t('saved')); await refresh(true);
    };
    if (id) {
      $('#sp', sh).onclick = () => { close(); setTimeout(() => splitSheet({ group: g }), 300); };
      $('#dl', sh).onclick = () => { close(); setTimeout(() => confirmSheet(T('Удалить группу?', 'Guruh o‘chirilsinmi?', 'Delete group?'), t('delete'), async () => { await API().remove('groups', id); await refresh(true); }), 300); };
    }
  });
}

/* ===== split a bill ===== */
function splitSheet(opts = {}) {
  const sel = new Set(opts.group ? groupMembers(opts.group).map(p => p.id) : []); let me = true, payer = 'me'; const extras = {};
  sheet(`<h3>${T('Разделить счёт', 'Hisobni bo‘lish', 'Split a bill')}</h3>
  <input class="amount" id="tt" inputmode="numeric" placeholder="0"><div class="small muted" style="text-align:center;margin:-4px 0 10px">${esc(cur())}</div>
  <div class="field"><input class="inp" id="pp" placeholder="${T('За что (необязательно)', 'Nima uchun (ixtiyoriy)', 'What for (optional)')}"></div>
  ${S.groups.length ? `<div class="chips" id="gc">${S.groups.map(g => `<button class="chip" data-g="${g.id}">${esc(g.name)}</button>`).join('')}</div>` : ''}
  <div class="chips" id="pc" style="flex-wrap:wrap;overflow:visible"></div>
  <div class="row" style="margin:6px 0"><input class="inp" id="np" placeholder="${T('Новый человек: имя', 'Yangi odam: ism', 'New person: name')}"><button class="btn sec sm press" id="ap">+</button></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Я тоже участвую', 'Men ham ishtirok etaman', 'I am included')}</div><button class="switch on" id="me"></button></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Кто заплатил', "Kim to'lagan", 'Who paid')}</div><select class="inp" id="py" style="width:auto;padding:8px 12px"></select></div>
  <div id="rows" style="margin-top:8px"></div><div class="small" id="sum" style="margin:8px 4px;font-weight:700"></div>
  <div class="setrow"><div class="grow" style="font-weight:600">${T('Записать долги', 'Qarzlarni yozish', 'Record debts')}<div class="small muted">${T('Каждому — его доля; друзьям из приложения уйдёт на подтверждение', 'Har kimga o‘z ulushi', 'Each person gets their share; app friends get a confirmation request')}</div></div><button class="switch on" id="cd"></button></div>
  <button class="btn press" style="margin-top:14px" id="go">${T('Разделить', 'Bo‘lish', 'Split')}</button>`, (sh, close) => {
    const parts = () => { const l = []; if (me) l.push({ id: 'me', name: T('Я', 'Men', 'Me'), person: null }); for (const p of S.people) if (sel.has(p.id)) l.push({ id: p.id, name: p.name, person: p }); return l; };
    const total = () => +$('#tt', sh).value.replace(/\s/g, '') || 0;
    const calc_ = () => { const l = parts(); if (!l.length || !(total() > 0)) return { l, sh: null }; try { return { l, sh: splitShares(total(), l.map(x => extras[x.id])) }; } catch (e) { return { l, sh: null, err: String(e.message) }; } };
    const upd = () => {
      const { l, sh: s, err } = calc_(); l.forEach((x, i) => { const n = $(`[data-sh="${x.id}"]`, sh); if (n) n.textContent = s ? num2(s[i]) : '—'; });
      const sm = $('#sum', sh); if (err === 'extras') { sm.textContent = T('Добавки больше суммы', 'Qo‘shimchalar summadan katta', 'Extras exceed the total'); sm.style.color = 'var(--exp)'; }
      else if (s) { const sum = s.reduce((a, b) => a + b, 0); sm.textContent = `${T('Итого', 'Jami', 'Total')}: ${num2(sum)} = ${num2(total())} ✓`; sm.style.color = 'var(--inc)'; } else { sm.textContent = ''; }
    };
    const num2 = n => DEC() ? n.toFixed(2) : num(n);
    const drawRows = () => {
      $('#pc', sh).innerHTML = S.people.map(p => `<button class="chip ${sel.has(p.id) ? 'on' : ''}" data-s="${p.id}">${esc(p.name)}</button>`).join('');
      $$('[data-s]', sh).forEach(b => b.onclick = () => { sel.has(b.dataset.s) ? sel.delete(b.dataset.s) : sel.add(b.dataset.s); drawRows(); });
      const l = parts();
      $('#rows', sh).innerHTML = l.length ? `<div class="glass list">${l.map(x => `<div class="item"><div class="grow" style="font-weight:600">${esc(x.name)}</div><input class="inp" data-ex="${x.id}" inputmode="numeric" placeholder="+0" value="${extras[x.id] ? fmtInput(extras[x.id]) : ''}" style="width:90px;padding:8px 10px;text-align:right"><div class="amt" style="min-width:90px;text-align:right" data-sh="${x.id}">—</div></div>`).join('')}</div><div class="small muted" style="margin:6px 4px">${T('Поле «+» — добавить человеку сверху его доли; остаток делится поровну, итог всегда ровно равен сумме.', '«+» — shu odamga qo‘shimcha; qolgani teng bo‘linadi.', 'The “+” field adds an extra amount to that person; the rest is split equally and the total always matches exactly.')}</div>` : '';
      $$('[data-ex]', sh).forEach(i => i.oninput = () => { i.value = fmtInput(i.value); extras[i.dataset.ex] = +i.value.replace(/\s/g, '') || 0; upd(); });
      const py = $('#py', sh), cur_ = py.value || payer; py.innerHTML = `<option value="me">${T('Я', 'Men', 'Me')}</option>` + S.people.filter(p => sel.has(p.id)).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join(''); py.value = [...py.options].some(o => o.value === cur_) ? cur_ : 'me'; payer = py.value;
      $$('[data-g]', sh).forEach(b => b.classList.toggle('on', opts.group && opts.group.id === b.dataset.g)); upd();
    };
    const tt = $('#tt', sh); tt.oninput = () => { tt.value = fmtInput(tt.value); upd(); }; setTimeout(() => tt.focus(), 350);
    $$('[data-g]', sh).forEach(b => b.onclick = () => { const g = S.groups.find(x => x.id === b.dataset.g); opts.group = g; sel.clear(); groupMembers(g).forEach(p => sel.add(p.id)); drawRows(); });
    $('#me', sh).onclick = e => { me = !me; e.currentTarget.classList.toggle('on', me); drawRows(); }; $('#cd', sh).onclick = e => e.currentTarget.classList.toggle('on');
    $('#py', sh).onchange = e => { payer = e.target.value; };
    $('#ap', sh).onclick = async () => { const n = $('#np', sh).value.trim(); if (!n) return; const p = await ensurePersonC(n); sel.add(p.id); $('#np', sh).value = ''; drawRows(); };
    drawRows();
    $('#go', sh).onclick = async () => {
      const { l, sh: s, err } = calc_(); if (!s) { toast(err === 'extras' ? T('Добавки больше суммы', 'Qo‘shimchalar katta', 'Extras exceed the total') : T('Введите сумму и участников', 'Summa va ishtirokchilarni kiriting', 'Enter an amount and participants')); return; }
      if (l.length < 2 && !me) return; const purpose = $('#pp', sh).value.trim() || null, create = $('#cd', sh).classList.contains('on'), sid = (crypto.randomUUID ? crypto.randomUUID() : uid());
      try {
        if (create) {
          if (payer === 'me') {
            for (let i = 0; i < l.length; i++) if (l[i].person && s[i] > 0) await createDebtC({ direction: 'owed', person: l[i].person, amount: s[i], note: purpose, split: sid });
            await API().insert('transactions', { type: 'expense', amount: total(), category: 'other', note: (purpose || T('Общий счёт', 'Umumiy hisob', 'Shared bill')) + ' (' + T('заплатил я', 'men to‘ladim', 'I paid') + ')', occurred_on: todayIso(), source: 'app' });
          } else {
            const mi = l.findIndex(x => x.id === 'me'), pr = S.people.find(p => p.id === payer);
            if (mi >= 0 && pr && s[mi] > 0) await createDebtC({ direction: 'owe', person: pr, amount: s[mi], note: purpose, split: sid });
          }
        }
        close(); toast(T('Счёт разделён: ', 'Hisob bo‘lindi: ', 'Split: ') + l.map((x, i) => x.name + ' ' + num2(s[i])).join(', ')); await refresh(true);
      } catch (e) { toast(String(e.message || e)); }
    };
  });
}

/* ===== wiring ===== */
const _bind2 = bindView; bindView = function () { _bind2(); $$('[data-ppl]', $('#view')).forEach(b => b.onclick = () => openPeople('people')); };
const _refresh2 = refresh; refresh = async function (f) { let r = await _refresh2(f); if (await autoMergePeople()) { toast(T('Одинаковые контакты объединены', 'Bir xil kontaktlar birlashtirildi', 'Duplicate contacts merged')); r = await _refresh2(true); } if (PPL.el) drawPeople(); return r; };
const _back0 = window.__back; window.__back = () => { if ($('.lock')) return; if ($('.vo [data-x]')) return _back0(); if (S.sheetStack && S.sheetStack.length) return _back0(); if (PPL.el) { closePeople(); return; } _back0(); };
