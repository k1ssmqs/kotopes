// Сторінка «Як допомогти» з вкладками: help.html#foster | #volunteer | #supplies
'use strict';
renderHeader('help');
renderFooter();

const DATA = {
  foster: {
    label: 'Тимчасова сім\'я',
    lead: 'Прихистіть тварину вдома, поки вона чекає на постійних господарів. Для неї це спокій і тепло замість вольєра, а для нас — вільне місце для того, кому зараз гірше.',
    aTitle: 'Що ми беремо на себе',
    a: ['Корм і наповнювач на весь час перетримки', 'Ветеринарний догляд і ліки', 'Куратора, який завжди на зв\'язку', 'Пошук постійної родини'],
    bTitle: 'Що потрібно від вас',
    b: ['Безпечне місце вдома', 'Час на увагу й прогулянки', 'Готовність бути на зв\'язку', 'Від двох тижнів до кількох місяців'],
    steps: [['Залиште заявку', 'Розкажіть про себе та умови вдома.'], ['Знайомство', 'Підберемо тварину, яка підійде саме вам.'], ['Перетримка', 'Тварина живе у вас, а ми поруч на кожному кроці.']],
    formTitle: 'Стати тимчасовою сім\'єю',
    selectLabel: 'Кого готові прийняти',
    options: ['Кота', 'Собаку', 'Без різниці']
  },
  volunteer: {
    label: 'Волонтерство',
    lead: 'Кілька годин на тиждень — і чиєсь життя стає кращим. Особливий досвід не потрібен: усьому навчимо на місці.',
    aTitle: 'Чим можна допомогти',
    a: ['Вигулювати собак', 'Допомагати з годуванням і прибиранням', 'Фотографувати підопічних для анкет', 'Підвозити тварин до ветеринара'],
    bTitle: 'Що ви отримаєте',
    b: ['Знайомство з чудовими тваринами', 'Друзів-однодумців', 'Досвід догляду за тваринами', 'Відчуття, що ви змінюєте світ'],
    steps: [['Залиште заявку', 'Розкажіть, коли й чим хочете допомагати.'], ['Вступна зустріч', 'Покажемо притулок і розкажемо про правила.'], ['Перша зміна', 'Оберіть зручний час — і вперед!']],
    formTitle: 'Стати волонтером',
    selectLabel: 'Що вам ближче',
    options: ['Вигул собак', 'Догляд і прибирання', 'Фото для анкет', 'Транспорт']
  },
  supplies: {
    label: 'Корм та речі',
    lead: 'Щодня ми витрачаємо багато корму, ліків і миючих засобів. Будь-яка допомога речами важлива.',
    aTitle: 'Найбільше потрібно',
    a: ['Сухий корм для дорослих собак', 'Корм для кошенят', 'Наповнювач для котячих лотків', 'Ковдри та рушники'],
    bTitle: 'Також знадобляться',
    b: ['Іграшки та кігтеточки', 'Повідки й нашийники', 'Миючі засоби', 'Пелюшки'],
    steps: [['Перегляньте список', 'Оберіть, що можете привезти.'], ['Привезіть до нас', 'Львів, вул. Драгоманова, 50, щодня з 10:00 до 18:00.'], ['Або замовте доставку', 'Вкажіть нашу адресу в будь-якому інтернет-магазині.']]
  }
};

const $ = (id) => document.getElementById(id);
const form = $('help-form');
const sent = $('help-sent');
let tab = DATA[location.hash.slice(1)] ? location.hash.slice(1) : 'foster';

$('sent-icon').innerHTML = Icons.check(26, '#FFFFFF');
$('question').insertAdjacentHTML('afterbegin', Icons.house(40, '#24391F', '#F4C9D1'));

$('tabs').innerHTML = Object.keys(DATA).map((k) =>
  `<button type="button" role="tab" class="chip" id="tab-${k}" data-tab="${k}" aria-controls="panel">${DATA[k].label}</button>`).join('');

function render() {
  const d = DATA[tab];
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
  $('panel').setAttribute('aria-labelledby', `tab-${tab}`);
  $('h-title').textContent = d.label;
  $('h-lead').textContent = d.lead;
  $('a-title').textContent = d.aTitle;
  $('b-title').textContent = d.bTitle;
  $('a-list').innerHTML = d.a.map((t) => `<div class="item">${Icons.check(20)}<span>${esc(t)}</span></div>`).join('');
  $('b-list').innerHTML = d.b.map((t) => `<div class="item">${Icons.paw(20, '#C27077')}<span>${esc(t)}</span></div>`).join('');
  $('steps').innerHTML = d.steps.map(([t, s], i) =>
    `<div class="works-card"><div class="n">КРОК ${i + 1}</div><b>${esc(t)}</b><span>${esc(s)}</span></div>`).join('');
  const supplies = tab === 'supplies';
  $('dropoff').hidden = !supplies;
  form.hidden = supplies;
  sent.hidden = true;
  if (!supplies) {
    $('form-title').textContent = d.formTitle;
    $('select-label').textContent = d.selectLabel;
    $('options').innerHTML = d.options.map((o) => `<option>${esc(o)}</option>`).join('');
    form.querySelector('.form-error').hidden = true;
  }
}

$('tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  history.replaceState(null, '', '#' + tab);
  render();
});
window.addEventListener('hashchange', () => {
  if (DATA[location.hash.slice(1)]) { tab = location.hash.slice(1); render(); }
});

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
      type: tab, name: form.elements.name.value, phone: form.elements.phone.value, option: form.elements.option.value } });
    form.reset();
    form.hidden = true;
    sent.hidden = false;
  } catch (ex) {
    err.textContent = ex.message; err.hidden = false;
  } finally {
    btn.disabled = false;
  }
});

$('again').addEventListener('click', () => { sent.hidden = true; form.hidden = false; });

render();
