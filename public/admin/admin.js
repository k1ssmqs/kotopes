// Котопес — адмін-панель: вхід, CRUD тварин, обробка заявок.
'use strict';

const $ = (id) => document.getElementById(id);
const STATUS = { available: 'Шукає дім', reserved: 'Заброньовано', adopted: 'Вже вдома' };
const REQ_TYPE = { adoption: 'Знайомство', foster: 'Тимчасова сім\'я', volunteer: 'Волонтерство', donation: 'Пожертва' };
const REQ_STATUS = { new: 'Нова', in_progress: 'В роботі', done: 'Завершена' };

const EDIT_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const TRASH_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
const EYE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';

let pets = [];
let requests = [];
let reqFilter = '';
let editingId = null;
let formPhotos = [];

// ---------- сповіщення та підтвердження ----------
let toastTimer;
function toast(msg, isError = false) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.toggle('error', isError);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

function confirmDialog(title, text) {
  const d = $('confirm-dialog');
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = text;
  d.returnValue = '';
  d.showModal();
  return new Promise((resolve) => d.addEventListener('close', () => resolve(d.returnValue === 'ok'), { once: true }));
}

// запит до API; якщо сесія закінчилась — повертаємо на екран входу
async function adminApi(url, options) {
  try {
    return await api(url, options);
  } catch (e) {
    if (/Потрібно увійти/.test(e.message)) showLogin();
    throw e;
  }
}

// ---------- вхід / вихід ----------
function logoHtml() { return logoLight().replace('href="index.html"', 'href="/admin/"'); }
$('login-logo').innerHTML = logoHtml();
$('admin-logo').innerHTML = logoHtml();

function showLogin() {
  $('app-view').hidden = true;
  $('login-view').hidden = false;
  $('login-form').elements.username.focus();
}

async function showApp() {
  $('login-view').hidden = true;
  $('app-view').hidden = false;
  route();
  await Promise.all([loadPets(), loadRequests(), loadStats()]);
}

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const err = f.querySelector('.form-error');
  err.hidden = true;
  if (!f.elements.username.value.trim() || !f.elements.password.value) {
    err.textContent = 'Введіть логін і пароль.'; err.hidden = false; return;
  }
  const btn = f.querySelector('[type=submit]');
  btn.disabled = true;
  try {
    await api('/api/admin/login', { method: 'POST', body: { username: f.elements.username.value, password: f.elements.password.value } });
    f.reset();
    await showApp();
  } catch (ex) {
    err.textContent = ex.message; err.hidden = false;
  } finally {
    btn.disabled = false;
  }
});

$('logout').addEventListener('click', async () => {
  await api('/api/admin/logout', { method: 'POST' }).catch(() => {});
  showLogin();
});

// ---------- навігація між розділами ----------
function route() {
  const view = location.hash === '#requests' ? 'requests' : 'pets';
  $('view-pets').hidden = view !== 'pets';
  $('view-requests').hidden = view !== 'requests';
  document.querySelectorAll('#admin-nav a').forEach((a) => {
    if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', route);

// ---------- статистика ----------
async function loadStats() {
  const s = await adminApi('/api/admin/stats');
  $('stats').innerHTML = `
    <div class="stat-card"><small>Усього тварин</small><b>${s.total}</b></div>
    <div class="stat-card accent"><small>Шукають дім</small><b>${s.available || 0}</b></div>
    <div class="stat-card pink"><small>Заброньовано</small><b>${s.reserved || 0}</b></div>
    <div class="stat-card"><small>Вже вдома</small><b>${s.adopted || 0}</b></div>
    <div class="stat-card ${s.new_requests ? 'pink' : ''}"><small>Нових заявок</small><b>${s.new_requests || 0}</b></div>
    <div class="stat-card"><small>Пожертви (перехід до банки)</small><b>${Number(s.donated).toLocaleString('uk-UA')} ₴</b></div>`;
  const nc = $('new-count');
  nc.textContent = s.new_requests || '';
  nc.hidden = !s.new_requests;
}

// ---------- тварини: список ----------
async function loadPets() {
  pets = await adminApi('/api/admin/pets');
  renderPets();
}

function renderPets() {
  const q = $('pet-q').value.trim().toLowerCase();
  const type = $('pet-type').value;
  const status = $('pet-status').value;
  const list = pets.filter((p) => (!type || p.type === type) && (!status || p.status === status) &&
    (!q || `${p.name} ${p.breed} ${p.species}`.toLowerCase().includes(q)));
  $('pets-body').innerHTML = list.length ? list.map((p) => {
    const c = petColors(p);
    const thumb = p.photos[0] ? `<img src="${esc(p.photos[0])}" alt="">` : Icons.paw(26, c.paw);
    return `<tr>
      <td><div class="pet-cell"><span class="pet-thumb" style="background:${c.bg}">${thumb}</span><div><b>${esc(p.name)}</b><span>${esc(p.breed || '—')}</span></div></div></td>
      <td>${esc(kindLabel(p))}</td>
      <td style="white-space:nowrap">${ageText(p.age_months)}</td>
      <td>${SEX[p.sex]}</td>
      <td>${formatDate(p.arrived)}</td>
      <td><span class="status status-${p.status}">${STATUS[p.status]}</span></td>
      <td><div class="actions">
        ${p.status !== 'adopted' ? `<a class="icon-btn" href="/pet.html?id=${p.id}" target="_blank" rel="noopener" aria-label="Переглянути анкету ${esc(p.name)} на сайті">${EYE_ICON}</a>` : ''}
        <button type="button" class="icon-btn" data-edit="${p.id}" aria-label="Редагувати ${esc(p.name)}">${EDIT_ICON}</button>
        <button type="button" class="icon-btn danger" data-delete="${p.id}" aria-label="Видалити ${esc(p.name)}">${TRASH_ICON}</button>
      </div></td></tr>`;
  }).join('') : '<tr><td colspan="7" class="muted" style="text-align:center;padding:32px">Нікого не знайдено</td></tr>';
}

['pet-q', 'pet-type', 'pet-status'].forEach((id) => $(id).addEventListener('input', renderPets));

$('pets-body').addEventListener('click', async (e) => {
  const edit = e.target.closest('[data-edit]');
  const del = e.target.closest('[data-delete]');
  if (edit) openPetForm(pets.find((p) => p.id === Number(edit.dataset.edit)));
  if (del) {
    const p = pets.find((x) => x.id === Number(del.dataset.delete));
    const ok = await confirmDialog(`Видалити анкету «${p.name}»?`,
      'Анкету та її фото буде видалено з бази назавжди. Якщо тварину просто забрали додому — краще змініть статус на «Вже вдома».');
    if (!ok) return;
    try {
      await adminApi(`/api/admin/pets/${p.id}`, { method: 'DELETE' });
      toast(`Анкету «${p.name}» видалено`);
      await Promise.all([loadPets(), loadStats()]);
    } catch (ex) { toast(ex.message, true); }
  }
});

// ---------- тварини: форма ----------
const dialog = $('pet-dialog');
const form = $('pet-form');

function openPetForm(p) {
  editingId = p ? p.id : null;
  form.reset();
  form.querySelector('.form-error').hidden = true;
  $('pet-dialog-title').textContent = p ? `Редагування: ${p.name}` : 'Нова тварина';
  const el = form.elements;
  if (p) {
    for (const k of ['name', 'type', 'breed', 'sex', 'size', 'status', 'short_desc', 'description']) el[k].value = p[k] ?? '';
    el.weight.value = p.weight ?? '';
    el.arrived.value = p.arrived || '';
    el.age_years.value = Math.floor(p.age_months / 12);
    el.age_m.value = p.age_months % 12;
    el.traits.value = p.traits.join(', ');
    for (const k of ['good_with_kids', 'good_with_cats', 'good_with_dogs', 'vaccinated', 'sterilized', 'chipped', 'dewormed']) el[k].checked = p[k];
    formPhotos = [...p.photos];
  } else {
    el.arrived.value = new Date().toISOString().slice(0, 10);
    el.dewormed.checked = true;
    formPhotos = [];
  }
  renderPhotos();
  dialog.showModal();
  el.name.focus();
}

$('add-pet').addEventListener('click', () => openPetForm(null));
dialog.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]') || e.target === dialog) dialog.close();
});

function renderPhotos() {
  $('photos').innerHTML = formPhotos.map((src, i) => `<div class="photo">
    <img src="${esc(src)}" alt="Фото ${i + 1}">
    ${i === 0 ? '<span class="pill main-label">Головне</span>' : ''}
    <div class="photo-tools">
      ${i > 0 ? `<button type="button" data-main="${i}" aria-label="Зробити фото ${i + 1} головним" title="Зробити головним">★</button>` : ''}
      <button type="button" data-remove="${i}" aria-label="Прибрати фото ${i + 1}" title="Прибрати">×</button>
    </div></div>`).join('');
  $('upload-label').hidden = formPhotos.length >= 4;
}

$('photos').addEventListener('click', (e) => {
  const rm = e.target.closest('[data-remove]');
  const main = e.target.closest('[data-main]');
  if (rm) formPhotos.splice(Number(rm.dataset.remove), 1);
  if (main) formPhotos.unshift(...formPhotos.splice(Number(main.dataset.main), 1));
  renderPhotos();
});

// зменшуємо фото в браузері до 1600 px, щоб не завантажувати великі файли
function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => reject(new Error(`Не вдалося прочитати файл «${file.name}»`));
    img.src = URL.createObjectURL(file);
  });
}

$('photo-input').addEventListener('change', async (e) => {
  const files = [...e.target.files].slice(0, 4 - formPhotos.length);
  e.target.value = '';
  for (const file of files) {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { toast(`«${file.name}»: підтримуються лише JPG, PNG, WEBP`, true); continue; }
    if (file.size > 15 * 1024 * 1024) { toast(`«${file.name}» завеликий`, true); continue; }
    try {
      const dataUrl = await resizeImage(file);
      const { url } = await adminApi('/api/admin/upload', { method: 'POST', body: { dataUrl } });
      formPhotos.push(url);
      renderPhotos();
    } catch (ex) { toast(ex.message, true); }
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const el = form.elements;
  const err = form.querySelector('.form-error');
  const years = Number(el.age_years.value) || 0;
  const months = Number(el.age_m.value) || 0;
  const body = {
    name: el.name.value, type: el.type.value, species: '',
    breed: el.breed.value, sex: el.sex.value, size: el.size.value, status: el.status.value,
    age_months: years * 12 + months, weight: el.weight.value, arrived: el.arrived.value,
    short_desc: el.short_desc.value, description: el.description.value,
    traits: el.traits.value.split(',').map((t) => t.trim()).filter(Boolean),
    photos: formPhotos
  };
  for (const k of ['good_with_kids', 'good_with_cats', 'good_with_dogs', 'vaccinated', 'sterilized', 'chipped', 'dewormed']) body[k] = el[k].checked;

  if (!body.name.trim()) { err.textContent = 'Вкажіть кличку.'; err.hidden = false; el.name.focus(); return; }
  if (!body.short_desc.trim()) { err.textContent = 'Додайте короткий опис для картки.'; err.hidden = false; el.short_desc.focus(); return; }

  const btn = form.querySelector('[type=submit]');
  btn.disabled = true;
  try {
    const saved = await adminApi(editingId ? `/api/admin/pets/${editingId}` : '/api/admin/pets', {
      method: editingId ? 'PUT' : 'POST', body });
    dialog.close();
    toast(editingId ? `Зміни для «${saved.name}» збережено` : `«${saved.name}» додано до каталогу`);
    await Promise.all([loadPets(), loadStats()]);
  } catch (ex) {
    err.textContent = ex.message; err.hidden = false;
    err.scrollIntoView({ block: 'nearest' });
  } finally {
    btn.disabled = false;
  }
});

// ---------- заявки ----------
async function loadRequests() {
  requests = await adminApi('/api/admin/requests');
  renderRequests();
}

function fmtDateTime(s) {
  const d = new Date(s.replace(' ', 'T') + 'Z');
  return d.toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function renderRequests() {
  const list = requests.filter((r) => !reqFilter || r.status === reqFilter);
  $('req-body').innerHTML = list.length ? list.map((r) => {
    const who = r.type === 'donation' ? '<span class="muted">Анонімно</span>' : `<b>${esc(r.name)}</b><br><a href="tel:${esc(r.phone.replace(/[^\d+]/g, ''))}">${esc(r.phone)}</a>`;
    const details = [
      r.type === 'adoption' ? (r.pet_id ? `Тварина: <a href="/pet.html?id=${r.pet_id}" target="_blank" rel="noopener"><b>${esc(r.pet_name)}</b></a>` : 'Тварина: <i>анкету видалено</i>') : '',
      r.amount ? `<b>${Number(r.amount).toLocaleString('uk-UA')} ₴</b>` : '',
      r.option ? esc(r.option) : '',
      r.message ? `<div class="msg">«${esc(r.message)}»</div>` : ''
    ].filter(Boolean).join(' · ');
    return `<tr>
      <td style="white-space:nowrap">${fmtDateTime(r.created_at)}</td>
      <td><span class="type-badge type-${r.type}">${REQ_TYPE[r.type]}</span></td>
      <td>${who}</td>
      <td class="req-details">${details || '—'}</td>
      <td><label class="sr-only" for="st-${r.id}">Статус заявки</label>
        <select class="status-select ${r.status}" id="st-${r.id}" data-status="${r.id}">
          ${Object.entries(REQ_STATUS).map(([k, v]) => `<option value="${k}"${k === r.status ? ' selected' : ''}>${v}</option>`).join('')}
        </select></td>
      <td><div class="actions"><button type="button" class="icon-btn danger" data-del-req="${r.id}" aria-label="Видалити заявку">${TRASH_ICON}</button></div></td>
    </tr>`;
  }).join('') : '<tr><td colspan="6" class="muted" style="text-align:center;padding:32px">Заявок немає</td></tr>';
}

$('req-filter').addEventListener('click', (e) => {
  const c = e.target.closest('[data-f]');
  if (!c) return;
  reqFilter = c.dataset.f;
  e.currentTarget.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b === c));
  renderRequests();
});

$('req-body').addEventListener('change', async (e) => {
  const sel = e.target.closest('[data-status]');
  if (!sel) return;
  try {
    await adminApi(`/api/admin/requests/${sel.dataset.status}`, { method: 'PATCH', body: { status: sel.value } });
    requests.find((r) => r.id === Number(sel.dataset.status)).status = sel.value;
    sel.className = `status-select ${sel.value}`;
    toast('Статус заявки оновлено');
    loadStats();
  } catch (ex) { toast(ex.message, true); }
});

$('req-body').addEventListener('click', async (e) => {
  const del = e.target.closest('[data-del-req]');
  if (!del) return;
  if (!(await confirmDialog('Видалити заявку?', 'Заявку буде видалено з бази назавжди.'))) return;
  try {
    await adminApi(`/api/admin/requests/${del.dataset.delReq}`, { method: 'DELETE' });
    toast('Заявку видалено');
    await Promise.all([loadRequests(), loadStats()]);
  } catch (ex) { toast(ex.message, true); }
});

// ---------- старт ----------
api('/api/admin/me').then((me) => (me.username ? showApp() : showLogin())).catch(showLogin);
