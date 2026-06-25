/**
 * MODEL DE PRODUTOS/ITENS
 * Gerencia operações de CRUD (Create, Read, Update, Delete) na tabela 'items' do banco.
 * Oferece métodos para buscar, criar, editar e deletar produtos e serviços.
 */

const database = require('../config/database');

// Constantes para validação de tipo e status de item.
const VALID_TYPES = ['Produto', 'Serviço'];
const VALID_STATUS = ['Ativo', 'Inativo'];

function normalizeSearchTerm(term = '') {
  return String(term).trim().replace(/[,%]/g, '');
}

function normalizeLimit(limit) {
  const parsedLimit = Number(limit);

  if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
    return null;
  }

  return Math.min(parsedLimit, 100);
}

class ProductModel {
  // Lista itens do catálogo com filtros opcionais de busca, tipo, status e limite.
  static async findAll(filters = {}) {
    const search = normalizeSearchTerm(filters.search);
    const type = filters.type && VALID_TYPES.includes(filters.type) ? filters.type : null;
    const limit = normalizeLimit(filters.limit);
    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(name ilike $${params.length} or category ilike $${params.length} or type ilike $${params.length})`);
    }

    if (type) {
      params.push(type);
      conditions.push(`type = $${params.length}`);
    }

    if (filters.status && VALID_STATUS.includes(filters.status)) {
      params.push(filters.status);
      conditions.push(`status = $${params.length}`);
    }

    const whereClause = conditions.length ? `where ${conditions.join(' and ')}` : '';
    let sql = `
      select id, name, type, category, description, price, image_url, status, created_at, updated_at
      from items
      ${whereClause}
      order by created_at desc
    `;

    if (limit) {
      params.push(limit);
      sql += ` limit $${params.length}`;
    }

    const result = await database.query(sql, params);
    return result.rows;
  }

  // Busca um único item pelo ID para preencher formulário de edição.
  static async findById(id) {
    const result = await database.query(
      `
        select id, name, type, category, description, price, image_url, status, created_at, updated_at
        from items
        where id = $1
      `,
      [id]
    );

    return result.rows[0] || null;
  }

  // Insere um novo produto/serviço no banco.
  static async create(item) {
    const result = await database.query(
      `
        insert into items (name, type, category, description, price, image_url, status)
        values ($1, $2, $3, $4, $5, $6, $7)
        returning id, name, type, category, description, price, image_url, status, created_at, updated_at
      `,
      [item.name, item.type, item.category, item.description, item.price, item.image_url, item.status]
    );

    return result.rows[0];
  }

  // Atualiza um produto/serviço existente e devolve null se o ID não existir.
  static async update(id, item) {
    const result = await database.query(
      `
        update items
        set
          name = $1,
          type = $2,
          category = $3,
          description = $4,
          price = $5,
          image_url = $6,
          status = $7,
          updated_at = now()
        where id = $8
        returning id, name, type, category, description, price, image_url, status, created_at, updated_at
      `,
      [item.name, item.type, item.category, item.description, item.price, item.image_url, item.status, id]
    );

    return result.rows[0] || null;
  }

  // Remove um produto/serviço e informa se alguma linha foi realmente apagada.
  static async delete(id) {
    const result = await database.query('delete from items where id = $1', [id]);
    return result.rowCount > 0;
  }

  // Calcula números usados nos cards do dashboard administrativo.
  static async getStats() {
    const result = await database.query(`
      select
        count(*)::int as total,
        count(*) filter (where type = 'Produto')::int as products,
        count(*) filter (where type = 'Serviço')::int as services,
        count(*) filter (where status = 'Ativo')::int as active
      from items
    `);

    return result.rows[0] || {
      total: 0,
      products: 0,
      services: 0,
      active: 0
    };
  }
}

module.exports = ProductModel;
