/**
 * MODEL DE USUÁRIOS
 * Gerencia operações de CRUD de usuários administrativos.
 * Oferece métodos para buscar usuários por email ou ID, e criar novos usuários.
 */

const database = require('../config/database');

class UserModel {
  /**
   * Busca um usuário por email.
   * Retorna também o hash da senha para validação durante login.
   * @param {string} email - Email do usuário.
   * @returns {Object|null} - Dados do usuário ou null se não encontrado.
   */
  static async findByEmail(email) {
    const result = await database.query(
      `
        select id, name, email, password_hash, created_at
        from users
        where email = $1
      `,
      [String(email).trim().toLowerCase()]
    );

    return result.rows[0] || null;
  }

  /**
   * Busca um usuário por ID.
   * @param {number} id - ID do usuário.
   * @returns {Object|null} - Dados do usuário ou null se não encontrado.
   */
  static async findById(id) {
    const result = await database.query(
      `
        select id, name, email, created_at
        from users
        where id = $1
      `,
      [id]
    );

    return result.rows[0] || null;
  }

  /**
   * Cria um novo usuário no banco.
   * @param {Object} user - Objeto com dados: name, email, passwordHash.
   * @returns {Object} - Dados do usuário criado.
   */
  static async create(user) {
    const result = await database.query(
      `
        insert into users (name, email, password_hash)
        values ($1, $2, $3)
        returning id, name, email, created_at
      `,
      [user.name, String(user.email).trim().toLowerCase(), user.passwordHash]
    );

    return result.rows[0];
  }
}

module.exports = UserModel;
