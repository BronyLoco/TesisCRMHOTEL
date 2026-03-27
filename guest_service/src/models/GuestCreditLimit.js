const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// GUESTS_SERVICE
const GuestCreditLimit = sequelize.define('GuestCreditLimit', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  guestId:  { type: DataTypes.INTEGER, allowNull: false },
  tenantId: { type: DataTypes.INTEGER, allowNull: false },

  creditLimit: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  // null = sin límite (confianza total del dueño)

  // Deuda acumulada — se incrementa al cerrar folios ON_CREDIT
  // No puede ser negativo: mínimo 0
  currentDebt: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
    validate: {
      min: { args: [0], msg: 'La deuda no puede ser negativa' }
    }
  },

  // Saldo a favor — se acumula cuando el huésped paga más de lo que debe
  // Se aplica automáticamente en la próxima visita
  // No puede ser negativo: mínimo 0
  creditBalance: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
    validate: {
      min: { args: [0], msg: 'El saldo a favor no puede ser negativo' }
    }
  },

  // Lógica de pago:
  // Si pago > currentDebt → currentDebt = 0, creditBalance += (pago - deuda)
  // Si pago < currentDebt → currentDebt -= pago, creditBalance sin cambio
  // Si hay creditBalance en nueva visita → se descuenta del folio automáticamente

  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },

  approvedByUserId: { type: DataTypes.INTEGER, allowNull: false },
  approvedByName:   { type: DataTypes.STRING,  allowNull: false },

  notes: { type: DataTypes.TEXT, allowNull: true },

}, {
  timestamps: true,
  indexes: [
    { unique: true, fields: ['guestId', 'tenantId'] },
    { fields: ['isActive'] }
  ]
});

module.exports = GuestCreditLimit;
