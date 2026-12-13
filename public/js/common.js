// Котопес — спільні функції для всіх сторінок сайту.
'use strict';

// ---------- іконки ----------
const Icons = {
  paw: (size, color, attrs = '') => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" ${attrs} aria-hidden="true"><ellipse cx="32" cy="44" rx="11" ry="9" fill="${color}"/><circle cx="16" cy="30" r="6" fill="${color}"/><circle cx="26" cy="19" r="6" fill="${color}"/><circle cx="38" cy="19" r="6" fill="${color}"/><circle cx="48" cy="30" r="6" fill="${color}"/></svg>`,
  house: (size, house, paw, label) => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><path d="M10 29 L32 10 L54 29 V51 a5 5 0 0 1 -5 5 H15 a5 5 0 0 1 -5 -5 Z" fill="${house}"/><ellipse cx="32" cy="44" rx="7.5" ry="6.2" fill="${paw}"/><circle cx="23.5" cy="35" r="3.2" fill="${paw}"/><circle cx="28.8" cy="30" r="3.2" fill="${paw}"/><circle cx="35.2" cy="30" r="3.2" fill="${paw}"/><circle cx="40.5" cy="35" r="3.2" fill="${paw}"/></svg>`,
  heart: (size, stroke = '#A85A62') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
  check: (size, color = '#4E7A3A') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  cross: (size, color = '#4A5E44') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`
};

function wordmark(ink, accent, accentDark) {
  return `<span class="wordmark" style="color:${ink}"><span>к</span><svg viewBox="0 0 34 40" style="width:.66em;height:.78em" aria-hidden="true"><path d="M5 18 L6 3 L14 11 Z" fill="${ink}"/><path d="M20 11 L28 3 L29 18 Z" fill="${ink}"/><circle cx="17" cy="26" r="10.5" fill="none" stroke="${ink}" stroke-width="6.5"/></svg><span>т</span><svg viewBox="0 0 38 40" style="width:.74em;height:.78em" aria-hidden="true"><ellipse cx="6" cy="22" rx="4" ry="9" transform="rotate(15 6 22)" fill="${accentDark}"/><ellipse cx="32" cy="22" rx="4" ry="9" transform="rotate(-15 32 22)" fill="${accentDark}"/><circle cx="19" cy="26" r="10.5" fill="none" stroke="${accent}" stroke-width="6.5"/></svg><span style="color:${accent}">пес</span></span>`;
}

function logoLight() {
  return `<a href="index.html" class="logo" aria-label="Котопес — на головну">${Icons.house(40, '#24391F', '#F4C9D1')}${wordmark('#24391F', '#C27077', '#A85A62')}</a>`;
}
function logoDark() {
  return `<a href="index.html" class="logo" aria-label="Котопес — на головну">${Icons.house(40, '#A9C98F', '#24391F')}${wordmark('#EEF4E6', '#F4C9D1', '#E39BA6')}</a>`;
}

// ---------- шапка та підвал ----------
function renderHeader(active) {
  const items = [
    ['home', 'index.html', 'Головна'],
    ['pets', 'animals.html', 'Тварини'],
    ['adopt', 'index.html#adopt', 'Як взяти'],
    ['help', 'help.html', 'Як допомогти'],
    ['contacts', 'index.html#contacts', 'Контакти'],
    ['favs', 'favorites.html', `<span class="nav-fav">${Icons.heart(16)}Вподобані<span class="nav-count" data-fav-count hidden></span></span>`]
  ];
  const el = document.getElementById('site-header');
  el.className = 'site-header';
  el.innerHTML = `<div class="wrap">${logoLight()}
    <nav class="main-nav" aria-label="Головне меню">${items.map(([k, href, label]) =>
      `<a href="${href}"${k === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <a href="help.html" class="btn btn-rose">Допомогти притулку</a></div>`;
  updateFavCount();
  // поріг з «гістерезисом», щоб шапка не блимала, коли її висота змінюється
  const onScroll = () => {
    if (window.scrollY > 80) el.classList.add('scrolled');
    else if (window.scrollY < 20) el.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function updateFavCount() {
  const n = Favs.all().length;
  document.querySelectorAll('[data-fav-count]').forEach((el) => {
    el.textContent = n;
    el.hidden = n === 0;
    el.setAttribute('aria-label', `(${n})`);
  });
}
document.addEventListener('favs-changed', updateFavCount);

function renderFooter() {
  const el = document.getElementById('site-footer');
  el.className = 'site-footer';
  el.innerHTML = `<div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">${logoDark()}<p>Допомагаємо тваринам знайти дім з любов'ю.</p></div>
      <div class="footer-cols">
        <div><b>Притулок</b><a href="index.html">Про нас</a><a href="animals.html">Наші тварини</a><a href="favorites.html">Вподобані</a></div>
        <div><b>Допомога</b><a href="index.html#adopt">Взяти тварину</a><a href="help.html#volunteer">Волонтерство</a><a href="index.html#donate">Пожертвувати</a></div>
        <div><b>Контакти</b><a href="tel:+380969990296">+380 96 999 02 96</a><a href="mailto:lumizu@gmail.com">lumizu@gmail.com</a><span>м. Львів, вул. Драгоманова, 50</span></div>
      </div>
    </div>
    <div class="footer-bottom"><span>© 2026 Котопес. Усі права захищено.</span><a href="/admin/">Вхід для персоналу</a></div>
  </div>`;
}

// ---------- утиліти ----------
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function api(url, options = {}) {
  const opts = { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } };
  if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Сталася помилка. Спробуйте ще раз.');
  return data;
}

function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

function ageText(months) {
  if (months < 12) return `${months} ${plural(months, 'місяць', 'місяці', 'місяців')}`;
  const y = Math.floor(months / 12), m = months % 12;
  if (m >= 6 && y < 3) return `${y},5 року`;
  return `${y} ${plural(y, 'рік', 'роки', 'років')}`;
}

function kindLabel(p) {
  if (p.type === 'dog') return p.age_months < 12 ? 'Цуценя' : 'Собака';
  return p.age_months < 12 ? 'Кошеня' : (p.sex === 'f' ? 'Кішка' : 'Кіт');
}

const SEX = { m: 'Хлопчик', f: 'Дівчинка' };
const SIZE = { small: 'Малий', medium: 'Середній', large: 'Великий' };
const SIZE_F = { small: 'Мала', medium: 'Середня', large: 'Велика' };

function sizeLabel(p) { return (p.sex === 'f' ? SIZE_F : SIZE)[p.size]; }

// кольори плейсхолдера (як у макеті): собаки — зелені, коти — рожеві, інші — пісочні
function petColors(p) {
  if (p.type === 'cat') return { bg: '#F4C9D1', paw: '#C27077' };
  return { bg: p.id % 2 ? '#EEF4E6' : '#C9DDB5', paw: '#4E7A3A' };
}

function formatDate(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

// ---------- улюблені (зберігаються в браузері) ----------
const Favs = {
  key: 'kotopes:favs',
  all() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  has(id) { return this.all().includes(id); },
  toggle(id) {
    const list = this.all();
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    localStorage.setItem(this.key, JSON.stringify(list));
    return i < 0;
  }
};

function favButton(p, large = false) {
  const on = Favs.has(p.id);
  return `<button type="button" class="fav-btn${large ? ' fav-btn-lg' : ''}" data-fav="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Прибрати з улюблених' : 'Додати в улюблені'}: ${esc(p.name)}">${Icons.heart(large ? 22 : 18)}</button>`;
}

// делегований обробник для всіх кнопок-сердечок
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-fav]');
  if (!btn) return;
  const id = Number(btn.dataset.fav);
  const on = Favs.toggle(id);
  document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => {
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^[^:]+/, on ? 'Прибрати з улюблених' : 'Додати в улюблені'));
  });
  document.dispatchEvent(new CustomEvent('favs-changed'));
});

// ---------- картки ----------
function petMedia(p, pawSize) {
  const c = petColors(p);
  const img = p.photos && p.photos[0] ? `<img src="${esc(p.photos[0])}" alt="${esc(p.name)}" loading="lazy">` : Icons.paw(pawSize, c.paw);
  return { bg: c.bg, inner: img };
}

function petCard(p) {
  const m = petMedia(p, 56);
  return `<article class="pet-card">
    <div class="pet-card-media" style="background:${m.bg}">
      <span class="pill">${esc(kindLabel(p))}</span>
      ${p.status === 'reserved' ? '<span class="pill pill-status">Заброньовано</span>' : ''}
      ${m.inner}
    </div>
    <div class="pet-card-body">
      <h3>${esc(p.name)}</h3>
      <div class="meta">${esc([p.breed, ageText(p.age_months)].filter(Boolean).join(' · '))}</div>
      <p>${esc(p.short_desc)}</p>
      <div class="pet-card-foot">
        <a href="pet.html?id=${p.id}" aria-label="Докладніше про ${esc(p.name)}">Докладніше →</a>
        ${favButton(p)}
      </div>
    </div>
  </article>`;
}

function miniCard(p) {
  const m = petMedia(p, 48);
  return `<a href="pet.html?id=${p.id}" class="mini-card"><span class="media" style="background:${m.bg}">${m.inner}</span>
    <span class="body"><b>${esc(p.name)}</b><span>${esc([p.breed, ageText(p.age_months)].filter(Boolean).join(' · '))}</span></span></a>`;
}

// ---------- форми ----------
const PHONE_RE = /^\+?[\d\s()-]{10,20}$/;

function validateContact(form) {
  const name = form.elements.name, phone = form.elements.phone;
  let msg = '';
  [name, phone].forEach((el) => el.removeAttribute('aria-invalid'));
  if (!name.value.trim()) { msg = 'Вкажіть, будь ласка, ваше ім\'я.'; name.setAttribute('aria-invalid', 'true'); name.focus(); }
  else if (!PHONE_RE.test(phone.value.trim())) { msg = 'Вкажіть номер телефону у форматі +380 XX XXX XX XX.'; phone.setAttribute('aria-invalid', 'true'); phone.focus(); }
  return msg;
}

function contactFields() {
  return `<label class="field">Ім'я<input type="text" name="name" autocomplete="name" placeholder="Як до вас звертатися" required></label>
    <label class="field">Телефон<input type="tel" name="phone" autocomplete="tel" placeholder="+380" required></label>`;
}

// ---------- плавна прокрутка до розділів ----------
// «/» та «/index.html» — та сама сторінка, тож посилання на кшталт index.html#adopt
// не перезавантажують головну, а плавно прокручують до потрібного розділу.
const samePage = (a, b) => a.replace(/\/index\.html$/, '/') === b.replace(/\/index\.html$/, '/');
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || link.target === '_blank') return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.search !== location.search || !samePage(url.pathname, location.pathname)) return;
  const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
  if (url.hash && !target) return;
  e.preventDefault();
  if (target) target.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
  history.pushState(null, '', url.hash || url.pathname);
});

// ---------- гарні випадні списки ----------
// Замінює вигляд стандартного <select> на власний список у стилі сайту.
// Сам <select> лишається (прихованим) і синхронізується, тож решта коду читає .value як завжди.
const CHEVRON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
let psCounter = 0;

function enhanceSelect(sel) {
  if (sel.dataset.pretty) return;
  sel.dataset.pretty = '1';
  const uid = `ps${++psCounter}`;
  const wrap = document.createElement('div');
  wrap.className = 'ps';
  sel.parentNode.insertBefore(wrap, sel);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ps-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', `${uid}-list`);
  const list = document.createElement('ul');
  list.className = 'ps-list';
  list.id = `${uid}-list`;
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  wrap.append(btn, sel, list);
  sel.hidden = true;
  sel.tabIndex = -1;
  let active = 0;

  const opts = () => [...sel.options];
  function build() {
    list.innerHTML = opts().map((o, i) => `<li role="option" id="${uid}-o${i}" class="ps-opt" data-i="${i}" aria-selected="${o.selected}"><span>${esc(o.text)}</span>${Icons.check(18, '#24391F').replace('<svg', '<svg class="ps-check"')}</li>`).join('');
    const cur = sel.options[sel.selectedIndex];
    btn.innerHTML = `<span class="ps-value">${esc(cur ? cur.text : '')}</span>${CHEVRON}`;
  }
  function setActive(i) {
    const items = list.children;
    if (!items.length) return;
    active = Math.max(0, Math.min(items.length - 1, i));
    [...items].forEach((li, k) => li.classList.toggle('active', k === active));
    list.setAttribute('aria-activedescendant', items[active].id);
    items[active].scrollIntoView({ block: 'nearest' });
  }
  function open() {
    if (wrap.classList.contains('open')) return;
    document.querySelectorAll('.ps.open').forEach((w) => w !== wrap && w.psClose());
    const r = btn.getBoundingClientRect();
    wrap.classList.toggle('up', window.innerHeight - r.bottom < 260 && r.top > window.innerHeight - r.bottom);
    wrap.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    setActive(sel.selectedIndex);
    list.focus({ preventScroll: true });
  }
  function close(focusBtn = true) {
    if (!wrap.classList.contains('open')) return;
    wrap.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    if (focusBtn) btn.focus({ preventScroll: true });
  }
  wrap.psClose = () => close(false);
  function choose(i) {
    if (sel.selectedIndex !== i) {
      sel.selectedIndex = i;
      build();
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    close();
  }

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    if (wrap.classList.contains('open')) close(); else open();
  });
  btn.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
  });
  // список лежить усередині <label>, тому скасовуємо «клік по мітці», щоб він не відкривав список знову
  list.addEventListener('click', (e) => {
    e.preventDefault();
    const li = e.target.closest('[data-i]');
    if (li) choose(Number(li.dataset.i));
  });
  list.addEventListener('mousemove', (e) => {
    const li = e.target.closest('[data-i]');
    if (li && Number(li.dataset.i) !== active) setActive(Number(li.dataset.i));
  });
  list.addEventListener('keydown', (e) => {
    const n = list.children.length;
    if (e.key === 'ArrowDown') setActive(active + 1);
    else if (e.key === 'ArrowUp') setActive(active - 1);
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(n - 1);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape') close();
    else if (e.key === 'Tab') { close(false); return; }
    else return;
    e.preventDefault();
  });
  list.addEventListener('focusout', (e) => { if (!wrap.contains(e.relatedTarget)) close(false); });

  // синхронізація, коли код змінює варіанти (вкладки на «Як допомогти») або форму скидають
  new MutationObserver(build).observe(sel, { childList: true, subtree: true });
  sel.addEventListener('change', build);
  sel.form?.addEventListener('reset', () => setTimeout(build));
  build();
}

function enhanceSelects(root = document) {
  root.querySelectorAll('.field select').forEach(enhanceSelect);
}

document.addEventListener('mousedown', (e) => {
  document.querySelectorAll('.ps.open').forEach((w) => { if (!w.contains(e.target)) w.psClose(); });
});

// в адмін-панелі списки всередині модальних вікон лишаємо стандартними
if (!location.pathname.startsWith('/admin')) enhanceSelects();
