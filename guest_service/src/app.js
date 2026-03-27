require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Importamos desde el index de modelos para asegurar asociaciones
const { sequelize } = require('./models'); 
const guestRoutes = require('./routes/guestRoutes');

const app = express();
const PORT = process.env.PORT || 3005;

// 1. Middlewares
app.use(cors());
app.use(express.json());

// 2. Rutas
app.use('/api/guests', guestRoutes);
app.get('/health', (req, res) => res.status(200).send('Guest Service OK'));

// 3. Función de inicio con Reintentos (Resiliencia para Docker)
const startServer = async (retries = 5) => {
    // Si estamos en test, esta función no debería ni intentar ejecutarse
    if (process.env.NODE_ENV === 'test') return;

    while (retries > 0) {
        try {
            await sequelize.authenticate();
            await sequelize.sync({ alter: false });
            
            const server = app.listen(PORT, () => {
                console.log(`🚀 Guest Service corriendo en el puerto ${PORT}`);
            });
            return server;
        } catch (err) {
            retries -= 1;
            
            // Silencio total en tests para evitar "Cannot log after tests are done"
            if (process.env.NODE_ENV !== 'test') {
                console.error(`⚠️ Error de conexión. Reintentos: ${retries}`);
                console.error(`Detalle: ${err.message}`);
            }

            if (retries === 0) process.exit(1);
            
            // Importante: No esperar si el test ya terminó
            if (process.env.NODE_ENV !== 'test') {
                await new Promise(res => setTimeout(res, 5000));
            }
        }
    }
};

// 4. SOLO ejecutar si este archivo es el punto de entrada principal
// y NO estamos en un entorno de pruebas
if (require.main === module && process.env.NODE_ENV !== 'test') {
    startServer();
}

module.exports = app;