const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// GUESTS_SERVICE
const GroupEvent = sequelize.define('GroupEvent', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  tenantId: { type: DataTypes.INTEGER, allowNull: false },
  hotelId:  { type: DataTypes.INTEGER, allowNull: false },

  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false, unique: true },

  leadGuestId:    { type: DataTypes.INTEGER, allowNull: true },
  expectedGuests: { type: DataTypes.INTEGER, defaultValue: 0 },
  startDate:      { type: DataTypes.DATEONLY, allowNull: false },
  endDate:        { type: DataTypes.DATEONLY, allowNull: false },

  status: {
    type: DataTypes.ENUM('OPEN', 'CONFIRMED', 'CLOSED', 'CANCELLED', 'COMPLETED'),
    defaultValue: 'OPEN',
    allowNull: false
  },

  // Precio original calculado automáticamente
  // suma de (ReservationRoom.pricePerNight × noches) de todas las habitaciones del grupo
  // Se guarda como snapshot inmutable al confirmar el grupo — no se recalcula
  originalTotal: { type: DataTypes.DECIMAL(10, 2), allowNull: true },

  // Precio final negociado con el dueño
  // Historial completo de negociaciones en GroupEventDiscount
  agreedPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: true },

  roomRequirements: { type: DataTypes.JSONB, defaultValue: [] },
  notes:            { type: DataTypes.TEXT, allowNull: true },

}, { timestamps: true });

module.exports = GroupEvent;
