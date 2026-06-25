/**
 * MIDDLEWARES DE AUTENTICAÇÃO
 *
 * Funções intermediárias usadas pelas rotas para permitir ou bloquear acesso
 * conforme a existência de usuário salvo na sessão.
 */

// Protege rotas administrativas: sem usuário na sessão, manda para /login.
function ensureAuthenticated(req, res, next) {
  if (req.session.user) {
    return next();
  }

  req.flash('error', 'Faça login para acessar a área administrativa.');
  return res.redirect('/login');
}

// Evita que um usuário já logado veja a tela de login novamente.
function redirectIfAuthenticated(req, res, next) {
  if (req.session.user) {
    return res.redirect('/admin');
  }

  return next();
}

module.exports = {
  ensureAuthenticated,
  redirectIfAuthenticated
};
