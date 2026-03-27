const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DB_URL, {
  dialect: 'postgres',
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

const connectWithRetry = async (retries = 5) => {
  while (retries) {
    try {
      await sequelize.authenticate();
      console.log('✅ Billing DB conectada con éxito.');
      break;
    } catch (err) {
      console.error(`❌ Error de conexión (reintentos restantes: ${retries}):`, err.message);
      retries -= 1;
      console.log('Esperando 5 segundos para reintentar...');
      await new Promise(res => setTimeout(res, 5000));
    }
  }

  if (retries === 0) {
    console.error('Could not connect to the database after multiple attempts.');
    process.exit(1);
  }
};

module.exports = { sequelize, connectWithRetry };