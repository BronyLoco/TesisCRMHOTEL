const request = require('supertest');
const app = require('../src/app');
const { AuditLog, sequelize } = require('../src/models');

describe('🕰️ Audit Timeline Tests', () => {
    beforeAll(async () => {
        await sequelize.sync({ force: true });
        // Creamos historial para un mismo huésped
        await AuditLog.bulkCreate([
            { tenantId: 1, service: 'guests_service', action: 'CREATE', entityType: 'Guest', entityId: '101', newData: { status: 'New' } },
            { tenantId: 1, service: 'guests_service', action: 'UPDATE', entityType: 'Guest', entityId: '101', newData: { status: 'Active' } }
        ]);
    });

   test('Debería traer el historial completo de la entidad 101', async () => {
        // Limpiamos y creamos manualmente para asegurar el orden temporal
        await AuditLog.destroy({ where: {} });

        await AuditLog.create({ 
            tenantId: 1, service: 'guests_service', action: 'CREATE', 
            entityType: 'Guest', entityId: '101' 
        });

        // Pequeña pausa de 10ms para asegurar un timestamp diferente
        await new Promise(resolve => setTimeout(resolve, 10));

        await AuditLog.create({ 
            tenantId: 1, service: 'guests_service', action: 'UPDATE', 
            entityType: 'Guest', entityId: '101' 
        });

        const res = await request(app)
            .get('/api/audit/timeline/Guest/101')
            .query({ tenantId: 1 });

        expect(res.status).toBe(200);
        expect(res.body.data.length).toBe(2);
        
        // Ahora sí, el índice [0] debe ser el último insertado (UPDATE)
        expect(res.body.data[0].action).toBe('UPDATE');
    });
});