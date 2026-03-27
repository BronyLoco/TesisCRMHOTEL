const request = require('supertest');
const app = require('../src/app');
const { AuditLog, sequelize } = require('../src/models');

describe('Audit Service Integration Tests', () => {
    
    beforeAll(async () => {
        // Sincronizamos la base de datos de prueba
        await sequelize.sync({ force: true });
    });

    afterAll(async () => {
        await sequelize.close();
        // Pequeña espera para limpiar procesos de log
        await new Promise(resolve => setTimeout(resolve, 500));
    });

    describe('POST /api/audit/record', () => {
        test('1. Debería registrar un evento exitosamente', async () => {
            const newLog = {
                tenantId: 1,
                service: 'guests_service',
                action: 'CREDIT_LIMIT_INCREASED',
                entityType: 'Guest',
                entityId: '101',
                severity: 'MEDIUM',
                username: 'admin_test',
                newData: { oldLimit: 500, newLimit: 1000 }
            };

            const response = await request(app)
                .post('/api/audit/record')
                .send(newLog);

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.action).toBe('CREDIT_LIMIT_INCREASED');
        });

        test('2. Debería fallar si faltan campos obligatorios (service/action)', async () => {
            const incompleteLog = { tenantId: 1 };

            const response = await request(app)
                .post('/api/audit/record')
                .send(incompleteLog);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /api/audit/logs', () => {
        test('3. Debería listar los logs filtrados por tenantId', async () => {
            const response = await request(app)
                .get('/api/audit/logs')
                .query({ tenantId: 1 });

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body.data)).toBe(true);
            expect(response.body.data.length).toBeGreaterThan(0);
        });

        test('4. Debería filtrar por severidad correctamente', async () => {
            const response = await request(app)
                .get('/api/audit/logs')
                .query({ tenantId: 1, severity: 'MEDIUM' });

            expect(response.status).toBe(200);
            expect(response.body.data[0].severity).toBe('MEDIUM');
        });
    });
});