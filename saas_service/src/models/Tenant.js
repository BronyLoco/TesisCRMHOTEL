const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Plan = require('./Plan');
/**
 * Modelo Tenant (SaaS_Service)
 * Representa la entidad corporativa (el "Dueño" o la Empresa).
 */
const Tenant = sequelize.define('Tenant', {
  id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },

  companyName: { 
    type: DataTypes.STRING, 
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },

  // FK lógica → auth_service.User (El dueño de la cuenta corporativa)
  ownerUserId: { 
    type: DataTypes.INTEGER, 
    allowNull: false, 
    unique: true 
  }, 

  // FK → Plan (Relación con la tabla de Planes)
  planId: { 
    type: DataTypes.INTEGER, 
    allowNull: false 
  }, 

  status: {
    type: DataTypes.ENUM('TRIAL', 'PENDING_PAYMENT', 'ACTIVE', 'SUSPENDED', 'CANCELLED'),
    defaultValue: 'TRIAL'
  },

  // Fechas de gestión de suscripción
  trialEndsAt:        { type: DataTypes.DATE, allowNull: true },
  currentPeriodStart: { type: DataTypes.DATE, allowNull: true },
  currentPeriodEnd:   { type: DataTypes.DATE, allowNull: true },

  // Integración con pasarelas de pago
  subscriptionId:    { type: DataTypes.STRING, allowNull: true },
  paymentCustomerId: { type: DataTypes.STRING, allowNull: true },

  // Metadata para configuración rápida sin cambiar esquema (Configuraciones SaaS)
  settings: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }

}, { 
  timestamps: true, // Crea createdAt y updatedAt
  paranoid: true,   // Crea deletedAt (Soft Delete)
  tableName: 'Tenants'
});
Tenant.belongsTo(Plan, { foreignKey: 'planId' });

module.exports = Tenant;