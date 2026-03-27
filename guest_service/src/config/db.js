const { Sequelize } = require('sequelize');

// Usamos DB_URL si existe (ideal para Docker) o parámetros individuales
const sequelize = process.env.DB_URL 
  ? new Sequelize(process.env.DB_URL, {
      logging: false,
      dialectOptions: {
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
      }
    })
  : new Sequelize(
      process.env.DB_NAME, 
      process.env.DB_USER, 
      process.env.DB_PASS, 
      {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: console.log, // Cambiar a console.log para ver las queries SQL
        pool: {
          max: 5,
          min: 0,
          acquire: 30000,
          idle: 10000
        }
      }
    );

module.exports = { sequelize };