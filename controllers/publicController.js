/**
 * CONTROLLER DAS PÁGINAS PÚBLICAS
 * Responsável por renderizar as páginas visíveis para visitantes: home, catálogo, sobre e contato.
 */

const ProductModel = require('../models/ProductModel');
const storeInfo = require('../config/store');
const defaultItems = require('../data/defaultItems');

// Valida os campos do formulário de contato.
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
    // Se o banco falhar, mantém a vitrine pública com o catálogo padrão.
    featuredItems = defaultItems.filter((item) => item.status === 'Ativo').slice(0, 4);
  }

  // Renderiza a página inicial com itens destacados e informações da loja.
  res.render('public/home', {
    pageTitle: 'Início',
    featuredItems,
    dbNotice,
    contactInfo: storeInfo
  });
}

function about(req, res) {
  // Renderiza a página institucional Sobre.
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
    // Se o banco falhar, usa os itens locais para o catálogo continuar visível aos clientes.
    const search = String(filters.search || '').trim().toLowerCase();

    items = defaultItems.filter((item) => {
      const matchesSearch = !search
        || item.name.toLowerCase().includes(search)
        || item.category.toLowerCase().includes(search)
        || item.type.toLowerCase().includes(search);
      const matchesType = !filters.type || item.type === filters.type;

      return matchesSearch && matchesType;
    });
  }

  // Renderiza a página com itens filtrados.
  res.render('public/catalog', {
    pageTitle: 'Produtos e Serviços',
    items,
    filters,
    dbNotice
  });
}

function contact(req, res) {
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
    name: String(req.body.name || ''),
    email: String(req.body.email || ''),
    phone: String(req.body.phone || ''),
    message: String(req.body.message || '')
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
