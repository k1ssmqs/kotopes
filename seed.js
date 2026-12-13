// Початкові (вигадані) дані для бази. Використовуються при першому запуску
// або після `npm run reset-db`.

// Тестовий обліковий запис адміністратора (лише для курсової роботи!).
const ADMIN = { username: 'Sophie', password: '1212' };

// age — вік у місяцях; size: small | medium | large; sex: m | f
// status: available (шукає дім) | reserved (заброньовано) | adopted (вже вдома)
const PETS = [
  {
    name: 'Рекс', type: 'dog', breed: 'Німецька вівчарка', sex: 'm', age: 36, size: 'large', weight: 34,
    arrived: '2026-03-14', traits: ['Спокійний', 'Розумний'],
    photos: ['/uploads/rex-1.webp', '/uploads/rex-2.png'],
    kids: 1, cats: 0, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Спокійний і добрий, любить довгі прогулянки та дітей.',
    desc: 'Спокійний і добрий пес, який обожнює довгі прогулянки. Швидко вчиться, знає базові команди й терпляче поводиться з дітьми. Шукає родину, у якої є час на активний відпочинок.'
  },
  {
    name: 'Мурка', type: 'cat', breed: 'Домашня короткошерста', sex: 'f', age: 24, size: 'small', weight: 3.8,
    arrived: '2026-06-02', traits: ['Лагідна', 'Ласунка'],
    photos: ['/uploads/murka-1.webp', '/uploads/murka-2.webp', '/uploads/murka-3.webp'],
    kids: 1, cats: 1, dogs: 0, vaccinated: 1, sterilized: 1, chipped: 0, dewormed: 1,
    short: 'Лагідна ласунка, звикла до лотка та рук.',
    desc: 'Мурку знайшли біля супермаркету — вона сама підійшла до волонтерів і замуркотіла. Охоче йде на руки, спить поруч на подушці й завжди першою прибігає на шурхіт пакета з кормом. Ідеальна кішка для квартири.'
  },
  {
    name: 'Бім', type: 'dog', breed: 'Метис', sex: 'm', age: 12, size: 'medium', weight: 14,
    arrived: '2026-08-21', traits: ['Грайливий', 'Непосида', 'Кмітливий'],
    photos: ['/uploads/bim-1.webp', '/uploads/bim-2.png', '/uploads/bim-3.webp', '/uploads/bim-4.webp'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 0, chipped: 1, dewormed: 1,
    short: 'Грайливий непосида, швидко вчить команди.',
    desc: 'Бім — справжній енерджайзер: м\'ячик, палички, перегони з іншими собаками. За тиждень вивчив «сидіти», «лежати» та «дай лапу». Йому потрібна активна родина, яка не проти ранкових пробіжок.'
  },
  {
    name: 'Сніжок', type: 'cat', breed: 'Британська', sex: 'm', age: 48, size: 'medium', weight: 6.1,
    arrived: '2026-02-10', traits: ['Поважний', 'Спокійний'],
    photos: ['/uploads/snizhok-1.webp', '/uploads/snizhok-2.webp'],
    kids: 0, cats: 1, dogs: 0, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Пухнастий красень, любить тепле місце на підвіконні.',
    desc: 'Сніжка віддали попередні власники через переїзд. Він поважний і трохи ледачий: найбільше любить тепле підвіконня й неспішне вичісування. Гучні звуки не любить, тому краще — родина без маленьких дітей.'
  },
  {
    name: 'Рижик', type: 'cat', breed: 'Метис', sex: 'm', age: 6, size: 'small', weight: 2.4,
    arrived: '2026-10-05', traits: ['Цікавий', 'Товариський'],
    photos: ['/uploads/ryzhyk-1.png', '/uploads/ryzhyk-2.webp'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 0, chipped: 0, dewormed: 1,
    short: 'Цікаве кошеня, ладнає з іншими тваринами.',
    desc: 'Рудий дослідник, якому до всього є діло: що в шафі, що в пакеті, що за вікном. Виріс разом із собакою на перетримці, тому чудово ладнає з іншими тваринами.'
  },
  {
    name: 'Лакі', type: 'dog', breed: 'Лабрадор-метис', sex: 'f', age: 24, size: 'large', weight: 27,
    arrived: '2026-07-18', traits: ['Енергійна', 'Віддана'],
    photos: ['/uploads/lucky-1.webp', '/uploads/lucky-2.webp', '/uploads/lucky-3.webp', '/uploads/lucky-4.webp'],
    kids: 1, cats: 0, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Енергійна подруга для активної родини.',
    desc: 'Лакі обожнює воду, апортування і людей. Може годинами гратися з дітьми, а ввечері вкладається біля ніг господаря. Котів, на жаль, сприймає як іграшку — краще без них.'
  },
  {
    name: 'Бублик', type: 'dog', breed: 'Такса-метис', sex: 'm', age: 96, size: 'small', weight: 9,
    arrived: '2026-01-27', traits: ['Сором\'язливий', 'Домосід'],
    photos: ['/uploads/bublyk-1.webp'],
    kids: 0, cats: 1, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Сором\'язливий домосід, шукає тихий дім.',
    desc: 'Бублик потрапив до нас після смерті господарки. Спершу ховається, але щойно звикне — ходить хвостиком і просить почухати животик. Шукає спокійну родину, де не галасливо.'
  },
  {
    name: 'Джессі', type: 'dog', breed: 'Хаскі-метис', sex: 'f', age: 48, size: 'large', weight: 22,
    arrived: '2026-05-09', traits: ['Незалежна', 'Витривала', 'Впертюх'],
    photos: ['/uploads/jessie-1.webp', '/uploads/jessie-2.webp'],
    kids: 1, cats: 0, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Незалежна мандрівниця, потребує досвідченого господаря.',
    desc: 'Красуня з блакитними очима і характером. Розумна, але вперта, любить довгі прогулянки й уміє відчиняти хвіртки. Їй потрібен власник із досвідом і надійним парканом.'
  },
  {
    name: 'Тоша', type: 'dog', breed: 'Метис', sex: 'm', age: 4, size: 'medium', weight: 5,
    arrived: '2026-11-12', traits: ['Допитливий', 'Ласкавий'],
    photos: ['/uploads/tosha-1.png'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 0, chipped: 0, dewormed: 1,
    short: 'Допитливе цуценя, гризе все, що бачить.',
    desc: 'Тоша — малюк із великими лапами, тож виросте середнім псом. Вчиться ходити на пелюшку, обожнює гризти шнурки й засинає просто посеред гри.',
    status: 'reserved'
  },
  {
    name: 'Грета', type: 'dog', breed: 'Стафордширський тер\'єр', sex: 'f', age: 60, size: 'medium', weight: 21,
    arrived: '2026-04-03', traits: ['Віддана', 'Спокійна'],
    photos: ['/uploads/greta-1.png'],
    kids: 1, cats: 0, dogs: 0, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Віддана і ніжна, хоче бути єдиним улюбленцем.',
    desc: 'Попри грізний вигляд, Грета — ніжна «подушка», яка обожнює обійми. Із людьми — сама доброта, але інших тварин ревнує, тому шукає дім, де буде єдиною улюбленицею.'
  },
  {
    name: 'Дід Панас', type: 'dog', breed: 'Метис', sex: 'm', age: 132, size: 'medium', weight: 18,
    arrived: '2025-11-20', traits: ['Мудрий', 'Спокійний', 'Сеньйор'],
    photos: ['/uploads/panas-1.png', '/uploads/panas-2.png', '/uploads/panas-3.png', '/uploads/panas-4.png'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Мудрий старенький, мріє про теплий килимок.',
    desc: 'Найстаріший мешканець притулку. Ходить неспішно, на прогулянках більше нюхає, ніж бігає. Ладнає з усіма — і з дітьми, і з котами. Подаруйте йому затишну старість.'
  },
  {
    name: 'Багіра', type: 'cat', breed: 'Домашня короткошерста', sex: 'f', age: 36, size: 'small', weight: 4,
    arrived: '2026-06-30', traits: ['Незалежна', 'Обережна'],
    photos: ['/uploads/bagira-1.webp', '/uploads/bagira-2.webp', '/uploads/bagira-3.webp', '/uploads/bagira-4.webp'],
    kids: 0, cats: 1, dogs: 0, vaccinated: 1, sterilized: 1, chipped: 0, dewormed: 1,
    short: 'Триколірна красуня з характером, довіряє не одразу.',
    desc: 'Багірі потрібен час, щоб звикнути до нової людини. Але коли довіра з\'являється, вона приходить спати на груди й тихо муркоче. Не любить, коли її беруть на руки без дозволу.'
  },
  {
    name: 'Барсик', type: 'cat', breed: 'Метис', sex: 'm', age: 108, size: 'medium', weight: 7.2,
    arrived: '2026-02-28', traits: ['Муркотун', 'Лінивий'],
    photos: ['/uploads/barsyk-1.webp', '/uploads/barsyk-2.webp', '/uploads/barsyk-3.webp', '/uploads/barsyk-4.webp'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Товстенький муркотун, обожнює дивани.',
    desc: 'Барсик переконаний, що найкраще місце у світі — диван, а найкраще заняття — сон. Муркоче гучніше за холодильник. Сидить на дієті, тому вимагає вечері з особливим драматизмом.'
  },
  {
    name: 'Ліза', type: 'cat', breed: 'Метис', sex: 'f', age: 14, size: 'small', weight: 3.1,
    arrived: '2026-09-15', traits: ['Активна', 'Мисливиця'],
    photos: ['/uploads/liza-1.webp'],
    kids: 1, cats: 1, dogs: 0, vaccinated: 1, sterilized: 1, chipped: 0, dewormed: 1,
    short: 'Трилапа мисливиця, яку ніщо не зупинить.',
    desc: 'Ліза втратила лапку після ДТП, але навіть не помітила цього: стрибає на шафу, полює на іграшки та першою зустрічає гостей. Особливого догляду не потребує.'
  },
  {
    name: 'Тигра', type: 'cat', breed: 'Метис', sex: 'f', age: 3, size: 'small', weight: 1.2,
    arrived: '2026-11-25', traits: ['Гучна', 'Грайлива'],
    photos: ['/uploads/tygra-1.webp', '/uploads/tygra-2.webp'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 0, sterilized: 0, chipped: 0, dewormed: 1,
    short: 'Смугасте кошеня з дуже гучним голосом.',
    desc: 'Маленька, та голосиста: Тигра повідомляє всім, що вона голодна, що їй нудно і що вона вас любить. Грається з усім, що рухається.'
  },
  {
    name: 'Белла', type: 'dog', breed: 'Бігль-метис', sex: 'f', age: 36, size: 'medium', weight: 13,
    arrived: '2026-08-04', traits: ['Допитлива', 'Нюхачка', 'Весела'],
    photos: ['/uploads/bella-1.png'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Допитлива нюхачка, яка знайде будь-який смаколик.',
    desc: 'Белла живе носом: на прогулянці вивчає кожен кущ, а вдома безпомилково знаходить, де сховали печиво. Дуже товариська, ладнає і з дітьми, і з котами. Потребує повідка — за цікавим запахом може піти далеко.'
  },
  {
    name: 'Шарик', type: 'dog', breed: 'Дворовий метис', sex: 'm', age: 72, size: 'large', weight: 26,
    arrived: '2026-07-01', traits: ['Сторож', 'Гавкучий', 'Відданий'],
    photos: ['/uploads/sharyk-1.webp', '/uploads/sharyk-2.webp', '/uploads/sharyk-3.webp', '/uploads/sharyk-4.webp'],
    kids: 1, cats: 0, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Надійний охоронець для приватного будинку.',
    desc: 'Шарик багато років охороняв склад, поки його не залишили. Голосно попереджає про гостей, але своїх людей обожнює й радіє кожному поверненню додому. Найкраще почуватиметься в будинку з подвірʼям.'
  },
  {
    name: 'Мія', type: 'dog', breed: 'Шпіц-метис', sex: 'f', age: 24, size: 'small', weight: 4.5,
    arrived: '2026-09-28', traits: ['Кокетка', 'Ласкава'],
    photos: ['/uploads/miia-1.png'],
    kids: 0, cats: 1, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 0, dewormed: 1,
    short: 'Пухнаста кокетка, обожнює сидіти на руках.',
    desc: 'Мія любить увагу, вичісування і мʼякі подушки. Трохи нервує від галасу, тому шукає спокійну родину без маленьких дітей. Ідеальна собака для квартири.'
  },
  {
    name: 'Персик', type: 'cat', breed: 'Перський', sex: 'm', age: 84, size: 'medium', weight: 5.4,
    arrived: '2026-05-22', traits: ['Аристократ', 'Лінивий'],
    photos: ['/uploads/persyk-1.png'],
    kids: 0, cats: 1, dogs: 0, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Пухнастий аристократ, який цінує комфорт.',
    desc: 'Персик переконаний, що він — король. Неспішно ходить квартирою, вимагає щоденного вичісування й найкращого місця на дивані. Попри зверхній вигляд, дуже ніжний і любить спати поруч.'
  },
  {
    name: 'Ґудзик', type: 'dog', breed: 'Метис', sex: 'm', age: 3, size: 'small', weight: 5,
    arrived: '2026-10-30', traits: ['Сміливий', 'Грайливий'],
    photos: ['/uploads/gudzyk-1.webp', '/uploads/gudzyk-2.webp'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 0, chipped: 0, dewormed: 1,
    short: 'Маленький сміливець, який нічого не боїться.',
    desc: 'Ґудзика знайшли зовсім малим. Тепер він ганяється за мʼячиком, першим досліджує все нове, а наморившись, засинає на руках. Спеціального догляду не потребує — лише любові.'
  },
  {
    name: 'Ласка', type: 'cat', breed: 'Сибірська', sex: 'f', age: 60, size: 'medium', weight: 4.6,
    arrived: '2025-12-12', traits: ['Лагідна', 'Спокійна'],
    kids: 1, cats: 1, dogs: 1, vaccinated: 1, sterilized: 1, chipped: 1, dewormed: 1,
    short: 'Пухнаста ніжність, вже знайшла свій дім.',
    desc: 'Ласка прожила в притулку рік і нарешті поїхала до нової родини. Її історія — у розділі щасливих новин.',
    status: 'adopted'
  }
];

const REQUESTS = [
  { type: 'adoption', petName: 'Тоша', name: 'Олена', phone: '+380 67 000 00 01', option: 'У вихідні', message: 'Живемо в будинку з подвір\'ям, є дитина 7 років.', status: 'in_progress' },
  { type: 'volunteer', name: 'Андрій', phone: '+380 50 000 00 02', option: 'Вигул собак', message: '', status: 'new' },
  { type: 'foster', name: 'Ірина', phone: '+380 93 000 00 03', option: 'Кота', message: '', status: 'new' },
  { type: 'donation', name: '', phone: '', option: 'Щомісяця', amount: 250, message: '', status: 'done' }
];

module.exports = { ADMIN, PETS, REQUESTS };
