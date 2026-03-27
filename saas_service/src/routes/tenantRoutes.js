const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');

// Registro y gestión sin middlewares de seguridad
// Las rutas aquí son relativas a /api/tenants que se define en app.js
router.post('/', tenantController.register); // POST /api/tenants // POST /api/tenants/ (fallback con slash)
router.get('/', tenantController.getAll); // GET /api/tenants // GET /api/tenants/ (fallback con slash)
router.get('/:id', tenantController.getById); // GET /api/tenants/:id
router.delete('/:id', tenantController.remove); // DELETE /api/tenants/:id
router.delete('/:id/permanent', tenantController.permanentRemove); // DELETE /api/tenants/:id/permanent

module.exports = router;