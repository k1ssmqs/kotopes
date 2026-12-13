// Головна сторінка
'use strict';
renderHeader('home');
renderFooter();

// декоративні іконки банера (як у макеті)
document.getElementById('hero-badge').innerHTML = Icons.paw(16, '#24391F') + 'Притулок для котів і собак';
document.getElementById('hero-heart').innerHTML = Icons.heart(20);
document.getElementById('hero-disc').innerHTML = Icons.house(190, '#24391F', '#F4C9D1', 'Будиночок з лапкою');
document.getElementById('hero-art').insertAdjacentHTML('afterbegin',
  Icons.paw(34, '#FFFFFF', 'style="position:absolute;left:40px;top:36px"') +
  Icons.paw(28, '#24391F', 'style="position:absolute;right:48px;top:80px"') +
  Icons.paw(30, '#FFFFFF', 'style="position:absolute;right:64px;bottom:56px"'));
document.getElementById('thanks-icon').innerHTML = Icons.check(24, '#FFFFFF');

// ---------- тварини ----------
const PAGE = 6;
let allPets = [];
let filter = 'all';
let shown = PAGE;

const grid = document.getElementById('pet-grid');
const moreBtn = document.getElementById('more-btn');
const noPets = document.getElementById('no-pets');

function renderPets() {
  const list = filter === 'all' ? allPets : allPets.filter((p) => p.type === filter);
  grid.innerHTML = list.slice(0, shown).map(petCard).join('');
  noPets.hidden = list.length > 0;
  moreBtn.hidden = list.length <= shown;
}

document.getElementById('type-chips').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-type]');
  if (!chip) return;
  filter = chip.dataset.type;
  shown = PAGE;
  e.currentTarget.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === chip));
  renderPets();
});

moreBtn.addEventListener('click', () => { shown += PAGE; renderPets(); });

api('/api/pets')
  .then((pets) => {
    allPets = pets;
    renderPets();
    // якщо прийшли з іншої сторінки за посиланням на розділ (#adopt, #contacts…) —
    // плавно докручуємо до нього після того, як картки змінили висоту сторінки
    const target = location.hash && document.querySelector(location.hash);
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth' }));
  })
  .catch((err) => {
    grid.innerHTML = '';
    noPets.textContent = 'Не вдалося завантажити тварин: ' + err.message;
    noPets.hidden = false;
  });

// ---------- пожертвування ----------
const form = document.getElementById('donate-form');
const thanks = document.getElementById('donate-thanks');
const customBox = document.getElementById('custom-amount');
const errBox = document.getElementById('donate-error');
let freq = 'Одноразово';
let amount = '250';

form.addEventListener('click', (e) => {
  const f = e.target.closest('[data-freq]');
  const a = e.target.closest('[data-amount]');
  if (f) {
    freq = f.dataset.freq;
    form.querySelectorAll('[data-freq]').forEach((b) => b.setAttribute('aria-pressed', b === f));
  }
  if (a) {
    amount = a.dataset.amount;
    form.querySelectorAll('[data-amount]').forEach((b) => b.setAttribute('aria-pressed', b === a));
    customBox.hidden = amount !== 'other';
    if (amount === 'other') form.elements.amount.focus();
  }
});

// Посилання на банку monobank; параметр a підставляє суму.
// «Пожертвувати» — звичайне посилання, тож браузер відкриває банку в новій вкладці сам (без window.open).
const JAR_URL = 'https://send.monobank.ua/jar/5UxTZ2nNRj';
const donateBtn = document.getElementById('donate-btn');

function currentSum() {
  return amount === 'other' ? Number(form.elements.amount.value) : Number(amount);
}
function validSum(sum) { return Number.isInteger(sum) && sum >= 10 && sum <= 29999; }
function updateLink() {
  const sum = currentSum();
  donateBtn.href = validSum(sum) ? `${JAR_URL}?a=${sum}` : JAR_URL;
}
form.addEventListener('click', updateLink);
form.addEventListener('input', updateLink);

donateBtn.addEventListener('click', (e) => {
  errBox.hidden = true;
  const sum = currentSum();
  if (!validSum(sum)) {
    e.preventDefault();
    errBox.textContent = 'Вкажіть цілу суму від 10 до 29 999 ₴.';
    errBox.hidden = false;
    form.elements.amount.focus();
    return;
  }
  updateLink();
  // фіксуємо намір пожертви в базі (для статистики в адмін-панелі)
  api('/api/requests', { method: 'POST', body: { type: 'donation', amount: sum, option: freq } }).catch(() => {});
  document.getElementById('thanks-text').innerHTML =
    `Банка monobank відкрилася в новій вкладці із сумою <b>${sum} ₴</b>. Оплатіть там карткою будь-якого банку, Apple Pay або Google Pay.` +
    (freq === 'Щомісяця' ? ' Щоб допомагати щомісяця, після оплати увімкніть «Регулярний платіж» у застосунку банку.' : '');
  document.getElementById('jar-link').href = donateBtn.href;
  // ховаємо форму вже після того, як браузер обробив перехід за посиланням
  setTimeout(() => { form.hidden = true; thanks.hidden = false; }, 0);
});

// Enter у полі «Ваша сума» — те саме, що натиснути «Пожертвувати»
form.addEventListener('submit', (e) => { e.preventDefault(); donateBtn.click(); });

document.getElementById('donate-again').addEventListener('click', () => {
  thanks.hidden = true;
  form.hidden = false;
});

// ---------- карта ----------
// Спершу перевіряємо, чи доступний Google (крихітна картинка). Якщо інтернету/DNS немає —
// iframe не вставляємо, і користувач бачить охайну заглушку з адресою, а не сторінку помилки.
const mapBox = document.getElementById('map');
function loadMap() {
  if (mapBox.querySelector('iframe')) return;
  const probe = new Image();
  const timer = setTimeout(() => { probe.src = ''; }, 6000);
  probe.onload = () => {
    clearTimeout(timer);
    const frame = document.createElement('iframe');
    frame.title = 'Карта: м. Львів, вул. Драгоманова, 50';
    frame.src = mapBox.dataset.src;
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    frame.allowFullscreen = true;
    mapBox.prepend(frame);
    mapBox.classList.add('loaded');
  };
  probe.onerror = () => clearTimeout(timer);
  probe.src = 'https://www.google.com/favicon.ico?_=' + Date.now();
}
loadMap();
window.addEventListener('online', loadMap);
