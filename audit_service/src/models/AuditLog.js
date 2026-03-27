const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const AuditLog = sequelize.define('AuditLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  tenantId: { type: DataTypes.INTEGER, allowNull: true },
  hotelId:  { type: DataTypes.INTEGER, allowNull: true },

  // Identificador único de la transacción (útil para seguir el flujo entre servicios)
  correlationId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4 },

  service: {
    type: DataTypes.ENUM(
      'auth_service',
      'saas_service',
      'hotels_service',
      'rooms_service',
      'guests_service',
      'reservations_service',
      'billing_service',
      'audit_service'
    ),
    allowNull: false
  },

  severity: {
    type: DataTypes.ENUM('INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
    defaultValue: 'INFO'
  },

  action: { type: DataTypes.STRING, allowNull: false }, // Ej: "CREATE_RESERVATION"
  
  entityType: { type: DataTypes.STRING, allowNull: true }, // Ej: "Guest"
  entityId:   { type: DataTypes.STRING, allowNull: true }, // String para soportar UUIDs de otros servicios

  // Snapshots de datos
  previousData: { type: DataTypes.JSONB, allowNull: true },
  newData:      { type: DataTypes.JSONB, allowNull: true },

  // Información del Usuario
  userId:   { type: DataTypes.INTEGER, allowNull: true },
  username: { type: DataTypes.STRING, allowNull: true },

  // Contexto Técnico
  ipAddress: { type: DataTypes.STRING, allowNull: true },
  userAgent: { type: DataTypes.STRING, allowNull: true },
  
  // Justificación del cambio (opcional para el usuario)
  reason: { type: DataTypes.TEXT, allowNull: true }

}, {
  timestamps: true,
  updatedAt: false, // La auditoría es inmutable
  indexes: [
    { fields: ['tenantId', 'correlationId'] },
    { fields: ['service', 'action'] },
    { fields: ['entityType', 'entityId'] },
    { fields: ['createdAt'] }
  ]
});

module.exports = AuditLog;