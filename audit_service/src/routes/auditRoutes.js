const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');

/**
 * @section RUTAS DE AUDITORÍA CENTRALIZADA
 */

// 1. Registro de eventos
// Usado internamente por otros microservicios (Guest, Reservations, Billing, etc.)
router.post('/record', auditController.recordEvent);

// 2. Consultas para el Dashboard (Panel de Administración)
// Permite filtrado por fechas, servicios y severidad con paginación
router.get('/dashboard', auditController.getDashboardData);

// 3. Estadísticas Rápidas (Widgets)
// Retorna conteos totales y eventos críticos para el tenant
router.get('/stats', auditController.getStats);

// 4. Historial específico de una entidad (Timeline de Tesis)
// Ejemplo: /api/audit/timeline/Guest/101
// Permite rastrear todos los cambios que ha sufrido un objeto específico en el tiempo
router.get('/timeline/:entityType/:entityId', auditController.getTimeline);

// 5. Consulta simple de logs (Legacy/Debug)
router.get('/logs', auditController.getLogs);

module.exports = router;