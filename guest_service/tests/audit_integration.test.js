const creditService = require('../src/services/creditService');
const { Guest, GuestCreditLimit, sequelize } = require('../src/models');
const axios = require('axios');

describe('🚀 Test de Integración: Guest -> Audit Service', () => {
    let testGuest;
    const AUDIT_API_URL = 'http://audit-service:3006/api/audit';

    beforeAll(async () => {
        // Forzamos sincronización para tener datos limpios
        await sequelize.sync({ force: true });

        // Creamos un huésped y su límite de crédito para la prueba
        testGuest = await Guest.create({
            tenantId: 1,
            firstName: 'Prueba',
            lastName: 'Integracion',
            documentId: 'TEST-123'
        });

        await GuestCreditLimit.create({
            guestId: testGuest.id,
            tenantId: 1,
            creditLimit: 1000,
            currentDebt: 0,
            isActive: true,
            approvedByUserId: 99,
            approvedByName: 'Admin Inicial'
        });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    test('Debería registrar automáticamente un log en AuditService al añadir deuda', async () => {
        const amount = 75.50;
        const userContext = { userId: 99, username: 'admin_tesis' };

        // 1. Ejecutamos la acción en Guest Service
        await creditService.addDebt(testGuest.id, amount, 1, userContext);

        // 2. Esperamos un poco (1-2 segundos)
        // Como el log es asíncrono (fire-and-forget), necesitamos dar tiempo a la red
        await new Promise(resolve => setTimeout(resolve, 1500));

        // 3. Consultamos al servicio de Auditoría
        // Buscamos los logs de este tenant y esta acción específica
        const response = await axios.get(`${AUDIT_API_URL}/logs`, {
            params: { 
                tenantId: 1, 
                action: 'DEBT_ADDED' 
            }
        });

        const logs = response.data.data;
        const lastLog = logs[0];

        // 4. Verificaciones (Assertions)
        expect(response.status).toBe(200);
        expect(logs.length).toBeGreaterThan(0);
        expect(lastLog.service).toBe('guests_service');
        expect(lastLog.username).toBe('admin_tesis');
        expect(lastLog.entityId).toBe(String(testGuest.id));
        
        // Verificamos que los datos JSON coincidan
        expect(Number(lastLog.newData.currentDebt)).toBe(75.50);
        
        console.log('✅ Prueba de fuego superada: El log se encontró en el otro microservicio.');
    });
});