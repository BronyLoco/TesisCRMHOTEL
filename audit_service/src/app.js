require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const auditRoutes = require('./routes/auditRoutes');

const app = express();
const PORT = process.env.PORT || 3006;

// 1. Middlewares
app.use(cors());
app.use(express.json());

// 2. Rutas
app.use('/api/audit', auditRoutes);

// Health check para el orquestador (Docker/K8s)
app.get('/health', (req, res) => res.status(200).send('Audit Service OK'));

// 3. Función de inicio resiliente
const startServer = async (retries = 5) => {
    if (process.env.NODE_ENV === 'test') return;

    while (retries > 0) {
        try {
            await sequelize.authenticate();
            console.log('✅ Conexión a DB Audit exitosa.');

            // Sincronizamos el modelo. 
            // alter: false para producción, pero en desarrollo ayuda a mantener el esquema.
            await sequelize.sync({ alter: false });
            
            const server = app.listen(PORT, () => {
                console.log(`🚀 Audit Service escuchando en el puerto ${PORT}`);
            });
            return server;
        } catch (err) {
            retries -= 1;
            console.error(`⚠️ Error al conectar Audit DB. Reintentos restantes: ${retries}`);
            
            if (retries === 0) {
                console.error('❌ No se pudo iniciar el servicio de Auditoría.');
                process.exit(1);
            }
            // Espera 5 segundos antes de reintentar
            await new Promise(res => setTimeout(res, 5000));
        }
    }
};

// 4. Ejecución
if (require.main === module && process.env.NODE_ENV !== 'test') {
    startServer();
}

module.exports = app;