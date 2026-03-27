const { Sequelize } = require('sequelize');

// Usamos la URL completa si existe, si no, los parámetros individuales
// Pero siempre apuntando al nombre del servicio 'hotels-db' y puerto 5432
const sequelize = new Sequelize(
  process.env.DATABASE_URL || `postgres://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_HOST || 'hotels-db'}:5432/${process.env.DB_NAME}`,
  {
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

module.exports = { sequelize };