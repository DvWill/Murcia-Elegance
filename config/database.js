const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const fs = require('fs/promises');
const path = require('path');

const connectionString = process.env.DATABASE_URL;
const shouldUseSsl = connectionString && !/sslmode=disable/i.test(connectionString);

let pool = null;
let initializationPromise = null;

if (connectionString) {
  pool = new Pool({
    connectionString,
    max: process.env.VERCEL === '1' ? 1 : 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: shouldUseSsl ? { rejectUnauthorized: false } : false
  });
}

function getPool() {
  if (!pool) {
    throw new Error('Banco de dados não configurado. Informe DATABASE_URL no ambiente.');
  }

  return pool;
}

async function seedAdminUser() {
  const name = process.env.ADMIN_NAME || 'Administrador Manvielle';
  const email = String(process.env.ADMIN_EMAIL || 'admin@manvielleelegance.com.br').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const passwordHash = await bcrypt.hash(password, 10);

  await pool.query(
    `
      insert into public.users (name, email, password_hash)
      values ($1, $2, $3)
      on conflict (email)
      do update set
        name = excluded.name,
        password_hash = excluded.password_hash
    `,
    [name, email, passwordHash]
  );
}

async function initializeDatabase() {
  if (!pool || process.env.DB_AUTO_INIT === 'false') {
    return;
  }

  const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');

  await pool.query(schema);
  await seedAdminUser();
}

async function ensureInitialized() {
  if (!pool || process.env.DB_AUTO_INIT === 'false') {
    return;
  }

  if (!initializationPromise) {
    initializationPromise = initializeDatabase().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  await initializationPromise;
}

async function query(text, params = [], options = {}) {
  const databasePool = getPool();

  if (!options.skipInitialization) {
    await ensureInitialized();
  }

  return databasePool.query(text, params);
}

async function closePool() {
  if (pool) {
    await pool.end();
  }

  pool = null;
  initializationPromise = null;
}

module.exports = {
  query,
  getPool,
  ensureInitialized,
  closePool,
  isDatabaseConfigured: Boolean(pool)
};
