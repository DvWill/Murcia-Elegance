/**
 * CONFIGURAÇÃO DO BANCO DE DADOS
 *
 * Centraliza a conexão PostgreSQL usada pelos Models, scripts e deploy.
 * Também prepara automaticamente tabelas, usuário admin e itens padrão quando
 * a aplicação sobe em produção com `DATABASE_URL` configurada.
 */
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const fs = require('fs/promises');
const path = require('path');
const defaultItems = require('../data/defaultItems');

// Connection string do Neon/PostgreSQL. Sem ela, o site público usa fallback local.
const connectionString = process.env.DATABASE_URL;
const shouldUseSsl = connectionString && !/sslmode=disable/i.test(connectionString);

let pool = null;
let initializationPromise = null;

if (connectionString) {
  // Em ambiente serverless, usar poucas conexões evita estourar o limite do banco.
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

// Garante que sempre exista um usuário administrativo inicial para acessar o painel.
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

// Garante que a vitrine pública tenha produtos cadastrados em bancos recém-criados.
async function seedDefaultItems() {
  for (const item of defaultItems) {
    const existingResult = await pool.query(
      'select id from public.items where name = $1 limit 1',
      [item.name]
    );

    if (existingResult.rows.length) {
      await pool.query(
        `
          update public.items
          set
            type = $1,
            category = $2,
            description = $3,
            price = $4,
            image_url = $5,
            status = $6,
            updated_at = now()
          where id = $7
        `,
        [item.type, item.category, item.description, item.price, item.image_url, item.status, existingResult.rows[0].id]
      );
      continue;
    }

    await pool.query(
      `
        insert into public.items (name, type, category, description, price, image_url, status)
        values ($1, $2, $3, $4, $5, $6, $7)
      `,
      [item.name, item.type, item.category, item.description, item.price, item.image_url, item.status]
    );
  }
}

async function initializeDatabase() {
  if (!pool || process.env.DB_AUTO_INIT === 'false') {
    return;
  }

  const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');

  // O advisory lock evita que duas funções serverless tentem popular o banco ao mesmo tempo.
  await pool.query('select pg_advisory_lock(884211)');

  try {
    await pool.query(schema);
    await seedAdminUser();
    await seedDefaultItems();
  } finally {
    await pool.query('select pg_advisory_unlock(884211)');
  }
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

// Todas as queries passam por aqui para que a inicialização automática rode uma única vez.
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
