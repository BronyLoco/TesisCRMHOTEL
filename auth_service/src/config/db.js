const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
});

const connectDB = async () => {
  // SI ES TEST, NO EJECUTAR LA CONEXIÓN AUTOMÁTICA AQUÍ
  if (process.env.NODE_ENV === 'test') return; 

  try {
    await sequelize.authenticate();
    console.log('✅ Auth DB conectada.');
    await sequelize.sync({ alter: true });
    console.log('Sync de modelos completado.');
  } catch (err) {
    console.error('❌ Error al conectar la DB:', err.message);
    // Solo reintentar si no estamos en test
    if (process.env.NODE_ENV !== 'test') {
        setTimeout(connectDB, 5000);
    }
  }
};

// Solo llamar si no es test
if (process.env.NODE_ENV !== 'test') {
    connectDB();
}

module.exports = { sequelize, connectDB };