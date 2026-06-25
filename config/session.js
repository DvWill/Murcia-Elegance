/**
 * CONFIGURAÇÃO DE SESSÃO
 *
 * Define como o login administrativo fica salvo entre requisições.
 * Em produção, usa PostgreSQL como storage para funcionar bem na Vercel.
 * Em desenvolvimento sem banco, cai para o MemoryStore padrão do Express.
 */
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const database = require('./database');

const isProduction = process.env.NODE_ENV === 'production';

function createStore() {
  // Sem DATABASE_URL não há pool disponível; nesse caso, o Express usa store em memória.
  if (!database.isDatabaseConfigured) {
    return undefined;
  }

  // Tabela dedicada às sessões para que o login não dependa da memória do servidor.
  return new pgSession({
    pool: database.getPool(),
    tableName: 'user_sessions',
    createTableIfMissing: true,
    pruneSessionInterval: 60 * 60
  });
}

const sessionOptions = {
  // Nome do cookie enviado ao navegador depois do login.
  name: 'murcia.sid',
  secret: process.env.SESSION_SECRET || 'troque-este-segredo-em-producao',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: 1000 * 60 * 60 * 2
  }
};

const store = createStore();

if (store) {
  sessionOptions.store = store;
}

module.exports = session(sessionOptions);
