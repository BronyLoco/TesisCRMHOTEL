const axios = require('axios');

class AuditClient {
    constructor() {
        // La URL interna de Docker o la IP del servicio de auditoría
        this.auditUrl = process.env.AUDIT_SERVICE_URL || 'http://audit-service:3006/api/audit';
    }

    async log(data) {
        try {
            // Disparamos el log y no esperamos (Fire and Forget) 
            // para no retrasar la respuesta al usuario final
            axios.post(`${this.auditUrl}/record`, data).catch(err => {
                console.error('⚠️ No se pudo enviar el log a Auditoría:', err.message);
            });
        } catch (error) {
            // Silencioso para no interrumpir el flujo principal
        }
    }
}

module.exports = new AuditClient();