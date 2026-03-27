const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// ROOMS_SERVICE
// Sin cambios estructurales mayores — solo se normalizan assignedTo y requestedBy
// de STRING a userId (FK lógica a auth_service.User) y se agrega tenantId/hotelId.
const RoomMaintenance = sequelize.define('RoomMaintenance', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  roomId:   { type: DataTypes.INTEGER, allowNull: false }, // FK → Room
  hotelId:  { type: DataTypes.INTEGER, allowNull: false },
  tenantId: { type: DataTypes.INTEGER, allowNull: false },

  type: {
    type: DataTypes.ENUM('PREVENTIVE', 'CORRECTIVE', 'EMERGENCY', 'CLEANING', 'INSPECTION'),
    allowNull: false
  },
  priority: {
    type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'),
    defaultValue: 'MEDIUM'
  },
  status: {
    type: DataTypes.ENUM('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'ON_HOLD'),
    defaultValue: 'SCHEDULED'
  },

  title:       { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },

  scheduledDate: { type: DataTypes.DATE, allowNull: false },
  startedAt:     { type: DataTypes.DATE, allowNull: true },
  completedAt:   { type: DataTypes.DATE, allowNull: true },

  // FK lógicas a auth_service.User en lugar de strings libres
  assignedToUserId:  { type: DataTypes.INTEGER, allowNull: true },
  requestedByUserId: { type: DataTypes.INTEGER, allowNull: true },

  estimatedCost: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  actualCost:    { type: DataTypes.DECIMAL(10, 2), allowNull: true },

  estimatedDuration: { type: DataTypes.INTEGER, allowNull: true }, // horas
  actualDuration:    { type: DataTypes.INTEGER, allowNull: true },

  affectsOccupancy: { type: DataTypes.BOOLEAN, defaultValue: false },

  materialsUsed: { type: DataTypes.JSONB, defaultValue: [] },
  toolsRequired: { type: DataTypes.JSONB, defaultValue: [] },
  images:        { type: DataTypes.JSONB, defaultValue: [] },
  documents:     { type: DataTypes.JSONB, defaultValue: [] },

  notes:           { type: DataTypes.TEXT, allowNull: true },
  completionNotes: { type: DataTypes.TEXT, allowNull: true },

  // Mantenimiento recurrente
  recurringMaintenance: { type: DataTypes.BOOLEAN, defaultValue: false },
  recurrencePattern:    { type: DataTypes.JSONB, allowNull: true },
  nextMaintenanceDue:   { type: DataTypes.DATE, allowNull: true }

}, {
  timestamps: true,
  tableName: 'RoomMaintenance',
  indexes: [
    { fields: ['roomId'] },
    { fields: ['hotelId', 'status'] },
    { fields: ['scheduledDate'] },
    { fields: ['type'] },
    { fields: ['priority'] }
  ]
});

module.exports = RoomMaintenance;
