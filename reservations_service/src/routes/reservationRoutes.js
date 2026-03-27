const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { verifyToken, authorize } = require('../middlewares/authMiddleware');

// Todas las rutas de reservas requieren estar logueado
router.use(verifyToken);

// CRUD de Reservas
router.post('/', authorize('ADMIN', 'RECEPTIONIST', 'SUPERADMIN'), reservationController.create);
router.get('/', authorize('ADMIN', 'RECEPTIONIST', 'SUPERADMIN'), reservationController.getAll);
router.get('/:id', authorize('ADMIN', 'RECEPTIONIST', 'SUPERADMIN'), reservationController.getById);
router.patch('/:id/status', authorize('ADMIN', 'RECEPTIONIST', 'SUPERADMIN'), reservationController.updateStatus);
router.patch('/rooms/:reservationRoomId/reassign', authorize('ADMIN', 'SUPERADMIN'), reservationController.reassignRoom);
router.post('/:id/bulk-checkin', authorize('RECEPTIONIST', 'ADMIN'), reservationController.bulkCheckIn);
router.post('/:id/cancel', authorize('ADMIN', 'RECEPTIONIST'), reservationController.cancelReservation);
router.patch('/:id/extend', authorize('ADMIN', 'RECEPTIONIST'), reservationController.extendStay);

module.exports = router;