/**
 * CONTROLLER DE PRODUTOS/SERVIÇOS
 * Gerencia todas as ações de CRUD (Create, Read, Update, Delete) de itens no painel admin.
 * Responsável por: listar, criar, editar e deletar produtos e serviços.
 */

const ProductModel = require('../models/ProductModel');

// Constantes para validação de tipo e status de item.
const VALID_TYPES = ['Produto', 'Serviço']; // Tipos válidos de item.
const VALID_STATUS = ['Ativo', 'Inativo']; // Status válidos para exibir ou ocultar um item.

function isValidUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''));
}

function parsePrice(value) {
  if (value === '' || value === undefined || value === null) {
    return null;
  }

  return Number(String(value).replace(',', '.'));
}

// Constrói o objeto item a partir do corpo da requisição.
function buildItemFromRequest(body) {
  return {
    name: String(body.name || '').trim(),
    type: String(body.type || '').trim(),
    category: String(body.category || '').trim(),
    description: String(body.description || '').trim(),
    price: parsePrice(body.price),
    image_url: String(body.image_url || '').trim() || null,
    status: String(body.status || 'Ativo').trim()
  };
}

// Valida os dados enviados pelo formulário de item.
function validateItem(item) {
  const errors = {};

  if (!item.name || item.name.length < 3) {
    errors.name = 'Informe um nome com pelo menos 3 caracteres.';
  }

  if (!VALID_TYPES.includes(item.type)) {
    errors.type = 'Escolha Produto ou Serviço.';
  }

  if (!item.category || item.category.length < 2) {
    errors.category = 'Informe uma categoria.';
  }

  if (!item.description || item.description.length < 10) {
    errors.description = 'Descreva o item com pelo menos 10 caracteres.';
  }

  if (item.price === null || Number.isNaN(item.price) || item.price < 0) {
    errors.price = 'Informe um preço válido igual ou maior que zero.';
  }

  if (!VALID_STATUS.includes(item.status)) {
    errors.status = 'Escolha Ativo ou Inativo.';
  }

  if (item.image_url) {
    try {
      if (!item.image_url.startsWith('/')) {
        const imageUrl = new URL(item.image_url);

        if (!['http:', 'https:'].includes(imageUrl.protocol)) {
          throw new Error('Protocolo inválido');
        }
      }
    } catch (error) {
      errors.image_url = 'Informe uma URL http(s) válida ou um caminho local iniciado com /.';
    }
  }

  return errors;
}

/**
 * LIST - Renderiza a página de listagem de produtos com filtros.
 * Permite filtro por busca de texto e tipo (Produto/Serviço).
 */
async function index(req, res) {
  const filters = {
    search: req.query.search || '',
    type: req.query.type || ''
  };

  try {
    const items = await ProductModel.findAll(filters);

    return res.render('admin/items', {
      pageTitle: 'Produtos e Serviços',
      layout: 'layouts/admin',
      items,
      filters,
      dbError: null
    });
  } catch (error) {
    return res.render('admin/items', {
      pageTitle: 'Produtos e Serviços',
      layout: 'layouts/admin',
      items: [],
      filters,
      dbError: 'Não foi possível listar os itens. Confira a configuração do Neon PostgreSQL.'
    });
  }
}

/**
 * CREATE FORM - Renderiza o formulário vazio para criar um novo item.
 */
function createForm(req, res) {
  res.render('admin/item-form', {
    pageTitle: 'Novo item',
    layout: 'layouts/admin',
    mode: 'create',
    item: {
      type: 'Produto',
      status: 'Ativo'
    },
    errors: {}
  });
}

/**
 * CREATE (STORE) - Processa o envio do formulário de novo item.
 * Valida dados, trata erros e insere no banco se tudo estiver ok.
 */
async function store(req, res) {
  const item = buildItemFromRequest(req.body);
  const errors = validateItem(item);

  // Se houver erros de validação, retorna o formulário com mensagens de erro.
  if (Object.keys(errors).length > 0) {
    return res.status(422).render('admin/item-form', {
      pageTitle: 'Novo item',
      layout: 'layouts/admin',
      mode: 'create',
      item,
      errors
    });
  }

  try {
    // Insere o item no banco.
    await ProductModel.create(item);
    req.flash('success', 'Item cadastrado com sucesso.');
    return res.redirect('/admin/items');
  } catch (error) {
    // Se houver erro no banco, mostra mensagem amigável.
    errors.general = 'Não foi possível cadastrar o item. Confira a conexão com o Neon PostgreSQL.';
    return res.status(500).render('admin/item-form', {
      pageTitle: 'Novo item',
      layout: 'layouts/admin',
      mode: 'create',
      item,
      errors
    });
  }
}

/**
 * EDIT FORM - Renderiza o formulário preenchido com dados do item para edição.
 * Busca o item no banco e valida se existe.
 */
async function editForm(req, res) {
  if (!isValidUuid(req.params.id)) {
    req.flash('error', 'Item inválido.');
    return res.redirect('/admin/items');
  }

  try {
    const item = await ProductModel.findById(req.params.id);

    // Se item não existe, mostra erro e redireciona.
    if (!item) {
      req.flash('error', 'Item não encontrado.');
      return res.redirect('/admin/items');
    }

    return res.render('admin/item-form', {
      pageTitle: 'Editar item',
      layout: 'layouts/admin',
      mode: 'edit',
      item,
      errors: {}
    });
  } catch (error) {
    req.flash('error', 'Não foi possível carregar o item.');
    return res.redirect('/admin/items');
  }
}

/**
 * UPDATE - Processa o envio do formulário de edição de item.
 * Valida dados, trata erros e atualiza no banco se tudo estiver ok.
 */
async function update(req, res) {
  if (!isValidUuid(req.params.id)) {
    req.flash('error', 'Item inválido.');
    return res.redirect('/admin/items');
  }

  const item = buildItemFromRequest(req.body);
  const errors = validateItem(item);

  // Se houver erros de validação, retorna o formulário com mensagens de erro.
  if (Object.keys(errors).length > 0) {
    return res.status(422).render('admin/item-form', {
      pageTitle: 'Editar item',
      layout: 'layouts/admin',
      mode: 'edit',
      item: {
        ...item,
        id: req.params.id
      },
      errors
    });
  }

  try {
    // Atualiza item existente no banco.
    const updatedItem = await ProductModel.update(req.params.id, item);

    if (!updatedItem) {
      req.flash('error', 'Item não encontrado.');
      return res.redirect('/admin/items');
    }

    req.flash('success', 'Item atualizado com sucesso.');
    return res.redirect('/admin/items');
  } catch (error) {
    // Se houver erro no banco, mostra mensagem amigável.
    errors.general = 'Não foi possível atualizar o item.';
    return res.status(500).render('admin/item-form', {
      pageTitle: 'Editar item',
      layout: 'layouts/admin',
      mode: 'edit',
      item: {
        ...item,
        id: req.params.id
      },
      errors
    });
  }
}

/**
 * DELETE (REMOVE) - Exclui um item do banco.
 * Trata erros e redireciona para listagem com mensagem de feedback.
 */
async function remove(req, res) {
  if (!isValidUuid(req.params.id)) {
    req.flash('error', 'Item inválido.');
    return res.redirect('/admin/items');
  }

  try {
    const wasDeleted = await ProductModel.delete(req.params.id);

    req.flash(
      wasDeleted ? 'success' : 'error',
      wasDeleted ? 'Item excluído com sucesso.' : 'Item não encontrado.'
    );
  } catch (error) {
    req.flash('error', 'Não foi possível excluir o item.');
  }

  return res.redirect('/admin/items');
}

module.exports = {
  index,
  createForm,
  store,
  editForm,
  update,
  remove
};
