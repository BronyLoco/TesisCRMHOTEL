const guestService = require('../src/services/guestService');
const { Guest, GuestCreditLimit, sequelize } = require('../src/models');

describe('GuestService Integration Tests', () => {
    
    beforeAll(async () => {
        // Reiniciamos la base de datos para tener un entorno limpio
        await sequelize.sync({ force: true });
    });

    afterAll(async () => {
        await sequelize.close();
        await new Promise(resolve => setTimeout(resolve, 500));
    });

    test('1. Debería registrar un nuevo huésped correctamente', async () => {
        const guestData = {
            tenantId: 1,
            firstName: 'Carlos',
            lastName: 'Pérez',
            documentId: 'ABC-123',
            email: 'carlos@test.com'
        };

        const guest = await guestService.registerGuest(guestData);
        
        expect(guest.id).toBeDefined();
        expect(guest.firstName).toBe('Carlos');
    });

    test('2. Debería fallar al registrar un duplicado por documentId y tenantId', async () => {
        const guestData = {
            tenantId: 1,
            firstName: 'Otro',
            lastName: 'Carlos',
            documentId: 'ABC-123' // Mismo documento que el anterior
        };

        await expect(
            guestService.registerGuest(guestData)
        ).rejects.toThrow('Ya existe un huésped registrado con el documento ABC-123');
    });

    test('3. Debería asignar límite de crédito y marcar como VIP automáticamente', async () => {
        const guest = await Guest.findOne({ where: { documentId: 'ABC-123' } });
        
        const creditData = {
            creditLimit: 5000.00,
            approvedByUserId: 1,
            approvedByName: 'Gerente General'
        };

        await guestService.setCreditLimit(guest.id, creditData);

        const updatedGuest = await Guest.findByPk(guest.id, {
            include: [{ model: GuestCreditLimit }]
        });

        expect(updatedGuest.isVip).toBe(true);
        expect(Number(updatedGuest.GuestCreditLimit.creditLimit)).toBe(5000.00);
    });

    test('4. Debería filtrar huéspedes por búsqueda de texto (iLike)', async () => {
        // Agregamos otro huésped para probar filtros
        await Guest.create({
            tenantId: 1,
            firstName: 'Ana',
            lastName: 'García',
            documentId: 'XYZ-999',
            isVip: false
        });

        // Buscar por apellido
        const results = await guestService.listGuests(1, { search: 'Garc' });
        
        expect(results.length).toBe(1);
        expect(results[0].lastName).toBe('García');
    });

    test('5. Debería filtrar solo huéspedes VIP', async () => {
        const vips = await guestService.listGuests(1, { isVip: 'true' });
        
        expect(vips.every(g => g.isVip)).toBe(true);
        expect(vips.length).toBe(1); // Carlos Pérez es VIP, Ana García no
    });
});