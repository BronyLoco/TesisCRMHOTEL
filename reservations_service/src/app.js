const express = require('express');
const dotenv = require('dotenv');
const { sequelize } = require('./models'); // Esto dispara las asociaciones
const reservationRoutes = require('./routes/reservationRoutes');

// Cargar variables de entorno
dotenv.config();

const app = express();

// Middlewares básicos
app.use(express.json());

// Ruta de salud (Healthcheck para Docker/Nginx)
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Reservations Service' });
});

// Rutas del Microservicio
app.use('/api/reservations', reservationRoutes);

// Middleware para capturar errores 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada en Reservations Service' });
});

// Inicialización del servidor
const PORT = process.env.PORT || 3000;

// Sincronización con la DB y arranque
if (process.env.NODE_ENV !== 'test') {
  sequelize.sync({ alter: true })
    .then(() => {
      console.log('✅ Conexión a reservations_db exitosa');
      app.listen(PORT, () => {
        console.log(`🚀 Reservations Service corriendo en puerto ${PORT}`);
      });
    })
    .catch(err => {
      console.error('❌ No se pudo conectar a la base de datos:', err);
    });
}

module.exports = app; // Exportamos para los tests