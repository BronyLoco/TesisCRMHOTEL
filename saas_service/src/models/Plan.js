const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// SAAS_SERVICE
const Plan = sequelize.define('Plan', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  name:        { type: DataTypes.STRING, allowNull: false }, // "Basic", "Gold", "Enterprise"
  description: { type: DataTypes.TEXT, allowNull: true },
  price:       { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  currency:    { type: DataTypes.STRING(3), defaultValue: 'BOB' }, // ISO 4217

  billingCycle: {
    type: DataTypes.ENUM('MONTHLY', 'ANNUAL'),
    defaultValue: 'MONTHLY'
  },

  // Límites del plan
  maxHotels: { type: DataTypes.INTEGER, defaultValue: 1 },
  maxRooms:  { type: DataTypes.INTEGER, defaultValue: 50 },
  maxUsers:  { type: DataTypes.INTEGER, defaultValue: 5 },

  // Features habilitadas como JSON: { groupEvents: true, advancedReports: false, ... }
  features: { type: DataTypes.JSONB, defaultValue: {} },

  isActive:  { type: DataTypes.BOOLEAN, defaultValue: true },
  sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 }

}, { timestamps: false });

module.exports = Plan;
