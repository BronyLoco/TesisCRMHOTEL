const hotelService = require('../services/hotelService');

exports.create = async (req, res) => {
  try {
    const hotel = await hotelService.createHotel(req.body);
    res.status(201).json(hotel);
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const hotel = await hotelService.getHotelById(req.params.id);
    res.json(hotel);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

// GET /hotels — lista todos los hoteles activos (SUPERADMIN)
exports.listAll = async (req, res) => {
  try {
    const hotels = await hotelService.getAllByTenant(req.query.tenantId);
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /hotels/tenant/:tenantId — hoteles de un tenant específico
exports.listByTenant = async (req, res) => {
  try {
    const hotels = await hotelService.getAllByTenant(req.params.tenantId);
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const updated = await hotelService.updateHotel(req.params.id, req.body);
    res.json(updated);
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

exports.deleteHotel = async (req, res) => {
  try {
    await hotelService.deleteHotel(req.params.id);
    res.json({ message: 'Hotel desactivado correctamente' });
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

// ── Staff ─────────────────────────────────────────────────────────────────

exports.listStaff = async (req, res) => {
  try {
    const staff = await hotelService.getHotelStaff(req.params.hotelId);
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.assignStaff = async (req, res) => {
  try {
    const staff = await hotelService.addStaff(req.params.hotelId, req.body);
    res.status(201).json(staff);
  } catch (error) {
    const status = error.name === 'SequelizeUniqueConstraintError' ? 409 : 400;
    res.status(status).json({ error: error.message });
  }
};

// GET /hotels/:hotelId/rooms — alias para compatibilidad con el frontend
// La lógica real vive en roomService para mantener separación de responsabilidades
exports.getRooms = async (req, res) => {
  try {
    const roomService = require('./roomService'); // lazy require para evitar circular
    const rooms = await roomService.getHotelRooms(req.params.hotelId);
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.removeStaff = async (req, res) => {
  try {
    await hotelService.removeStaff(req.params.hotelId, req.params.userId);
    res.json({ message: 'Staff desasignado correctamente' });
  } catch (error) {
    const status = error.message.includes('no encontrada') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};
