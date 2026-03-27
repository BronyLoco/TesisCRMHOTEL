const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// GUESTS_SERVICE
// Tabla intermedia: un GroupEvent tiene muchos Guests, un Guest puede
// pertenecer a varios GroupEvents.
const GroupEventGuest = sequelize.define('GroupEventGuest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  groupEventId: { type: DataTypes.INTEGER, allowNull: false },
  guestId:      { type: DataTypes.INTEGER, allowNull: false },

  role: {
    type: DataTypes.ENUM('GUEST', 'COMPANION', 'STAFF', 'ORGANIZER'),
    defaultValue: 'GUEST'
  },

  // ACTIVE: miembro activo del grupo
  // CANCELLED: se dio de baja — registro preservado para historial
  //            puede reactivarse si el líder confirma que sí viene
  status: {
    type: DataTypes.ENUM('ACTIVE', 'CANCELLED'),
    defaultValue: 'ACTIVE'
  },

  notes: { type: DataTypes.STRING, allowNull: true }

}, {
  timestamps: true, // createdAt útil, updatedAt registra cuándo cambió el status
  indexes: [
    { unique: true, fields: ['groupEventId', 'guestId'] }
  ]
});

module.exports = GroupEventGuest;
