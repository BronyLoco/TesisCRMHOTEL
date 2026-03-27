const { Sequelize } = require('sequelize');

// Configuramos la conexión priorizando la DATABASE_URL del entorno
const sequelize = new Sequelize(
  process.env.DATABASE_URL || `postgres://user_reservations:pass_reservations@reservations-db:5432/reservations_db`,
  {
    dialect: 'postgres',
    logging: false,
    retry: {
      match: [
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/,
        /ECONNREFUSED/
      ],
      max: 5 // Reintenta 5 veces antes de rendirse
    },
    dialectOptions: {
      connectTimeout: 60000
    }
  }
);



module.exports = { sequelize };