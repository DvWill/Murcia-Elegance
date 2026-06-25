const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const database = require('./database');

const isProduction = process.env.NODE_ENV === 'production';

function createStore() {
  if (!database.isDatabaseConfigured) {
    return undefined;
  }

  return new pgSession({
    pool: database.getPool(),
    tableName: 'user_sessions',
    createTableIfMissing: true,
    pruneSessionInterval: 60 * 60
  });
}

const sessionOptions = {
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
