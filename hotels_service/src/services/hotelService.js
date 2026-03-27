const { Hotel, HotelStaff } = require('../models');
const axios = require('axios');

const SAAS_SERVICE_URL = process.env.SAAS_SERVICE_URL || 'http://saas-service:3000/api/tenants';

exports.createHotel = async (data) => {
  // Validar que el Tenant existe y está activo
  try {
    const response = await axios.get(`${SAAS_SERVICE_URL}/${data.tenantId}`);
    if (response.data?.status === 'CANCELLED' || response.data?.status === 'SUSPENDED') {
      throw new Error('El tenant está inactivo');
    }
  } catch (error) {
    if (error.message === 'El tenant está inactivo') throw error;
    throw new Error('Tenant no encontrado o inactivo');
  }
  return await Hotel.create(data);
};

exports.getHotelById = async (id) => {
  const hotel = await Hotel.findByPk(id, {
    include: [{ model: HotelStaff, as: 'staff' }]
  });
  if (!hotel) throw new Error('Hotel no encontrado');
  return hotel;
};

exports.getAllByTenant = async (tenantId) => {
  return await Hotel.findAll({
    where: { tenantId, isActive: true }
  });
};

exports.updateHotel = async (id, data) => {
  const hotel = await Hotel.findByPk(id);
  if (!hotel) throw new Error('Hotel no encontrado');
  return await hotel.update(data);
};

// Soft delete via paranoid:true en el modelo — marca deletedAt
exports.deleteHotel = async (id) => {
  const hotel = await Hotel.findByPk(id);
  if (!hotel) throw new Error('Hotel no encontrado');
  await hotel.destroy(); // paranoid: true → soft delete
};

// ── Staff ─────────────────────────────────────────────────────────────────

exports.addStaff = async (hotelId, staffData) => {
  const hotel = await Hotel.findByPk(hotelId);
  if (!hotel) throw new Error('Hotel no encontrado');

  return await HotelStaff.create({
    hotelId:  parseInt(hotelId),
    userId:   staffData.userId,
    role:     staffData.role
  });
};

exports.getHotelStaff = async (hotelId) => {
  return await HotelStaff.findAll({
    where: { hotelId, isActive: true }
  });
};

exports.removeStaff = async (hotelId, userId) => {
  const staff = await HotelStaff.findOne({ where: { hotelId, userId } });
  if (!staff) throw new Error('Asignación no encontrada');
  return await staff.update({ isActive: false });
};
