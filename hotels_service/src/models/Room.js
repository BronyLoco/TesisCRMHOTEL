const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// ROOMS_SERVICE
const Room = sequelize.define('Room', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  hotelId:    { type: DataTypes.INTEGER, allowNull: false }, // FK → Hotel
  tenantId:   { type: DataTypes.INTEGER, allowNull: false },
  roomTypeId: { type: DataTypes.INTEGER, allowNull: true },  // FK → RoomType

  // number único POR hotel, no globalmente
  number:  { type: DataTypes.STRING, allowNull: false },
  floor:   { type: DataTypes.STRING, allowNull: true },
  section: { type: DataTypes.STRING, allowNull: true }, // "Ala Norte", "Sur"

  status: {
    type: DataTypes.ENUM(
      'AVAILABLE',
      'OCCUPIED',
      'PARTIALLY_OCCUPIED',
      'RESERVED',        // agregado: bloqueada por reserva futura
      'DIRTY',
      'MAINTENANCE',
      'OUT_OF_SERVICE'
    ),
    defaultValue: 'AVAILABLE'
  },

  maxOccupancy: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 2 },

  // currentOccupancy eliminado: es dato derivado (se calcula desde reservas activas)
  // Mantenerlo en BD genera inconsistencias. Calcular en el servicio o con una vista.

  // Características físicas
  bathroomType: {
    type: DataTypes.ENUM('PRIVATE', 'SHARED', 'NONE'),
    defaultValue: 'PRIVATE'
  },
  hasAirConditioning: { type: DataTypes.BOOLEAN, defaultValue: false },
  hasHeating:         { type: DataTypes.BOOLEAN, defaultValue: false },
  tvType: {
    type: DataTypes.ENUM('NONE', 'SMALL', 'LARGE'),
    defaultValue: 'NONE'
    // Reemplaza el anterior hasTV boolean para más granularidad
  },
  hasWiFi:    { type: DataTypes.BOOLEAN, defaultValue: false },
  hasMinibar: { type: DataTypes.BOOLEAN, defaultValue: false },
  hasSafe:    { type: DataTypes.BOOLEAN, defaultValue: false },

  // Accesibilidad
  isAccessible:         { type: DataTypes.BOOLEAN, defaultValue: false },
  accessibilityFeatures: { type: DataTypes.JSONB, defaultValue: [] },

  // Precio override (null = usa el precio del RoomType)
  basePrice:       { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  priceMultiplier: { type: DataTypes.DECIMAL(4, 2), defaultValue: 1.00 },

  // Features especiales de esta habitación específica
  specialFeatures: { type: DataTypes.JSONB, defaultValue: [] }, // ["vista al jardín", "balcón"]
  notes:           { type: DataTypes.TEXT, allowNull: true },

  // Limpieza — solo la fecha del último evento, el historial vive en RoomMaintenance
  lastCleanedAt: { type: DataTypes.DATE, allowNull: true },

  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }

}, {
  timestamps: true,
  indexes: [
    { unique: true, fields: ['hotelId', 'number'] }, // Único por hotel, no globalmente
    { fields: ['hotelId', 'status'] },
    { fields: ['roomTypeId'] }
  ]
});

module.exports = Room;
