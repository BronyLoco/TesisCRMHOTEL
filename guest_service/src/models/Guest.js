const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// GUESTS_SERVICE
const Guest = sequelize.define('Guest', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

  tenantId: { type: DataTypes.INTEGER, allowNull: false },

  // ── Datos de identidad (permanentes) ──────────────────────────────────────
  firstName: { type: DataTypes.STRING, allowNull: false },
  lastName:  { type: DataTypes.STRING, allowNull: false },

  documentType: {
    type: DataTypes.ENUM('CI', 'PASSPORT', 'DNI', 'OTHER'),
    defaultValue: 'CI'
  },
  documentId:  { type: DataTypes.STRING, allowNull: false },
  nationality: { type: DataTypes.STRING, allowNull: true },
  birthDate:   { type: DataTypes.DATEONLY, allowNull: true },
  civilStatus: {
    type: DataTypes.ENUM('SOLTERO', 'CASADO', 'DIVORCIADO', 'VIUDO', 'OTRO'),
    defaultValue: 'SOLTERO'
  },

  // ── Datos de contacto (pueden cambiar, se actualizan en el registro) ───────
  email:       { type: DataTypes.STRING, allowNull: true, validate: { isEmail: true } },
  phoneNumber: { type: DataTypes.STRING, allowNull: true },

  // ── Notas internas ─────────────────────────────────────────────────────────
  isVip:         { type: DataTypes.BOOLEAN, defaultValue: false },
  vipNotes:      { type: DataTypes.TEXT, allowNull: true },
  internalNotes: { type: DataTypes.TEXT, allowNull: true },

  // ── Fidelización ──────────────────────────────────────────────────────────
  // visitCount: incrementa con cada check-out completado
  visitCount:    { type: DataTypes.INTEGER, defaultValue: 0 },
  // loyaltyPoints: el hotel define cuándo y cómo recompensar
  loyaltyPoints: { type: DataTypes.INTEGER, defaultValue: 0 },

  // NOTA: country/city eliminados de Guest.
  // La procedencia (de dónde viene) es dato POR VISITA, no del huésped.
  // Vive en Reservation.originCountry / originCity.

}, {
  timestamps: true,
  tableName: 'guests',
  indexes: [
    { unique: true, fields: ['tenantId', 'documentId'] }
  ]
});

module.exports = Guest;
