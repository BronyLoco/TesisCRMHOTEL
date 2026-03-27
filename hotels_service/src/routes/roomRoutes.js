const express = require('express');
const router  = express.Router();
const roomController = require('../controllers/roomController');

// IMPORTANTE: las rutas estáticas y específicas SIEMPRE antes de /:id
// Si /:id va primero, Express lo captura todo y las rutas más específicas
// como /hotel/:hotelId nunca se alcanzan.

// Dashboard — rutas específicas primero
router.get('/hotel/:hotelId/summary',            roomController.getHotelSummary);
router.get('/hotel/:hotelId/attention-required', roomController.getAttentionRequired);

// Listado por hotel
router.get('/hotel/:hotelId',                    roomController.getRoomsByHotel);

// Mantenimiento — ruta específica antes de /:id
router.post('/maintenance',                      roomController.createMaintenance);

// CRUD de habitación individual
router.post('/',                                 roomController.createRoom);
router.get('/:id',                               roomController.getRoom);
router.put('/:id',                               roomController.updateRoom);
router.delete('/:id',                            roomController.deleteRoom);

module.exports = router;
