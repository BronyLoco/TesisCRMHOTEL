const roomService = require('../services/roomService');

exports.createRoom = async (req, res) => {
  try {
    const room = await roomService.createRoom(req.body);
    res.status(201).json(room);
  } catch (error) {
    const status = error.message.includes('no existe') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

exports.getRoom = async (req, res) => {
  try {
    const room = await roomService.getRoomDetails(req.params.id);
    if (!room) return res.status(404).json({ error: 'Habitación no encontrada' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getRoomsByHotel = async (req, res) => {
  try {
    const rooms = await roomService.getHotelRooms(req.params.hotelId);
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const room = await roomService.updateRoom(req.params.id, req.body);
    res.json(room);
  } catch (error) {
    const status = error.message.includes('no encontrada') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

exports.deleteRoom = async (req, res) => {
  try {
    await roomService.deleteRoom(req.params.id);
    res.json({ message: 'Habitación desactivada correctamente' });
  } catch (error) {
    const status = error.message.includes('no encontrada') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

exports.createMaintenance = async (req, res) => {
  try {
    const maintenance = await roomService.createMaintenance(req.body);
    res.status(201).json(maintenance);
  } catch (error) {
    const status = error.message.includes('no existe') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

exports.getHotelSummary = async (req, res) => {
  try {
    const summary = await roomService.getHotelStatusSummary(req.params.hotelId);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAttentionRequired = async (req, res) => {
  try {
    const rooms = await roomService.getRoomsRequiringAttention(req.params.hotelId);
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
