// Каталог усіх тварин з фільтрами
'use strict';
renderHeader('pets');
renderFooter();

const grid = document.getElementById('pet-grid');
const count = document.getElementById('count');
const empty = document.getElementById('no-pets');
const form = document.getElementById('filters');
const chips = document.getElementById('type-chips');
let pets = [];

const params = new URLSearchParams(location.search);
let type = ['dog', 'cat'].includes(params.get('type')) ? params.get('type') : 'all';
if (params.get('fav')) form.elements.fav.checked = true;

function syncChips() {
  chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.type === type));
}

function matches(p) {
  const f = form.elements;
  const q = f.q.value.trim().toLowerCase();
  if (type !== 'all' && p.type !== type) return false;
  if (q && ![p.name, p.breed, p.species, kindLabel(p), ...p.traits].join(' ').toLowerCase().includes(q)) return false;
  if (f.age.value === 'baby' && p.age_months >= 12) return false;
  if (f.age.value === 'adult' && (p.age_months < 12 || p.age_months >= 84)) return false;
  if (f.age.value === 'senior' && p.age_months < 84) return false;
  if (f.sex.value && p.sex !== f.sex.value) return false;
  if (f.size.value && p.size !== f.size.value) return false;
  if (f.kids.checked && !p.good_with_kids) return false;
  if (f.fav.checked && !Favs.has(p.id)) return false;
  return true;
}

function render() {
  const list = pets.filter(matches);
  grid.innerHTML = list.map(petCard).join('');
  empty.hidden = list.length > 0;
  count.textContent = `Знайдено: ${list.length} ${plural(list.length, 'тварина', 'тварини', 'тварин')}`;
}

chips.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-type]');
  if (!chip) return;
  type = chip.dataset.type;
  syncChips();
  render();
});
form.addEventListener('input', render);
document.addEventListener('favs-changed', () => { if (form.elements.fav.checked) render(); });
document.getElementById('reset').addEventListener('click', () => {
  form.reset();
  type = 'all';
  syncChips();
  render();
});

syncChips();
api('/api/pets')
  .then((data) => { pets = data; render(); })
  .catch((err) => { grid.innerHTML = ''; count.textContent = ''; empty.textContent = 'Не вдалося завантажити тварин: ' + err.message; empty.hidden = false; });
