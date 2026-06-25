/**
 * ROTAS ADMINISTRATIVAS
 * Todas as rotas aqui requerem autenticação.
 * Inclui dashboard e gerenciamento de produtos/serviços (CRUD).
 */

const express = require('express');
const adminController = require('../controllers/adminController');
const productController = require('../controllers/productController');

const router = express.Router();

// ===== DASHBOARD =====
router.get('/', adminController.dashboard); // Dashboard principal.
router.get('/dashboard', adminController.dashboard); // Alias da rota do dashboard.

// ===== GERENCIAMENTO DE PRODUTOS/SERVIÇOS =====
router.get('/items', productController.index); // Lista de itens.
router.get('/items/new', productController.createForm); // Formulário de novo item.
router.post('/items', productController.store); // Cria item.
router.get('/items/:id/edit', productController.editForm); // Formulário de edição.
router.post('/items/:id', productController.update); // Atualiza item.
router.post('/items/:id/delete', productController.remove); // Exclui item.

module.exports = router;
