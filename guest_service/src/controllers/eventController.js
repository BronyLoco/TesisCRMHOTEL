const eventService = require('../services/eventService');

exports.getDashboardEvents = async (req, res) => {
    try {
        const { hotelId, tenantId } = req.user;
        const events = await eventService.listEventsForDashboard(hotelId, tenantId);
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.negotiatePrice = async (req, res) => {
    try {
        const { id } = req.params;
        const { agreedPrice, reason } = req.body;
        const { id: userId, firstName } = req.user;

        // Log de lo que recibimos para debugear en consola
        console.log('DEBUG - Datos recibidos en controller:', { id, agreedPrice, reason, userId, firstName });

        const result = await eventService.applyManualDiscount(id, {
            agreedPrice,
            reason,
            approvedByUserId: userId,
            approvedByName: firstName // Si esto es undefined, fallará el NOT NULL de la DB
        });
        res.status(200).json(result);
    } catch (error) {
        // Log detallado del error de Sequelize
        console.error('❌ Error en negotiatePrice:', error.message);
        if (error.errors) {
            console.error('Detalles de validación:', error.errors.map(e => e.message));
        }
        res.status(400).json({ 
            error: error.message,
            details: error.errors ? error.errors.map(e => e.message) : undefined 
        });
    }
};
exports.changeLead = async (req, res) => {
    try {
        const { id } = req.params;
        const { newGuestId } = req.body;
        const event = await eventService.reassignLeadGuest(id, newGuestId);
        res.status(200).json(event);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateLogistics = async (req, res) => {
    try {
        const { id } = req.params;
        const event = await eventService.updateEventLogistics(id, req.body);
        res.status(200).json(event);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};