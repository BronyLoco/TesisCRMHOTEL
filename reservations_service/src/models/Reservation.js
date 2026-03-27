const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// RESERVATIONS_SERVICE
const Reservation = sequelize.define('Reservation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  tenantId: { type: DataTypes.STRING, allowNull: false },
  hotelId:  { type: DataTypes.INTEGER, allowNull: false },

  guestId:      { type: DataTypes.INTEGER, allowNull: false }, // FK lógica → Guest
  groupEventId: { type: DataTypes.INTEGER, allowNull: true  }, // FK lógica → GroupEvent

  type: {
    type: DataTypes.ENUM('WALK_IN', 'RESERVATION'),
    allowNull: false,
    defaultValue: 'RESERVATION'
    // WALK_IN: el huésped llega sin reserva previa
    // RESERVATION: reserva anticipada (individual o grupal)
  },

  checkIn:  { type: DataTypes.DATEONLY, allowNull: false },
  checkOut: { type: DataTypes.DATEONLY, allowNull: false },

  // Fechas reales — pueden diferir de las planificadas
  actualCheckIn:  { type: DataTypes.DATE, allowNull: true },
  actualCheckOut: { type: DataTypes.DATE, allowNull: true },

  totalGuests: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },

  status: {
    type: DataTypes.ENUM(
      'PENDING',      // Creada sin confirmar
      'CONFIRMED',    // Confirmada
      'CHECKED_IN',   // Huésped en el hotel
      'CHECKED_OUT',  // Huésped se fue
      'CANCELLED',    // Cancelada
      'NO_SHOW'       // No se presentó
    ),
    defaultValue: 'PENDING'
  },

  // ── Procedencia — dato policial por visita ─────────────────────────────────
  // De dónde viene el huésped EN ESTA visita específica.
  // No va en Guest porque cambia en cada estadía y cada miembro del grupo
  // puede venir de un lugar distinto.
  originCountry:      { type: DataTypes.STRING, allowNull: true },
  originCity:         { type: DataTypes.STRING, allowNull: true },
  destinationCountry: { type: DataTypes.STRING, allowNull: true }, // A dónde va después
  destinationCity:    { type: DataTypes.STRING, allowNull: true },

  // Snapshot de precio al momento de crear la reserva
  basePriceSnapshot: { type: DataTypes.DECIMAL(10, 2), allowNull: true },

  notes: { type: DataTypes.TEXT, allowNull: true },

}, {
  timestamps: true,
  indexes: [
    { fields: ['hotelId', 'status'] },
    { fields: ['guestId'] },
    { fields: ['groupEventId'] },
    { fields: ['checkIn', 'checkOut'] },
    { fields: ['type'] }
  ]
});

module.exports = Reservation;
