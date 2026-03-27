const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// RESERVATIONS_SERVICE — NUEVO
// Tabla intermedia: una Reservation puede incluir N habitaciones.
// Para reservas individuales será 1 fila. Para grupos, N filas.
// Aquí vive la asignación real de habitación (puede ser null hasta check-in).
const ReservationRoom = sequelize.define('ReservationRoom', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  reservationId: { type: DataTypes.INTEGER, allowNull: false }, // FK → Reservation
  roomTypeId:    { type: DataTypes.INTEGER, allowNull: false }, // FK lógica → rooms_service.RoomType
  roomId:        { type: DataTypes.INTEGER, allowNull: true },  // FK lógica → rooms_service.Room
  // roomId es null hasta que se hace check-in y se asigna habitación física

  guestsInRoom:  { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },

  // Precio de esta habitación en particular (snapshot al momento de reservar)
  pricePerNight: { type: DataTypes.DECIMAL(10, 2), allowNull: true },

  // Estado específico de esta habitación dentro de la reserva
  status: {
    type: DataTypes.ENUM('PENDING_ASSIGNMENT', 'ASSIGNED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'),
    defaultValue: 'PENDING_ASSIGNMENT'
  },

  notes: { type: DataTypes.STRING, allowNull: true }

}, {
  timestamps: false,
  indexes: [
    { fields: ['reservationId'] },
    { fields: ['roomId'] },
    { fields: ['roomTypeId'] }
  ]
});

module.exports = ReservationRoom;
