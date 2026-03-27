const router = require('express').Router();
const guestCtrl = require('../controllers/guestController');
const eventCtrl = require('../controllers/eventController');
const creditCtrl = require('../controllers/creditController');
const verifyToken = require('../middleware/auth');
const checkRole = require('../middleware/rbac');

// Definición de roles para facilitar la lectura
const STAFF = ['RECEPTIONIST', 'MANAGER', 'ADMIN'];
const MANAGEMENT = ['MANAGER', 'ADMIN'];

// --- HUÉSPEDES ---
// Lectura y registro básico permitido para todo el staff
router.get('/', verifyToken, checkRole(STAFF), guestCtrl.getGuests);
router.post('/', verifyToken, checkRole(STAFF), guestCtrl.register);
router.put('/:id', verifyToken, checkRole(STAFF), guestCtrl.update);

// --- EVENTOS / GRUPOS ---
router.get('/events', verifyToken, checkRole(STAFF), eventCtrl.getDashboardEvents);
router.patch('/events/:id/lead', verifyToken, checkRole(STAFF), eventCtrl.changeLead);
router.put('/events/:id/logistics', verifyToken, checkRole(STAFF), eventCtrl.updateLogistics);

// CRÍTICO: Solo Gerencia puede negociar precios (redondeo manual)
router.patch('/events/:id/negotiate', verifyToken, checkRole(MANAGEMENT), eventCtrl.negotiatePrice);

// --- CRÉDITO VIP ---
// CRÍTICO: Solo Gerencia puede autorizar líneas de crédito
router.post('/:guestId/credit', verifyToken, checkRole(MANAGEMENT), creditCtrl.authorizeCredit);
router.get('/:guestId/credit-status', verifyToken, checkRole(STAFF), creditCtrl.getCreditStatus);

module.exports = router;