// Робота з базою даних SQLite (вбудований модуль node:sqlite, Node.js 22.13+).
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { ADMIN, PETS, REQUESTS } = require('./seed');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'kotopes.db');

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function verifyPassword(password, hash, salt) {
  const check = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, 'hex');
  return stored.length === check.length && crypto.timingSafeEqual(stored, check);
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS pets (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  type          TEXT    NOT NULL CHECK (type IN ('dog','cat')),
  species       TEXT    NOT NULL DEFAULT '',
  breed         TEXT    NOT NULL DEFAULT '',
  sex           TEXT    NOT NULL CHECK (sex IN ('m','f')),
  age_months    INTEGER NOT NULL CHECK (age_months >= 0),
  size          TEXT    NOT NULL CHECK (size IN ('small','medium','large')),
  weight        REAL,
  arrived       TEXT,
  short_desc    TEXT    NOT NULL DEFAULT '',
  description   TEXT    NOT NULL DEFAULT '',
  traits        TEXT    NOT NULL DEFAULT '[]',
  good_with_kids INTEGER NOT NULL DEFAULT 0,
  good_with_cats INTEGER NOT NULL DEFAULT 0,
  good_with_dogs INTEGER NOT NULL DEFAULT 0,
  vaccinated    INTEGER NOT NULL DEFAULT 0,
  sterilized    INTEGER NOT NULL DEFAULT 0,
  chipped       INTEGER NOT NULL DEFAULT 0,
  dewormed      INTEGER NOT NULL DEFAULT 0,
  status        TEXT    NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','adopted')),
  photos        TEXT    NOT NULL DEFAULT '[]',
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS requests (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  type        TEXT    NOT NULL CHECK (type IN ('adoption','foster','volunteer','donation')),
  pet_id      INTEGER REFERENCES pets(id) ON DELETE SET NULL,
  name        TEXT    NOT NULL DEFAULT '',
  phone       TEXT    NOT NULL DEFAULT '',
  option      TEXT    NOT NULL DEFAULT '',
  message     TEXT    NOT NULL DEFAULT '',
  amount      INTEGER,
  status      TEXT    NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','done')),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admins (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt          TEXT NOT NULL
);
`;

function open({ reset = false } = {}) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (reset && fs.existsSync(DB_FILE)) fs.rmSync(DB_FILE);
  const fresh = !fs.existsSync(DB_FILE);
  const db = new DatabaseSync(DB_FILE);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  if (fresh) seed(db);
  syncAdmin(db);
  return db;
}

// Обліковий запис адміністратора завжди відповідає константі ADMIN у seed.js:
// змініть там логін/пароль і перезапустіть сервер — дані про тварин і заявки не зачіпаються.
function syncAdmin(db) {
  const { hash, salt } = hashPassword(ADMIN.password);
  db.exec('BEGIN');
  db.prepare('DELETE FROM admins WHERE username != ?').run(ADMIN.username);
  db.prepare(`INSERT INTO admins (username, password_hash, salt) VALUES (?,?,?)
    ON CONFLICT(username) DO UPDATE SET password_hash = excluded.password_hash, salt = excluded.salt`).run(ADMIN.username, hash, salt);
  db.exec('COMMIT');
}

function seed(db) {
  const insertPet = db.prepare(`INSERT INTO pets
    (name, type, species, breed, sex, age_months, size, weight, arrived, short_desc, description, traits,
     good_with_kids, good_with_cats, good_with_dogs, vaccinated, sterilized, chipped, dewormed, status, photos)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const ids = {};
  db.exec('BEGIN');
  for (const p of PETS) {
    const r = insertPet.run(p.name, p.type, p.species || '', p.breed, p.sex, p.age, p.size, p.weight, p.arrived,
      p.short, p.desc, JSON.stringify(p.traits), p.kids, p.cats, p.dogs, p.vaccinated, p.sterilized, p.chipped,
      p.dewormed, p.status || 'available', JSON.stringify(p.photos || []));
    ids[p.name] = Number(r.lastInsertRowid);
  }
  const insertReq = db.prepare(`INSERT INTO requests (type, pet_id, name, phone, option, message, amount, status)
    VALUES (?,?,?,?,?,?,?,?)`);
  for (const q of REQUESTS) {
    insertReq.run(q.type, q.petName ? ids[q.petName] : null, q.name, q.phone, q.option, q.message, q.amount ?? null, q.status);
  }
  db.exec('COMMIT');
}

module.exports = { open, verifyPassword, DB_FILE };
