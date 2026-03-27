const creditService = require('../src/services/creditService');
const guestService = require('../src/services/guestService');
const { Guest, GuestCreditLimit, sequelize } = require('../src/models');

describe('CreditService Integration Tests', () => {
    let testGuest;

    beforeAll(async () => {
        await sequelize.sync({ force: true });

        // 1. Creamos un huésped base
        testGuest = await Guest.create({
            tenantId: 1,
            firstName: 'Roberto',
            lastName: 'Lopez',
            documentId: 'V-9988',
            isVip: true
        });

        // 2. Le asignamos un límite de crédito inicial de 1000
        await guestService.setCreditLimit(testGuest.id, {
            creditLimit: 1000.00,
            approvedByUserId: 1,
            approvedByName: 'Admin Tesis'
        });
    });

    afterAll(async () => {
        await sequelize.close();
        await new Promise(resolve => setTimeout(resolve, 500));
    });

    test('1. Debería confirmar que el huésped puede absorber un cargo menor al límite', async () => {
        const canAbsorb = await creditService.canGuestAbsorbCharge(testGuest.id, 450.00);
        expect(canAbsorb).toBe(true);
    });

    test('2. Debería rechazar un cargo que exceda el límite de crédito', async () => {
        const canAbsorb = await creditService.canGuestAbsorbCharge(testGuest.id, 1500.00);
        expect(canAbsorb).toBe(false);
    });

    test('3. Debería sumar deuda correctamente al realizar un cargo', async () => {
        await creditService.addDebt(testGuest.id, 200.00, 1);
        
        const credit = await GuestCreditLimit.findOne({ where: { guestId: testGuest.id } });
        expect(Number(credit.currentDebt)).toBe(200.00);
    });

    test('4. Debería lanzar error si addDebt excede el límite (Transacción)', async () => {
        // Actualmente tiene 200 de deuda, el límite es 1000. Intentamos sumar 900 (Total 1100)
        await expect(
            creditService.addDebt(testGuest.id, 900.00, 1)
        ).rejects.toThrow('El cargo excede el límite de crédito autorizado');
    });

    test('5. Debería procesar un pago (payDebt) y reducir la deuda', async () => {
        // Deuda actual: 200. Pagamos 150.
        await creditService.payDebt(testGuest.id, 150.00);

        const credit = await GuestCreditLimit.findOne({ where: { guestId: testGuest.id } });
        expect(Number(credit.currentDebt)).toBe(50.00);
    });

    test('6. Debería fallar si el pago es mayor a la deuda existente', async () => {
        // Deuda actual: 50. Intentamos pagar 100.
        await expect(
            creditService.payDebt(testGuest.id, 100.00)
        ).rejects.toThrow('El pago no puede ser mayor a la deuda actual');
    });
});