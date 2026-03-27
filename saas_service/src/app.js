const express = require('express');
const { initDB } = require('./config/db'); // Importamos la función de inicio
const tenantRoutes = require('./routes/tenantRoutes');
const planRoutes = require('./routes/planRoutes');

const app = express();
app.use(express.json());

app.use('/api/tenants', tenantRoutes);
app.use('/api/plans', planRoutes);

const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== 'test') {
  // Llamamos a la inicialización que ahora tiene los modelos cargados
  initDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Servicio SaaS en puerto ${PORT}`);
    });
  });
}

module.exports = app;