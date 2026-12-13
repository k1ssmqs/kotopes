// Сторінка «Вподобані»: тварини, позначені сердечком (зберігаються в localStorage)
'use strict';
renderHeader('favs');
renderFooter();

const grid = document.getElementById('pet-grid');
const count = document.getElementById('count');
const empty = document.getElementById('empty');
const clearBtn = document.getElementById('clear');
document.getElementById('empty-icon').innerHTML = Icons.heart(28);
let pets = [];

function render() {
  const ids = Favs.all();
  const list = pets.filter((p) => ids.includes(p.id));
  grid.innerHTML = list.map(petCard).join('');
  grid.hidden = list.length === 0;
  empty.hidden = list.length > 0;
  clearBtn.hidden = list.length === 0;
  count.textContent = list.length ? `У списку: ${list.length} ${plural(list.length, 'тварина', 'тварини', 'тварин')}` : '';
}

document.addEventListener('favs-changed', render);
clearBtn.addEventListener('click', () => {
  localStorage.removeItem(Favs.key);
  document.dispatchEvent(new CustomEvent('favs-changed'));
});

api('/api/pets')
  .then((data) => {
    pets = data;
    // прибираємо зі списку тих, кого вже забрали додому або видалили з каталогу
    const alive = new Set(pets.map((p) => p.id));
    const ids = Favs.all();
    if (ids.some((id) => !alive.has(id))) {
      localStorage.setItem(Favs.key, JSON.stringify(ids.filter((id) => alive.has(id))));
      updateFavCount();
    }
    render();
  })
  .catch((err) => { grid.innerHTML = ''; count.textContent = 'Не вдалося завантажити тварин: ' + err.message; });
