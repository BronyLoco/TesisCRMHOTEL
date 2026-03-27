const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Hotel = sequelize.define('Hotel', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tenantId: { type: DataTypes.INTEGER, allowNull: false }, // FK lógica → saas_service.Tenant
  name:    { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.STRING, allowNull: true },
  city:    { type: DataTypes.STRING, allowNull: true },
  country: { type: DataTypes.STRING(2), defaultValue: 'BO' },
  phone:   { type: DataTypes.STRING, allowNull: true },
  email:   { type: DataTypes.STRING, allowNull: true },
  stars:   { type: DataTypes.INTEGER, defaultValue: 3 },
  timezone: { type: DataTypes.STRING, defaultValue: 'America/La_Paz' },
  checkInTime:  { type: DataTypes.STRING(5), defaultValue: '14:00' },
  checkOutTime: { type: DataTypes.STRING(5), defaultValue: '12:00' },
  currency: { type: DataTypes.STRING(3), defaultValue: 'BOB' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
}, { 
  timestamps: true,
  paranoid: true // Agrega deletedAt
});

module.exports = Hotel;