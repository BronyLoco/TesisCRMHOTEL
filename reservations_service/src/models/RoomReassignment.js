const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// RESERVATIONS_SERVICE
// Registro inmutable de reasignaciones de habitación.
// Cuando se reasigna una habitación dentro de una reserva, se inserta aquí
// en lugar de sobreescribir ReservationRoom.roomId, preservando el historial.
// Solo INSERT, nunca UPDATE.
const RoomReassignment = sequelize.define('RoomReassignment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  reservationRoomId: { type: DataTypes.INTEGER, allowNull: false }, // FK → ReservationRoom

  previousRoomId: { type: DataTypes.INTEGER, allowNull: false }, // FK lógica → rooms_service.Room
  newRoomId:      { type: DataTypes.INTEGER, allowNull: false },

  reason: {
    type: DataTypes.ENUM(
      'GUEST_REQUEST',   // El huésped lo pidió
      'MAINTENANCE',     // La habitación entró en mantenimiento
      'OVERBOOKING',     // Problema de disponibilidad
      'UPGRADE',         // Mejora de categoría
      'OTHER'
    ),
    defaultValue: 'OTHER'
  },

  notes: { type: DataTypes.TEXT, allowNull: true },

  // FK lógica a auth_service.User — quién hizo la reasignación
  changedByUserId: { type: DataTypes.INTEGER, allowNull: false },
  changedByName:   { type: DataTypes.STRING, allowNull: false }, // Denormalizado

}, {
  timestamps: true,
  updatedAt: false, // Solo insert
  indexes: [
    { fields: ['reservationRoomId'] },
    { fields: ['previousRoomId'] },
    { fields: ['newRoomId'] }
  ]
});

module.exports = RoomReassignment;
