/**
 * SCRIPT DE CRIAÇÃO DO SCHEMA
 * Responsável por criar a estrutura do banco de dados.
 * Lê o arquivo schema.sql e executa todas as queries DDL.
 * 
 * Executar: npm run schema
 */

require('dotenv').config();

const fs = require('fs/promises');
const path = require('path');
const database = require('../config/database');

async function main() {
  // Verifica se DATABASE_URL está configurada.
  if (!process.env.DATABASE_URL) {
    console.error('Configure DATABASE_URL no arquivo .env antes de executar o schema.');
    process.exit(1);
  }

  try {
    // Lê o arquivo SQL com o schema do banco.
    const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
    const schema = await fs.readFile(schemaPath, 'utf8');

    // Executa todas as queries SQL para criar tabelas e estruturas.
    await database.query(schema, [], { skipInitialization: true });
    console.log('Schema aplicado com sucesso.');
  } catch (error) {
    console.error('Erro ao aplicar schema:', error.message);
    process.exitCode = 1;
  } finally {
    
    // Fecha a conexão com o banco.
    await database.closePool();
  }
}

main();
