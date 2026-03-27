const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Folio = sequelize.define('Folio', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tenantId: { type: DataTypes.INTEGER, allowNull: false },
  hotelId:  { type: DataTypes.INTEGER, allowNull: false },

  reservationId: { type: DataTypes.INTEGER, allowNull: true, unique: true },
  groupEventId:  { type: DataTypes.INTEGER, allowNull: true },
  payerGuestId:  { type: DataTypes.INTEGER, allowNull: true },

  paymentResponsibility: {
    type: DataTypes.ENUM('GUEST', 'COMPANY'),
    defaultValue: 'GUEST'
  },
  billingName:  { type: DataTypes.STRING, allowNull: true },
  billingNit:   { type: DataTypes.STRING, allowNull: true },
  billingEmail: { type: DataTypes.STRING, allowNull: true },

  currency: { type: DataTypes.STRING(3), defaultValue: 'BOB' },

  status: {
    type: DataTypes.ENUM('OPEN', 'CLOSED', 'PAID', 'ON_CREDIT', 'VOIDED'),
    defaultValue: 'OPEN'
  },

  totalAmount:    { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
  discountAmount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },
  finalAmount:    { type: DataTypes.DECIMAL(10, 2), defaultValue: 0.00 },

  // --- SUGERENCIA: Snapshot del checkout pactado ---
  checkOutSnapshot: { 
    type: DataTypes.DATE, 
    allowUnit: true,
    comment: 'Fecha y hora de salida programada según la reserva' 
  },

  closedAt: { type: DataTypes.DATE, allowNull: true },
  paidAt:   { type: DataTypes.DATE, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true }

}, {
  timestamps: true,
  indexes: [
    { fields: ['hotelId', 'status'] },
    { fields: ['groupEventId'] },
    { fields: ['payerGuestId'] }
  ]
});

module.exports = Folio;