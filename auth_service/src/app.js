require('dotenv').config();
const express = require('express');
const { sequelize } = require('./config/db');
const authRoutes = require('./routes/authRoutes');

// Importamos el modelo para asegurar que se registre
require('./models/index');

const app = express();
app.use(express.json());

// Middleware para loguear todas las requests que llegan al auth service
app.use((req, res, next) => {
  console.log(`[AUTH-LOG] ${new Date().toISOString()} - ${req.method} ${req.url}`);
  console.log(`[AUTH-LOG] Headers:`, JSON.stringify(req.headers));
  if (req.method === 'POST') {
    console.log(`[AUTH-LOG] Body:`, JSON.stringify(req.body));
  }
  next();
});

// Rutas
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('🔐 Auth DB conectada');
    
    // Sincronizar (puedes usar alter: true para desarrollo)
    await sequelize.sync({ alter: true });
    
    if (process.env.NODE_ENV !== 'test') {
      app.listen(PORT, () => {
        console.log(`🚀 Auth Service corriendo en puerto ${PORT}`);
      });
    }
  } catch (error) {
    console.error('❌ Error al iniciar Auth Service:', error.message);
  }
};

startServer();

module.exports = app;