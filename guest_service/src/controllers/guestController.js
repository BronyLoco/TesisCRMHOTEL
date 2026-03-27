const guestService = require('../services/guestService');

exports.getGuests = async (req, res) => {
    try {
        const { tenantId } = req.user; // Asumiendo que viene del middleware de auth
        const { search, isVip } = req.query;
        const guests = await guestService.listGuests(tenantId, { search, isVip });
        res.status(200).json(guests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.register = async (req, res) => {
    try {
        const { tenantId } = req.user;
        const guest = await guestService.registerGuest({ ...req.body, tenantId });
        res.status(201).json(guest);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const guest = await guestService.updateGuest(id, req.body);
        res.status(200).json(guest);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};