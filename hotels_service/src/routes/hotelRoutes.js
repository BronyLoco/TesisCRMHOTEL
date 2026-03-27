const express = require('express');
const router  = express.Router();
const hotelController = require('../controllers/hotelController');

// Rutas estáticas PRIMERO — antes de las rutas con parámetros dinámicos
router.get('/',                        hotelController.listAll);
router.get('/tenant/:tenantId',        hotelController.listByTenant);

// Rutas con parámetro dinámico
router.post('/',                       hotelController.create);
router.get('/:id',                     hotelController.getById);
router.put('/:id',                     hotelController.update);
router.delete('/:id',                  hotelController.deleteHotel);

// Alias para el frontend: GET /hotels/:hotelId/rooms
router.get('/:hotelId/rooms',            hotelController.getRooms);

// Staff
router.get('/:hotelId/staff',          hotelController.listStaff);
router.post('/:hotelId/staff',         hotelController.assignStaff);
router.delete('/:hotelId/staff/:userId', hotelController.removeStaff);

module.exports = router;
