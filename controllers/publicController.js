/**
 * CONTROLLER DAS PÁGINAS PÚBLICAS
 * Responsável por renderizar as páginas visíveis para visitantes: home, catálogo, sobre e contato.
 */

const ProductModel = require('../models/ProductModel');
const storeInfo = require('../config/store');

/**
 * Função auxiliar: Gera mensagem amigável quando o banco está indisponível.
 * @param {Error} error - Erro capturado da operação do banco.
 * @returns {string|null} - Mensagem de erro ou null se não houver erro.
 */
function getDatabaseNotice(error) {
  if (!error) return null;
  return 'Banco de dados ainda não configurado ou indisponível. Siga o README para criar as tabelas e executar o seed.';
}

/**
 * Valida os campos do formulário de contato.
 * Verifica nome (mín. 3 chars), email (formato válido), telefone (mín. 8 chars) e mensagem (mín. 10 chars).
 * @param {Object} fields - Objeto com os campos do formulário.
 * @returns {Object} - Objeto com erros de validação por campo.
 */
function validateContact(fields) {
  const errors = {};

  if (!fields.name || fields.name.trim().length < 3) {
    errors.name = 'Informe um nome com pelo menos 3 caracteres.';
  }

  if (!fields.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    errors.email = 'Informe um email válido.';
  }

  if (!fields.phone || fields.phone.trim().length < 8) {
    errors.phone = 'Informe um telefone para contato.';
  }

  if (!fields.message || fields.message.trim().length < 10) {
    errors.message = 'Escreva uma mensagem com pelo menos 10 caracteres.';
  }

  return errors;
}

async function home(req, res) {
  // Variáveis para armazenar itens em destaque e avisos de erro.
  let featuredItems = [];
  let dbNotice = null;

  try {
    // Busca produtos e serviços ativos, limitado a 4 para destaque na home.
    featuredItems = await ProductModel.findAll({ status: 'Ativo', limit: 4 });
  } catch (error) {
    // Se houver erro, mostra aviso amigável ao usuário.
    dbNotice = getDatabaseNotice(error);
  }

  // Renderiza a página inicial com itens destacados e informações da loja.
  res.render('public/home', {
    pageTitle: 'Início',
    featuredItems,
    dbNotice,
    contactInfo: storeInfo
  });
}

/**
 * Renderiza a página institucional "Sobre a empresa".
 */
  res.render('public/about', {
    pageTitle: 'Sobre'
  });
}

/**
 * Renderiza a página de catálogo com filtros.
 * Permite busca por texto e filtro por tipo (Produto ou Serviço).
 */
async function catalog(req, res) {
  // Coleta filtros da query string: termo de busca e tipo (Produto/Serviço).
  const filters = {
    search: req.query.search || '',
    type: req.query.type || ''
  };
  let items = [];
  let dbNotice = null;

  try {
    // Busca itens aplicando filtros de busca e tipo.
    items = await ProductModel.findAll(filters);
  } catch (error) {
    // Se houver erro, mostra aviso amigável ao usuário.
    dbNotice = getDatabaseNotice(error);
  }

  // Renderiza a página com itens filtrados.
  res.render('public/catalog', {
    pageTitle: 'Produtos e Serviços',
    items,
    filters,
    dbNotice
  });
}

/**
 * Renderiza o formulário de contato vazio para o usuário preencher.
 */
  res.render('public/contact', {
    pageTitle: 'Contato',
    contactInfo: storeInfo,
    formData: {},
    errors: {}
  });
}

/**
 * Processa o envio do formulário de contato.
 * Valida dados, mostra erros se houver, ou simula envio e redireciona com mensagem de sucesso.
 */
function sendContact(req, res) {
  // Coleta dados do formulário de contato.
  const formData = {
    name: req.body.name || '',
    email: req.body.email || '',
    phone: req.body.phone || '',
    message: req.body.message || ''
  };
  
  // Valida os dados preenchidos.
  const errors = validateContact(formData);

  // Se houver erros de validação, retorna o formulário com mensagens de erro.
  if (Object.keys(errors).length > 0) {
    return res.status(422).render('public/contact', {
      pageTitle: 'Contato',
      contactInfo: storeInfo,
      formData,
      errors
    });
  }

  // Simula envio de mensagem (em uma implementação real, enviaria por email ou banco de dados).
  req.flash('success', 'Mensagem recebida com sucesso. Em breve entraremos em contato.');
  return res.redirect('/contato');
}

module.exports = {
  home,
  about,
  catalog,
  contact,
  sendContact
};
