// Котопес — сервер сайту притулку та адмін-панелі.
// Без сторонніх залежностей: node:http + node:sqlite. Запуск: `npm start`.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { open, verifyPassword } = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOAD_DIR = path.join(PUBLIC_DIR, 'uploads');
const MAX_BODY = 30 * 1024 * 1024; // до 4 фото по ~5 МБ у base64
const MAX_PHOTO = 5 * 1024 * 1024;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const db = open({ reset: process.argv.includes('--reset') });

// ---------- допоміжне ----------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon'
};

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function send(res, status, data, headers = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new HttpError(413, 'Занадто великий запит')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new HttpError(400, 'Некоректний JSON')); }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

const str = (v, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bool = (v) => (v === true || v === 1 || v === '1' || v === 'on' ? 1 : 0);

// ---------- сесії адміністратора ----------
const sessions = new Map(); // token -> { username, expires }
const SESSION_TTL = 8 * 60 * 60 * 1000;
const loginAttempts = new Map(); // ip -> { count, until }

function getAdmin(req) {
  const token = parseCookies(req).kp_session;
  const s = token && sessions.get(token);
  if (!s) return null;
  if (s.expires < Date.now()) { sessions.delete(token); return null; }
  return s;
}

function requireAdmin(req) {
  const s = getAdmin(req);
  if (!s) throw new HttpError(401, 'Потрібно увійти');
  return s;
}

// ---------- тварини ----------
function rowToPet(r) {
  return {
    id: r.id, name: r.name, type: r.type, species: r.species, breed: r.breed, sex: r.sex, age_months: r.age_months,
    size: r.size, weight: r.weight, arrived: r.arrived, short_desc: r.short_desc, description: r.description,
    traits: JSON.parse(r.traits || '[]'), good_with_kids: !!r.good_with_kids, good_with_cats: !!r.good_with_cats,
    good_with_dogs: !!r.good_with_dogs, vaccinated: !!r.vaccinated, sterilized: !!r.sterilized, chipped: !!r.chipped,
    dewormed: !!r.dewormed, status: r.status, photos: JSON.parse(r.photos || '[]'), created_at: r.created_at,
    updated_at: r.updated_at
  };
}

function validatePet(b) {
  const errors = [];
  const pet = {
    name: str(b.name, 60),
    type: ['dog', 'cat'].includes(b.type) ? b.type : null,
    species: str(b.species, 60),
    breed: str(b.breed, 80),
    sex: ['m', 'f'].includes(b.sex) ? b.sex : null,
    age_months: Number.parseInt(b.age_months, 10),
    size: ['small', 'medium', 'large'].includes(b.size) ? b.size : null,
    weight: b.weight === '' || b.weight == null ? null : Number(b.weight),
    arrived: /^\d{4}-\d{2}-\d{2}$/.test(b.arrived || '') ? b.arrived : null,
    short_desc: str(b.short_desc, 160),
    description: str(b.description, 3000),
    traits: Array.isArray(b.traits) ? b.traits.map((t) => str(t, 30)).filter(Boolean).slice(0, 8) : [],
    good_with_kids: bool(b.good_with_kids), good_with_cats: bool(b.good_with_cats), good_with_dogs: bool(b.good_with_dogs),
    vaccinated: bool(b.vaccinated), sterilized: bool(b.sterilized), chipped: bool(b.chipped), dewormed: bool(b.dewormed),
    status: ['available', 'reserved', 'adopted'].includes(b.status) ? b.status : 'available',
    photos: Array.isArray(b.photos) ? b.photos.filter((p) => typeof p === 'string' && /^\/uploads\/[\w-]+\.(png|jpe?g|webp)$/.test(p)).slice(0, 4) : []
  };
  if (!pet.name) errors.push('Вкажіть кличку');
  if (!pet.type) errors.push('Оберіть вид тварини');
  if (!pet.sex) errors.push('Оберіть стать');
  if (!Number.isInteger(pet.age_months) || pet.age_months < 0 || pet.age_months > 360) errors.push('Вкажіть коректний вік');
  if (!pet.size) errors.push('Оберіть розмір');
  if (pet.weight != null && (!Number.isFinite(pet.weight) || pet.weight < 0 || pet.weight > 150)) errors.push('Некоректна вага');
  if (!pet.short_desc) errors.push('Додайте короткий опис для картки');
  if (errors.length) throw new HttpError(422, errors.join('. '));
  return pet;
}

const PET_COLS = ['name', 'type', 'species', 'breed', 'sex', 'age_months', 'size', 'weight', 'arrived', 'short_desc',
  'description', 'traits', 'good_with_kids', 'good_with_cats', 'good_with_dogs', 'vaccinated', 'sterilized', 'chipped',
  'dewormed', 'status', 'photos'];
const petValues = (p) => PET_COLS.map((c) => (c === 'traits' || c === 'photos' ? JSON.stringify(p[c]) : p[c]));

function getPet(id) {
  const r = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);
  return r ? rowToPet(r) : null;
}

function removeUnusedUploads(photos) {
  for (const p of photos) {
    const used = db.prepare("SELECT 1 FROM pets WHERE photos LIKE ?").get(`%"${p}"%`);
    if (!used) fs.rm(path.join(PUBLIC_DIR, p), { force: true }, () => {});
  }
}

// ---------- заявки ----------
const REQUEST_TYPES = ['adoption', 'foster', 'volunteer', 'donation'];
const PHONE_RE = /^\+?[\d\s()-]{10,20}$/;

function validateRequest(b) {
  const type = REQUEST_TYPES.includes(b.type) ? b.type : null;
  if (!type) throw new HttpError(422, 'Невідомий тип заявки');
  const r = { type, pet_id: null, name: str(b.name, 80), phone: str(b.phone, 25), option: str(b.option, 80), message: str(b.message, 1000), amount: null };
  if (type === 'donation') {
    const amount = Number.parseInt(b.amount, 10);
    if (!Number.isInteger(amount) || amount < 10 || amount > 1000000) throw new HttpError(422, 'Вкажіть суму від 10 ₴');
    r.amount = amount;
  } else {
    if (!r.name) throw new HttpError(422, 'Вкажіть ім\'я');
    if (!PHONE_RE.test(r.phone)) throw new HttpError(422, 'Вкажіть коректний номер телефону');
  }
  if (type === 'adoption') {
    const pet = getPet(Number(b.pet_id));
    if (!pet || pet.status === 'adopted') throw new HttpError(422, 'Тварину не знайдено');
    r.pet_id = pet.id;
  }
  return r;
}

// ---------- завантаження фото ----------
function saveUpload(dataUrl) {
  const m = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!m) throw new HttpError(422, 'Підтримуються лише фото PNG, JPEG або WEBP');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > MAX_PHOTO) throw new HttpError(413, 'Фото має бути до 5 МБ');
  // перевіряємо «магічні байти», щоб не зберегти не-зображення
  const sig = buf.subarray(0, 12);
  const ok = (m[1] === 'png' && sig[0] === 0x89 && sig[1] === 0x50) ||
    (m[1] === 'jpeg' && sig[0] === 0xff && sig[1] === 0xd8) ||
    (m[1] === 'webp' && sig.toString('ascii', 8, 12) === 'WEBP');
  if (!ok) throw new HttpError(422, 'Файл не схожий на зображення');
  const name = `${crypto.randomUUID()}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return `/uploads/${name}`;
}

// ---------- маршрути API ----------
async function api(req, res, url) {
  const { pathname } = url;
  const method = req.method;
  let m;

  // --- публічні ---
  if (method === 'GET' && pathname === '/api/pets') {
    const rows = db.prepare("SELECT * FROM pets WHERE status != 'adopted' ORDER BY id").all();
    return send(res, 200, rows.map(rowToPet));
  }
  if (method === 'GET' && (m = pathname.match(/^\/api\/pets\/(\d+)$/))) {
    const pet = getPet(Number(m[1]));
    if (!pet || pet.status === 'adopted') throw new HttpError(404, 'Тварину не знайдено');
    return send(res, 200, pet);
  }
  if (method === 'GET' && pathname === '/api/stats') {
    const s = db.prepare(`SELECT
      SUM(status != 'adopted') AS waiting, SUM(status = 'adopted') AS adopted FROM pets`).get();
    return send(res, 200, { waiting: s.waiting || 0, adopted: s.adopted || 0 });
  }
  if (method === 'POST' && pathname === '/api/requests') {
    const r = validateRequest(await readBody(req));
    const info = db.prepare('INSERT INTO requests (type, pet_id, name, phone, option, message, amount) VALUES (?,?,?,?,?,?,?)')
      .run(r.type, r.pet_id, r.name, r.phone, r.option, r.message, r.amount);
    return send(res, 201, { id: Number(info.lastInsertRowid) });
  }

  // --- авторизація ---
  if (method === 'POST' && pathname === '/api/admin/login') {
    const ip = req.socket.remoteAddress;
    const a = loginAttempts.get(ip);
    if (a && a.until > Date.now()) throw new HttpError(429, 'Забагато спроб. Спробуйте за хвилину');
    const b = await readBody(req);
    const row = db.prepare('SELECT * FROM admins WHERE username = ?').get(str(b.username, 60));
    if (!row || !verifyPassword(String(b.password || ''), row.password_hash, row.salt)) {
      const count = (a?.count || 0) + 1;
      loginAttempts.set(ip, { count: count >= 5 ? 0 : count, until: count >= 5 ? Date.now() + 60000 : 0 });
      throw new HttpError(401, 'Невірний логін або пароль');
    }
    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { username: row.username, expires: Date.now() + SESSION_TTL });
    return send(res, 200, { username: row.username }, {
      'Set-Cookie': `kp_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL / 1000}`
    });
  }
  if (method === 'POST' && pathname === '/api/admin/logout') {
    sessions.delete(parseCookies(req).kp_session);
    return send(res, 200, { ok: true }, { 'Set-Cookie': 'kp_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
  }
  if (method === 'GET' && pathname === '/api/admin/me') {
    const s = getAdmin(req);
    return send(res, 200, { username: s ? s.username : null });
  }

  // --- далі лише для адміністратора ---
  if (pathname.startsWith('/api/admin/')) {
    requireAdmin(req);

    if (method === 'GET' && pathname === '/api/admin/stats') {
      const p = db.prepare(`SELECT COUNT(*) AS total, SUM(status='available') AS available,
        SUM(status='reserved') AS reserved, SUM(status='adopted') AS adopted FROM pets`).get();
      const r = db.prepare("SELECT SUM(status='new') AS new_requests, COALESCE(SUM(amount),0) AS donated FROM requests").get();
      return send(res, 200, { ...p, ...r });
    }
    if (method === 'GET' && pathname === '/api/admin/pets') {
      return send(res, 200, db.prepare('SELECT * FROM pets ORDER BY id DESC').all().map(rowToPet));
    }
    if (method === 'POST' && pathname === '/api/admin/pets') {
      const pet = validatePet(await readBody(req));
      const info = db.prepare(`INSERT INTO pets (${PET_COLS.join(',')}) VALUES (${PET_COLS.map(() => '?').join(',')})`)
        .run(...petValues(pet));
      return send(res, 201, getPet(Number(info.lastInsertRowid)));
    }
    if ((m = pathname.match(/^\/api\/admin\/pets\/(\d+)$/))) {
      const id = Number(m[1]);
      const old = getPet(id);
      if (!old) throw new HttpError(404, 'Тварину не знайдено');
      if (method === 'GET') return send(res, 200, old);
      if (method === 'PUT') {
        const pet = validatePet(await readBody(req));
        db.prepare(`UPDATE pets SET ${PET_COLS.map((c) => `${c} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`)
          .run(...petValues(pet), id);
        removeUnusedUploads(old.photos.filter((p) => !pet.photos.includes(p)));
        return send(res, 200, getPet(id));
      }
      if (method === 'DELETE') {
        db.prepare('DELETE FROM pets WHERE id = ?').run(id);
        removeUnusedUploads(old.photos);
        return send(res, 200, { ok: true });
      }
    }
    if (method === 'POST' && pathname === '/api/admin/upload') {
      const b = await readBody(req);
      return send(res, 201, { url: saveUpload(b.dataUrl) });
    }
    if (method === 'GET' && pathname === '/api/admin/requests') {
      const rows = db.prepare(`SELECT r.*, p.name AS pet_name FROM requests r
        LEFT JOIN pets p ON p.id = r.pet_id ORDER BY r.id DESC`).all();
      return send(res, 200, rows.map((r) => ({ ...r })));
    }
    if ((m = pathname.match(/^\/api\/admin\/requests\/(\d+)$/))) {
      const id = Number(m[1]);
      if (method === 'PATCH') {
        const b = await readBody(req);
        if (!['new', 'in_progress', 'done'].includes(b.status)) throw new HttpError(422, 'Невідомий статус');
        const info = db.prepare('UPDATE requests SET status = ? WHERE id = ?').run(b.status, id);
        if (!info.changes) throw new HttpError(404, 'Заявку не знайдено');
        return send(res, 200, { ok: true });
      }
      if (method === 'DELETE') {
        db.prepare('DELETE FROM requests WHERE id = ?').run(id);
        return send(res, 200, { ok: true });
      }
    }
  }
  throw new HttpError(404, 'Не знайдено');
}

// ---------- статичні файли ----------
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/admin' ) { res.writeHead(301, { Location: '/admin/' }); return res.end(); }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(path.join(PUBLIC_DIR, '404.html')).on('error', () => res.end('404')).pipe(res);
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      // браузер щоразу перевіряє, чи файл не змінився, — після правок не лишається старих CSS/JS
      'Cache-Control': 'no-cache',
      'Last-Modified': st.mtime.toUTCString()
    });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    try { await api(req, res, url); }
    catch (e) {
      if (!(e instanceof HttpError)) console.error(e);
      send(res, e.status || 500, { error: e instanceof HttpError ? e.message : 'Помилка сервера' });
    }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res, url);
});

server.listen(PORT, () => {
  console.log(`Котопес працює:  http://localhost:${PORT}`);
  console.log(`Адмін-панель:    http://localhost:${PORT}/admin/`);
  // адреси для телефона / іншого пристрою в тій самій Wi-Fi мережі
  for (const list of Object.values(require('node:os').networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) {
        console.log(`У локальній мережі: http://${a.address}:${PORT}`);
      }
    }
  }
});
