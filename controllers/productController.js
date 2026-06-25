/**
 * CONTROLLER DE PRODUTOS/SERVIÇOS
 * Gerencia todas as ações de CRUD (Create, Read, Update, Delete) de itens no painel admin.
 * Responsável por: listar, criar, editar e deletar produtos e serviços.
 */

const ProductModel = require('../models/ProductModel');

// Constantes para validação de tipo e status de item.
const VALID_TYPES = ['Produto', 'Serviço']; // Tipos válidos de item.
const VALID_STATUS = ['Ativo', 'Inativo']; // Status válidos para exibir ou ocultar um item.

/**
 * Constrói o objeto item a partir dos dados do formulário.
 * Faz trim, converte preço para número, trata URLs vazias como null.
 * @param {Object} body - Dados do formulário (req.body).
 * @returns {Object} - Objeto item normalizado.
 */
function buildItemFromRequest(body) {
  return {
    name: (body.name || '').trim(),
    type: body.type,
    category: (body.category || '').trim(),
    description: (body.description || '').trim(),
    price: body.price === '' || body.price === undefined ? null : Number(body.price),
    image_url: (body.image_url || '').trim() || null,
    status: body.status
  };
}

/**
 * Valida os dados de um item antes de inserir/atualizar no banco.
 * Retorna objeto com erros por campo (vazio se validação passar).
 * @param {Object} item - Objeto item a validar.
 * @returns {Object} - Objeto com erros de validação por campo.
 */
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
        new URL(item.image_url); // Verifica se é uma URL externa válida.
      }
    } catch (error) {
      errors.image_url = 'Informe uma URL válida ou um caminho local iniciado com /.';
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
    item: {},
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
    await ProductModel.update(req.params.id, item);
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
  try {
    await ProductModel.delete(req.params.id);
    req.flash('success', 'Item excluído com sucesso.');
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
