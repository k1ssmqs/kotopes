// Анкета окремої тварини: pet.html?id=1
'use strict';
renderHeader('pets');
renderFooter();

const id = Number(new URLSearchParams(location.search).get('id'));
const layout = document.getElementById('pet-layout');
let pet = null;
let photoIndex = 0;

function notFound(msg) {
  layout.innerHTML = `<div class="empty" style="flex:1">${esc(msg)} <a href="animals.html">Переглянути всіх тварин</a></div>`;
}

function galleryHtml(p) {
  const c = petColors(p);
  const photos = p.photos || [];
  const main = photos.length
    ? `<img src="${esc(photos[photoIndex])}" alt="${esc(p.name)} — фото ${photoIndex + 1}">`
    : Icons.paw(120, c.paw);
  // якщо фото немає — показуємо 4 кольорові плейсхолдери, як у макеті
  const thumbs = photos.length > 1
    ? photos.map((src, i) => `<button type="button" class="thumb" data-photo="${i}" aria-label="Фото ${i + 1}" aria-current="${i === photoIndex}"><img src="${esc(src)}" alt=""></button>`).join('')
    : photos.length === 1 ? '' : [0, 1, 2, 3].map((i) => `<div class="thumb${i % 2 ? ' alt' : ''}" style="${i === 0 ? 'border-color:#24391F' : ''}${p.type === 'cat' && i % 2 === 0 ? ';background:#F4C9D1' : ''}" aria-hidden="true"></div>`).join('');
  return `<div class="gallery-main" style="background:${c.bg}">
      <span class="pill l">${esc(kindLabel(p))}</span>
      ${photos.length ? '' : '<span class="pill r">Тут буде фото</span>'}
      ${main}
    </div>
    ${thumbs ? `<div class="thumbs">${thumbs}</div>` : ''}`;
}

function healthItem(ok, yes, no) {
  return ok ? `<span>${Icons.check(20)}${yes}</span>` : `<span class="no">${Icons.cross(18)}${no}</span>`;
}

function render() {
  const p = pet;
  const g = (m, f) => (p.sex === 'f' ? f : m);
  const tags = [
    `<span class="tag">${SEX[p.sex]}</span>`,
    `<span class="tag">${sizeLabel(p)}</span>`,
    ...p.traits.map((t) => `<span class="tag">${esc(t)}</span>`),
    p.good_with_kids ? `<span class="tag tag-pink">Любить дітей</span>` : '',
    p.good_with_cats && p.type !== 'cat' ? '<span class="tag tag-pink">Ладнає з котами</span>' : '',
    p.good_with_dogs && p.type !== 'dog' ? '<span class="tag tag-pink">Ладнає з собаками</span>' : ''
  ].join('');

  layout.innerHTML = `
    <div class="gallery">${galleryHtml(p)}</div>
    <div class="pet-info">
      <div><h1>${esc(p.name)}</h1><div class="sub">${esc([p.breed, ageText(p.age_months)].filter(Boolean).join(' · '))}</div></div>
      <div class="tags">${tags}</div>
      <p class="desc">${esc(p.description || p.short_desc)}</p>
      <div class="facts">
        <div class="fact"><small>Вік</small><b>${ageText(p.age_months)}</b></div>
        <div class="fact"><small>Стать</small><b>${SEX[p.sex]}</b></div>
        <div class="fact"><small>Вага</small><b>${p.weight != null ? String(p.weight).replace('.', ',') + ' кг' : '—'}</b></div>
        <div class="fact"><small>У притулку з</small><b>${formatDate(p.arrived)}</b></div>
      </div>
      <div class="health">
        ${healthItem(p.vaccinated, g('Щеплений', 'Щеплена'), g('Ще не щеплений', 'Ще не щеплена'))}
        ${healthItem(p.sterilized, g('Стерилізований', 'Стерилізована'), g('Не стерилізований', 'Не стерилізована'))}
        ${healthItem(p.chipped, g('Чипований', 'Чипована'), g('Не чипований', 'Не чипована'))}
        ${healthItem(p.dewormed, g('Оброблений від паразитів', 'Оброблена від паразитів'), 'Не оброблено від паразитів')}
      </div>
      ${p.status === 'reserved' ? `<div class="reserved-note">${esc(p.name)} вже ${g('заброньований', 'заброньована')} майбутньою родиною. Ви можете залишити заявку — ми зв'яжемося, якщо плани зміняться.</div>` : ''}
      <div id="action-area"></div>
    </div>`;
  showActions();
}

function showActions() {
  document.getElementById('action-area').innerHTML = `<div class="pet-actions">
    <button type="button" class="btn btn-dark" id="open-form">Хочу познайомитися</button>
    <a href="help.html" class="btn btn-outline">Допомогти притулку</a>
    ${favButton(pet, true)}
  </div>`;
  document.getElementById('open-form').addEventListener('click', showForm);
}

function showForm() {
  const area = document.getElementById('action-area');
  area.innerHTML = `<form class="meet-form" id="meet-form" novalidate>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2>Запис на знайомство: ${esc(pet.name)}</h2><button type="button" class="close-btn" id="close-form" aria-label="Закрити форму">×</button></div>
    <div class="grid-2">${contactFields()}</div>
    <label class="field">Коли вам зручно прийти<select name="option"><option>У будні</option><option>У вихідні</option><option>Будь-коли</option></select></label>
    <label class="field">Розкажіть трохи про себе<textarea name="message" rows="3" placeholder="Де живете, чи є інші тварини, чи є діти"></textarea></label>
    <p class="form-error" role="alert" hidden></p>
    <button type="submit" class="btn btn-dark btn-block">Надіслати заявку</button>
  </form>`;
  const form = document.getElementById('meet-form');
  enhanceSelects(form);
  form.elements.name.focus();
  document.getElementById('close-form').addEventListener('click', showActions);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = form.querySelector('.form-error');
    const msg = validateContact(form);
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await api('/api/requests', { method: 'POST', body: {
        type: 'adoption', pet_id: pet.id, name: form.elements.name.value, phone: form.elements.phone.value,
        option: form.elements.option.value, message: form.elements.message.value } });
      showSent();
    } catch (ex) {
      err.textContent = ex.message; err.hidden = false; btn.disabled = false;
    }
  });
}

function showSent() {
  const area = document.getElementById('action-area');
  area.innerHTML = `<div class="success" role="status">
    <span class="round-icon">${Icons.check(24, '#FFFFFF')}</span>
    <div style="display:flex;flex-direction:column;gap:6px"><div class="t">Дякуємо! ${esc(pet.name)} уже ${pet.type === 'cat' ? 'муркоче' : pet.type === 'dog' ? 'виляє хвостом' : 'чекає на вас'}</div>
    <div class="d">Ми зв'яжемося з вами, щоб домовитися про зустріч у притулку.</div>
    <button type="button" class="link-btn" id="back-to-pet">Повернутися до анкети</button></div>
  </div>`;
  document.getElementById('back-to-pet').addEventListener('click', showActions);
}

layout.addEventListener('click', (e) => {
  const t = e.target.closest('[data-photo]');
  if (!t) return;
  photoIndex = Number(t.dataset.photo);
  layout.querySelector('.gallery').innerHTML = galleryHtml(pet);
});

async function load() {
  if (!id) return notFound('Тварину не знайдено.');
  try {
    pet = await api(`/api/pets/${id}`);
  } catch (e) {
    return notFound(e.message + '.');
  }
  document.title = `${pet.name} — Котопес`;
  render();
  const all = await api('/api/pets').catch(() => []);
  const same = all.filter((p) => p.id !== pet.id && p.type === pet.type);
  const rest = all.filter((p) => p.id !== pet.id && p.type !== pet.type);
  const pick = [...same.sort(() => Math.random() - 0.5), ...rest].slice(0, 3);
  if (pick.length) {
    document.getElementById('others-grid').innerHTML = pick.map(miniCard).join('');
    document.getElementById('others').hidden = false;
  }
}
load();
