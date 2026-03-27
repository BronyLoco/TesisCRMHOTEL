const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// BILLING_SERVICE
// Catálogo de productos y servicios que el hotel ofrece durante la estadía.
// Referenciado opcionalmente desde Charge — si el cargo viene del catálogo,
// se guarda productId; si es descripción libre, productId es null.
const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  hotelId:  { type: DataTypes.INTEGER, allowNull: false },
  tenantId: { type: DataTypes.INTEGER, allowNull: false },

  name:        { type: DataTypes.STRING, allowNull: false }, // "Agua mineral 500ml"
  description: { type: DataTypes.STRING, allowNull: true },

  category: {
    type: DataTypes.ENUM(
      'FOOD',       // Comida
      'BEVERAGE',   // Bebidas
      'TOILETRY',   // Artículos de higiene (jabones, champú, etc.)
      'SNACK',      // Golosinas, energizantes
      'LAUNDRY',    // Servicio de lavandería
      'TRANSPORT',  // Traslados
      'SERVICE',    // Servicios varios
      'OTHER'
    ),
    defaultValue: 'OTHER'
  },

  price:    { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  currency: { type: DataTypes.STRING(3), defaultValue: 'BOB' },

  // El hotel puede desactivar productos sin borrarlos (historial de charges intacto)
  isActive:  { type: DataTypes.BOOLEAN, defaultValue: true },
  sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 }

}, {
  timestamps: true,
  indexes: [
    { fields: ['hotelId', 'isActive'] },
    { fields: ['category'] }
  ]
});

module.exports = Product;
