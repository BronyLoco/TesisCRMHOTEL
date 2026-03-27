const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  folioId: { type: DataTypes.INTEGER, allowNull: false },

  amount:   { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  currency: { type: DataTypes.STRING(3), defaultValue: 'BOB' },

  // --- SUGERENCIA: Tipo de cambio del momento ---
  exchangeRate: { 
    type: DataTypes.DECIMAL(10, 4), 
    defaultValue: 1.0000,
    comment: 'Tipo de cambio aplicado si el pago es en moneda extranjera'
  },

  method: {
    type: DataTypes.ENUM('CASH', 'CARD_CREDIT', 'CARD_DEBIT', 'TRANSFER', 'QR', 'OTHER'),
    allowNull: false,
    defaultValue: 'CASH'
  },

  status: {
    type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'),
    defaultValue: 'COMPLETED'
  },
  isVoided: {
  type: DataTypes.BOOLEAN,
  defaultValue: false
},
voidReason: {
  type: DataTypes.STRING,
  allowNull: true
},

  reference: { type: DataTypes.STRING, allowNull: true },
  paidAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  receivedByUserId: { type: DataTypes.INTEGER, allowNull: true },
  receivedByName:   { type: DataTypes.STRING, allowNull: true },
  notes: { type: DataTypes.STRING, allowNull: true }

},

{
  timestamps: true,
  indexes: [
    { fields: ['folioId'] },
    { fields: ['status'] }
  ]
});

module.exports = Payment;