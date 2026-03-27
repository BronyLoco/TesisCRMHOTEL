const roomTypeService = require('../services/roomTypeService');

// GET /room-types?tenantId=&hotelId=
// Si hotelId presente → tipos del hotel. Si no → tipos base del tenant.
exports.list = async (req, res) => {
  try {
    const { tenantId, hotelId } = req.query;
    if (!tenantId) return res.status(400).json({ error: 'tenantId es requerido' });

    const types = await roomTypeService.getRoomTypes(tenantId, hotelId);
    res.json(types);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /room-types/available?tenantId=&hotelId=
// Devuelve tipos base + personalizaciones del hotel (todo lo visible para ese hotel)
exports.listAvailable = async (req, res) => {
  try {
    const { tenantId, hotelId } = req.query;
    if (!tenantId || !hotelId) {
      return res.status(400).json({ error: 'tenantId y hotelId son requeridos' });
    }
    const types = await roomTypeService.getAvailableRoomTypes(tenantId, hotelId);
    res.json(types);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const type = await roomTypeService.getRoomTypeById(req.params.id);
    res.json(type);
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 500;
    res.status(status).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const type = await roomTypeService.createRoomType(req.body);
    res.status(201).json(type);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const type = await roomTypeService.updateRoomType(req.params.id, req.body);
    res.json(type);
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await roomTypeService.deleteRoomType(req.params.id);
    res.json({ message: 'Tipo de habitación desactivado correctamente' });
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};
