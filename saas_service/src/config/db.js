const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: console.log, 
  }
);

// Función para inicializar la base de datos y sus relaciones
const initDB = async () => {
  try {
    // IMPORTANTE: Importamos los modelos AQUÍ, dentro de la función,
    // para que sequelize ya esté definido y exportado cuando se requieran.
    const Plan = require('../models/Plan');
    const Tenant = require('../models/Tenant');

    // Definir asociaciones
    Tenant.belongsTo(Plan, { foreignKey: 'planId' });
    Plan.hasMany(Tenant, { foreignKey: 'planId' });

    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('✅ Modelos cargados y base de datos sincronizada');
  } catch (err) {
    console.error('❌ Error al inicializar DB:', err);
    process.exit(1); // Detener si no hay DB
  }
};

module.exports = { sequelize, initDB };