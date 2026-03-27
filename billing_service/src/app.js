const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize, connectWithRetry } = require('./config/db');
const { setupAssociations } = require('./models/associations');
const billingRoutes = require('./routes/billingRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/billing', billingRoutes);

if (require.main === module) {
  const startServer = async () => {
    await connectWithRetry();
    setupAssociations();
    await sequelize.sync({ alter: true });
    
    const PORT = process.env.PORT || 3004;
    app.listen(PORT, () => {
      console.log(`🚀 Billing Service corriendo en el puerto ${PORT}`);
    });
  };

  startServer();
}

module.exports = app; 