const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Charge = sequelize.define('Charge', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  folioId: { type: DataTypes.INTEGER, allowNull: false },
  productId: { type: DataTypes.INTEGER, allowNull: true },

  type: {
    type: DataTypes.ENUM(
      'ACCOMMODATION', 'FOOD', 'BEVERAGE', 'TOILETRY', 'SNACK', 
      'LAUNDRY', 'TRANSPORT', 'SERVICE', 'DISCOUNT', 'TAX', 'OTHER'
    ),
    defaultValue: 'SERVICE'
  },

  description: { type: DataTypes.STRING, allowNull: false },
  quantity:  { type: DataTypes.DECIMAL(10, 2), defaultValue: 1 },
  unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  amount:    { type: DataTypes.DECIMAL(10, 2), allowNull: false },

  // --- SUGERENCIA: Control de impuestos ---
  isTaxable: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: true,
    comment: 'Indica si este cargo genera impuestos adicionales en factura'
  },

  date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
  createdByUserId: { type: DataTypes.INTEGER, allowNull: true },
  createdByName:   { type: DataTypes.STRING,  allowNull: true },

  isVoided:       { type: DataTypes.BOOLEAN, defaultValue: false },
  voidedAt:       { type: DataTypes.DATE,    allowNull: true },
  voidedByUserId: { type: DataTypes.INTEGER, allowNull: true },
  voidReason:     { type: DataTypes.STRING,  allowNull: true }

}, {
  timestamps: true,
  indexes: [
    { fields: ['folioId'] },
    { fields: ['type'] }
  ]
});

module.exports = Charge;