const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/config/db'); // O donde esté tu conexión
const GroupEvent = require('../src/models/GroupEvent');
const GroupEventDiscount = require('../src/models/GroupEventDiscount');
const Guest = require('../src/models/Guest');


jest.mock('../src/middleware/auth', () => (req, res, next) => {
    const role = req.headers['x-test-role'] || 'MANAGER';
    req.user = { 
        id: 1, 
        role: role, 
        tenantId: 1,
        firstName: 'Admin'
    };
    next();
});

// Mock de RBAC
jest.mock('../src/middleware/rbac', () => (roles) => (req, res, next) => {
    if (roles.includes(req.user.role)) return next();
    return res.status(403).json({ error: 'Forbidden' });
});

describe('Event Negotiation Integration Tests', () => {
    let testEventId;
    const token = 'Bearer ...'; // En un entorno real, aquí generarías un JWT de prueba

    beforeAll(async () => {
        await sequelize.sync({ force: true });
        await sequelize.authenticate();
    
    
    // Crear el Guest
    const guest = await Guest.create({
        firstName: 'Juan',
        lastName: 'Perez',
        documentId: 'DOC-' + Date.now(), // ID único para evitar choques
        tenantId: 1
    });

    // Crear el Evento
    const event = await GroupEvent.create({
        name: 'Evento Test',
        code: 'TEST-123',
        tenantId: 1,
        hotelId: 1,
        startDate: '2026-04-01',
        endDate: '2026-04-05',
        roomRequirements: [{ type: 'STD', qty: 1, price: 1000 }],
        status: 'OPEN'
    });
    testEventId = event.id;
});

    afterAll(async () => {
        await sequelize.close();
    });

    test('Debe aplicar un descuento manual y crear un registro de auditoría inmutable', async () => {
        const negotiationData = {
            agreedPrice: 800.00,
            reason: 'Descuento por volumen',
            approvedByName: 'Admin Test' // <--- ESTO ES LO QUE FALTA
        };

        const response = await request(app)
            .patch(`/api/guests/events/${testEventId}/negotiate`)
            .set('x-test-role', 'MANAGER') // Asegúrate de que el rol coincida con el mock
            .send(negotiationData);

        // Verificaciones
        console.log('CUERPO DEL ERROR:', response.body);
        expect(response.status).toBe(200);
        expect(parseFloat(response.body.agreedPrice)).toBe(800.00);

        // Verificar que se creó el registro en la tabla de Descuentos (Auditoría)
        const discountRecord = await GroupEventDiscount.findOne({
            where: { groupEventId: testEventId }
        });

        expect(discountRecord).not.toBeNull();
        expect(parseFloat(discountRecord.agreedPrice)).toBe(800.00);
        expect(discountRecord.reason).toBe(negotiationData.reason);
    });

 test('No debe permitir que un usuario sin rol de MANAGER negocie precios', async () => {
    const response = await request(app)
        .patch(`/api/guests/events/${testEventId}/negotiate`)
        .set('x-test-role', 'RECEPTIONIST') // <--- Aquí forzamos el rol bajo
        .send({ agreedPrice: 500 });

    expect(response.status).toBe(403); 
});
});