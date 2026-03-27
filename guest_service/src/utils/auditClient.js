const axios = require('axios');

class AuditClient {
    constructor() {
        // En Docker, usamos el nombre del contenedor y el puerto interno
        this.auditUrl = process.env.AUDIT_SERVICE_URL || 'http://audit-service:3006/api/audit/record';
    }

    async send(logData) {
        try {
            // "Dispara y olvida": no usamos await para no bloquear la respuesta al cliente
            axios.post(this.auditUrl, {
                ...logData,
                service: 'guests_service', // Identificamos el origen
                createdAt: new Date()
            }).catch(err => console.error('Auditoría Offline:', err.message));
        } catch (error) {
            // Silencioso
        }
    }
}

module.exports = new AuditClient();