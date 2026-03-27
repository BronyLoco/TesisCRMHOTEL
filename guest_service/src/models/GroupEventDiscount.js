const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// GUESTS_SERVICE — NUEVO
// Historial inmutable de negociaciones de precio para un GroupEvent.
// Cada vez que el dueño negocia un precio, se inserta una fila aquí.
// NUNCA se actualiza ni se borra — es el registro de auditoría del descuento.
const GroupEventDiscount = sequelize.define('GroupEventDiscount', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  groupEventId: { type: DataTypes.INTEGER, allowNull: false }, // FK → GroupEvent

  // Snapshot del precio antes y después de la negociación
  previousPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  agreedPrice:   { type: DataTypes.DECIMAL(10, 2), allowNull: false },

  // El precio original calculado (suma de todas las habitaciones sin descuento)
  originalPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },

  reason: { type: DataTypes.TEXT, allowNull: true }, // "Grupo grande", "Cliente frecuente"

  // FK lógica a auth_service.User — quién autorizó este descuento
  approvedByUserId: { type: DataTypes.INTEGER, allowNull: false },
  approvedByName:   { type: DataTypes.STRING, allowNull: false }, // Denormalizado para historial

  // createdAt es la fecha de la negociación — inmutable
}, {
  timestamps: true,
  updatedAt: false, // Solo insert, nunca update
  indexes: [
    { fields: ['groupEventId'] }
  ]
});

module.exports = GroupEventDiscount;
