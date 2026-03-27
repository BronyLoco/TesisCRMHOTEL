const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// HOTELS_SERVICE
// Tabla que asigna usuarios (auth_service) a hoteles con un rol específico.
// Un usuario puede estar en más de un hotel con roles distintos.
const HotelStaff = sequelize.define('HotelStaff', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  hotelId: { type: DataTypes.INTEGER, allowNull: false }, // FK → Hotel
  userId:  { type: DataTypes.INTEGER, allowNull: false }, // FK lógica → auth_service.User

  role: {
    type: DataTypes.ENUM('ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING'),
    defaultValue: 'RECEPTIONIST'
    // ENUM explícito, no STRING libre
  },

  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }

}, {
  timestamps: true,
  indexes: [
    { unique: true, fields: ['hotelId', 'userId'] } // Un usuario, un rol por hotel
  ]
});

module.exports = HotelStaff;
