const eventService = require('../src/services/eventService');
const { 
    GroupEvent, 
    Guest, 
    GroupEventGuest, 
    GroupEventDiscount, 
    sequelize 
} = require('../src/models');

describe('EventService Integration Tests', () => {
    let testGuest;
    let testEvent;

    beforeAll(async () => {
        // Sincronización limpia para el test
        await sequelize.sync({ force: true });

        // Crear datos base
        testGuest = await Guest.create({
            firstName: 'Alejandro',
            lastName: 'Tesis',
            documentId: '1234567',
            tenantId: 1
        });

        testEvent = await GroupEvent.create({
            tenantId: 1,
            hotelId: 1,
            name: 'Convención de Ingeniería',
            code: 'ING-2026',
            startDate: '2026-05-01',
            endDate: '2026-05-05',
            roomRequirements: [{ type: 'Suite', price: 1000 }],
            status: 'OPEN'
        });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    test('1. Debería reasignar el Lead Guest y crear el rol ORGANIZER', async () => {
        await eventService.reassignLeadGuest(testEvent.id, testGuest.id);

        const updatedEvent = await GroupEvent.findByPk(testEvent.id);
        const membership = await GroupEventGuest.findOne({
            where: { groupEventId: testEvent.id, guestId: testGuest.id }
        });

        expect(updatedEvent.leadGuestId).toBe(testGuest.id);
        expect(membership.role).toBe('ORGANIZER');
    });

    test('2. Debería aplicar un descuento y generar historial de auditoría', async () => {
        const discountData = {
            agreedPrice: 850.00,
            approvedByUserId: 99,
            approvedByName: 'Admin Tesis',
            reason: 'Descuento por fidelidad'
        };

        await eventService.applyManualDiscount(testEvent.id, discountData);

        const updatedEvent = await GroupEvent.findByPk(testEvent.id);
        const discountRecord = await GroupEventDiscount.findOne({
            where: { groupEventId: testEvent.id }
        });

        expect(Number(updatedEvent.agreedPrice)).toBe(850.00);
        expect(discountRecord.approvedByName).toBe('Admin Tesis');
        expect(Number(discountRecord.previousPrice)).toBe(0); // Precio inicial era 0 o null
    });

    test('3. Debería listar eventos para el Dashboard con el leadGuest incluido', async () => {
        const events = await eventService.listEventsForDashboard(1, 1);
        
        expect(events.length).toBeGreaterThan(0);
        expect(events[0].leadGuest).toBeDefined();
        expect(events[0].leadGuest.firstName).toBe('Alejandro');
    });

    test('4. No debería permitir editar logística si el evento está CANCELLED', async () => {
        // Cancelamos el evento primero
        await testEvent.update({ status: 'CANCELLED' });

        await expect(
            eventService.updateEventLogistics(testEvent.id, { name: 'Intento Fallido' })
        ).rejects.toThrow('No se puede editar información en estado CANCELLED');
    });

    test('5. Debería cambiar el status de un invitado a CANCELLED (Baja)', async () => {
        // Aseguramos que el invitado existe en el evento (ya lo creamos en el test 1)
        await eventService.updateGuestStatusInEvent(testEvent.id, testGuest.id, 'CANCELLED');

        const membership = await GroupEventGuest.findOne({
            where: { groupEventId: testEvent.id, guestId: testGuest.id }
        });

        expect(membership.status).toBe('CANCELLED');
    });
});