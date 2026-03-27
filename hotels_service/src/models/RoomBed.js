const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// ROOMS_SERVICE — NUEVO
// Cada fila representa una cama física individual dentro de una habitación.
// Reemplaza el campo bedConfiguration (JSON) de Room por filas consultables.
const RoomBed = sequelize.define('RoomBed', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  roomId: { type: DataTypes.INTEGER, allowNull: false }, // FK → Room

  bedType: {
    type: DataTypes.ENUM('SINGLE', 'DOUBLE', 'QUEEN', 'KING', 'BUNK', 'SOFA_BED'),
    allowNull: false
  },

  // Número o etiqueta de la cama dentro de la hab. ("Cama 1", "Litera Superior")
  label: { type: DataTypes.STRING, allowNull: true }

}, {
  timestamps: false,
  indexes: [{ fields: ['roomId'] }]
});

module.exports = RoomBed;
