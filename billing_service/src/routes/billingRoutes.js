const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');

// REVISA ESTA LÍNEA: Asegúrate de que 'authorize' esté dentro de las llaves
const { verifyToken, authorize } = require('../middleware/auth'); 

// Todas las rutas requieren token
router.use(verifyToken);

// Folios
router.post('/folios', authorize('ADMIN', 'RECEPTIONIST'), billingController.createFolio);
router.get('/folios/:id', authorize('ADMIN', 'RECEPTIONIST', 'SUPERADMIN'), billingController.getFolio);

// Cargos
router.post('/folios/:folioId/charges', authorize('ADMIN', 'RECEPTIONIST'), billingController.addCharge);
router.patch('/charges/:chargeId/void', authorize('ADMIN'), billingController.voidCharge);

// Pagos y Cierre

router.patch('/folios/:id/close', authorize('ADMIN', 'RECEPTIONIST'), billingController.closeFolio);

router.patch('/folios/:id/status', billingController.updateStatus);
router.post('/payments', billingController.createPayment);

router.patch('/payments/:id/void', billingController.voidPayment);
module.exports = router;