const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// ROOMS_SERVICE
// Dos niveles de tipos de habitación:
//
//   NIVEL 1 — Tipo base del tenant (plantilla):
//     tenantId: X, hotelId: null, parentTypeId: null
//     Define características estándar compartibles entre todos los hoteles del tenant.
//
//   NIVEL 2 — Personalización por hotel:
//     tenantId: X, hotelId: Y, parentTypeId: [id del tipo base]
//     Sobreescribe solo los campos necesarios. Lo que no sobreescriba hereda del base.
//     También puede ser un tipo completamente independiente (sin tipo base).
//
// La lógica de herencia (merge base + override) se resuelve en el servicio, no en BD.

const RoomType = sequelize.define('RoomType', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  tenantId: { type: DataTypes.INTEGER, allowNull: false },
  hotelId:  { type: DataTypes.INTEGER, allowNull: true },
  // null = tipo base del tenant (no pertenece a un hotel específico)
  // valor = tipo personalizado de ese hotel

  // Auto-referencia: apunta al tipo base del que hereda
  // null = es un tipo base (o tipo independiente sin herencia)
  parentTypeId: { type: DataTypes.INTEGER, allowNull: true },

  name:        { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },

  category: {
    type: DataTypes.ENUM('ECONOMIC', 'STANDARD', 'DELUXE', 'SUITE', 'PRESIDENTIAL'),
    defaultValue: 'STANDARD'
  },

  // Todos los campos siguientes son null en personalizaciones
  // si no sobreescriben el valor del tipo base.
  basePrice:           { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  pricePerExtraPerson: { type: DataTypes.DECIMAL(10, 2), allowNull: true },

  capacity:    { type: DataTypes.INTEGER, allowNull: true },
  maxCapacity: { type: DataTypes.INTEGER, allowNull: true },

  allowsChildren: { type: DataTypes.BOOLEAN, allowNull: true },
  maxChildren:    { type: DataTypes.INTEGER, allowNull: true },
  allowsPets:     { type: DataTypes.BOOLEAN, allowNull: true },

  amenities:  { type: DataTypes.JSONB, allowNull: true },
  images:     { type: DataTypes.JSONB, allowNull: true },

  sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  isActive:  { type: DataTypes.BOOLEAN, defaultValue: true }

}, {
  timestamps: false,
  indexes: [
    // Nombre único por hotel por tenant
    // hotelId puede ser null (tipos base) — el índice lo contempla
    { unique: true, fields: ['tenantId', 'hotelId', 'name'] },
    { fields: ['tenantId', 'hotelId'] },
    { fields: ['parentTypeId'] },
    { fields: ['category'] },
    { fields: ['isActive'] }
  ]
});

module.exports = RoomType;
