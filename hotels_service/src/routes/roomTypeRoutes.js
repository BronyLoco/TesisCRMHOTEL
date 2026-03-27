const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/roomTypeController');

// Rutas estáticas antes de las dinámicas
router.get('/available', controller.listAvailable); // ?tenantId=&hotelId=
router.get('/',          controller.list);           // ?tenantId=&hotelId=
router.post('/',         controller.create);

router.get('/:id',    controller.getById);
router.put('/:id',    controller.update);
router.delete('/:id', controller.delete);

module.exports = router;
