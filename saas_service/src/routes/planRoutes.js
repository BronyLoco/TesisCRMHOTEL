const express = require('express');
const router = express.Router();
const planController = require('../controllers/planController');

// Todas las rutas son ahora públicas para facilitar tus pruebas
router.get('/public', planController.getPublicPlans);
router.post('/', planController.createPlan);
router.put('/:id', planController.updatePlan);
router.delete('/:id', planController.deletePlan);

module.exports = router;