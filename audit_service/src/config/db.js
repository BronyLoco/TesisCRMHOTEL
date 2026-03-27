const { Sequelize } = require('sequelize');

// Configuración de la conexión usando variables de entorno
const sequelize = new Sequelize(
    process.env.DB_AUDIT_NAME || 'audit_db',
    process.env.DB_AUDIT_USER || 'user_audit',
    process.env.DB_AUDIT_PASSWORD || 'password',
    {
        host: process.env.DB_AUDIT_HOST || 'localhost',
        port: process.env.DB_AUDIT_PORT || 5432,
        dialect: 'postgres',
        logging: false, // Evitamos saturar la consola con queries de inserts constantes
        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000
        }
    }
);

module.exports = { sequelize };