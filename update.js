'use strict';
/* ===== in-app updates (Android): checks version.json on the site, downloads the APK, opens the installer ===== */
const UPD_BASE = 'https://sarvaralimovq.github.io/finik-app/';
let updOpen = false, lastUpdCheck = 0;
async function checkUpdate(manual) {
  if (!window.Android?.appVersion) { if (manual) toast(T('Автообновление работает в приложении для Android. Веб-версия обновляется сама.', 'Avto-yangilash Android ilovasida ishlaydi.', 'In-app updates work in the Android app. The web version updates itself.')); return; }
  try {
    lastUpdCheck = Date.now();
    const cur = JSON.parse(Android.appVersion());
    const r = await fetch(UPD_BASE + 'version.json?t=' + Date.now(), { cache: 'no-store' }); const v = await r.json();
    if (v.versionCode > cur.code) {
      const sk = store.get('updSkip', null);
      if (manual || !sk || sk.code !== v.versionCode || Date.now() - sk.ts > 12 * 3600e3) showUpdate(v, cur);
    } else if (manual) toast(T('У вас последняя версия', 'Sizda oxirgi versiya', 'You have the latest version') + ' ' + cur.name);
  } catch (e) { if (manual) toast(T('Не удалось проверить обновления', 'Yangilanishni tekshirib bo‘lmadi', 'Could not check for updates')); }
}
function showUpdate(v, cur) {
  if (updOpen) return; updOpen = true;
  sheet(`<h3>${T('Доступно обновление', 'Yangilanish mavjud', 'Update available')} ${esc(v.versionName)}</h3>
  <div class="small muted" style="margin-bottom:8px">${T('Ваша версия', 'Sizning versiyangiz', 'Your version')}: ${esc(cur.name)}</div>
  ${v.notes ? `<div style="white-space:pre-wrap;line-height:1.45;margin-bottom:14px">${esc(v.notes)}</div>` : ''}
  <div class="bar" id="ub" style="display:none;margin-bottom:8px"><i style="width:0"></i></div><div class="small muted" id="ut" style="margin:0 0 12px"></div>
  <div class="row"><button class="btn sec press" id="lt">${T('Позже', 'Keyinroq', 'Later')}</button><button class="btn press grow" id="go">${T('Обновить сейчас', 'Hozir yangilash', 'Update now')}</button></div>`, (sh, close) => {
    const bar = $('#ub i', sh), txt = $('#ut', sh), go = $('#go', sh);
    window.__upd = (pct, state) => {
      $('#ub', sh).style.display = 'block';
      if (state === 'download') { bar.style.width = pct + '%'; txt.textContent = T('Скачиваю… ', 'Yuklanmoqda… ', 'Downloading… ') + pct + '%'; }
      else if (state === 'install') { bar.style.width = '100%'; txt.textContent = T('Откроется установщик Android — нажмите «Обновить».', 'Android o‘rnatuvchisi ochiladi — «Yangilash»ni bosing.', 'The Android installer opens — tap “Update”.'); go.disabled = false; }
      else { txt.textContent = T('Не удалось скачать. Проверьте интернет и попробуйте ещё раз.', 'Yuklab bo‘lmadi. Qayta urinib ko‘ring.', 'Download failed. Check your connection and try again.'); go.disabled = false; }
    };
    go.onclick = () => {
      const r = Android.installUpdate(v.apk || 'Finik.apk');
      if (r === 'need_permission') { $('#ub', sh).style.display = 'none'; txt.textContent = T('Разрешите установку из Finik в открывшихся настройках и нажмите «Обновить сейчас» снова.', 'Sozlamalarda Finik uchun o‘rnatishga ruxsat bering va qayta bosing.', 'Allow installing from Finik in the settings that opened, then tap “Update now” again.'); return; }
      go.disabled = true; $('#ub', sh).style.display = 'block'; txt.textContent = T('Скачиваю…', 'Yuklanmoqda…', 'Downloading…');
    };
    $('#lt', sh).onclick = () => { store.set('updSkip', { code: v.versionCode, ts: Date.now() }); close(); };
    const iv = setInterval(() => { if (!document.body.contains(sh)) { clearInterval(iv); updOpen = false; } }, 300);
  });
}
const _enter3 = enterApp; enterApp = async function () { await _enter3(); setTimeout(() => checkUpdate(false), 5000); };
window.addEventListener('focus', () => { if (S.mode === 'app' && Date.now() - lastUpdCheck > 30 * 60e3) checkUpdate(false); });
setInterval(() => { if (S.mode === 'app') checkUpdate(false); }, 6 * 3600e3);
