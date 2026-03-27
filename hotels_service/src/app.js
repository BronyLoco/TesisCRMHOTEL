const express = require('express');
const { sequelize } = require('./config/db');
const hotelRoutes = require('./routes/hotelRoutes');
const roomRoutes = require('./routes/roomRoutes');
const runSeed = require('./config/seed');

require('./models/index'); 

const app = express();
app.use(express.json());

app.use('/api/hotels', hotelRoutes);
app.use('/api/rooms', roomRoutes);

const PORT = process.env.PORT || 3000;

const startServer = async (retries = 5) => {
  while (retries > 0) {
    try {
      await sequelize.authenticate();
      console.log('🏨 Hotels DB conectada con éxito');
      
      // CAMBIO TEMPORAL: Usa force:true una vez para limpiar la DB vieja.
      // Después de la primera vez, puedes volver a alter:true.
      await sequelize.sync({ force: true }); 
      console.log('✅ Modelos (Hotels & Rooms) sincronizados y recreados');

      // EJECUTAR SEED: Solo si no es test
      if (process.env.NODE_ENV !== 'test') {
        await runSeed();
      }

      app.listen(PORT, () => {
        console.log(`🚀 Hotels Service corriendo en el puerto ${PORT}`);
      });
      
      return; 

    } catch (err) {
      retries -= 1;
      console.error(`❌ Error al conectar Hotels DB (Quedan ${retries} intentos):`, err.message);
      
      if (retries === 0) {
        console.error('xxx No se pudo establecer conexión tras varios intentos. Abortando.');
        process.exit(1);
      }
      await new Promise(res => setTimeout(res, 5000));
    }
  }
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

module.exports = app;