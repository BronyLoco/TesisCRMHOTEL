const request = require('supertest');
const app = require('../src/app');
const { Folio, Charge, sequelize } = require('../src/models');
const { setupAssociations } = require('../src/models/associations');


// Mock del Middleware de Autenticación
jest.mock('../src/middleware/auth', () => ({
  verifyToken: (req, res, next) => {
    // Simulamos un usuario ADMIN del Hotel 1
    req.user = { id: 1, name: 'Admin Test', role: 'ADMIN', tenantId: 1, hotelId: 1 };
    next();
  },
  authorize: () => (req, res, next) => next()
}));

describe('Billing Service - Pruebas de Integración Financiera', () => {
  
  beforeAll(async () => {
    setupAssociations();
    await sequelize.sync({ force: true });
    
  });

  afterAll(async () => {
    await sequelize.close();
  });

  let sharedFolioId;

  test('1. Debería crear un Folio abierto para una reserva', async () => {
  const res = await request(app)
    .post('/api/billing/folios')
    .send({
      tenantId: 1,
      hotelId: 1,
      reservationId: 101,
      billingName: 'Juan Perez'
    });

  expect(res.statusCode).toBe(201);
  
  // IMPORTANTE: Verifica que sea .id o .folio.id según tu controlador
  sharedFolioId = res.body.id; 
  
  console.log("🆔 Folio capturado para los siguientes tests:", sharedFolioId);
  expect(sharedFolioId).toBeDefined();
});

  test('2. Debería agregar cargos y actualizar el totalAmount automáticamente', async () => {
    // Cargo 1: Habitación ($400)
    await request(app)
      .post(`/api/billing/folios/${sharedFolioId}/charges`)
      .send({
        type: 'ACCOMMODATION',
        description: 'Suite Matrimonial - Noche 1',
        unitPrice: 400,
        quantity: 1
      });

    // Cargo 2: Snack ($15 x 2 unidades = $30)
    await request(app)
      .post(`/api/billing/folios/${sharedFolioId}/charges`)
      .send({
        type: 'SNACK',
        description: 'Pringles',
        unitPrice: 15,
        quantity: 2
      });

    // Verificación de la suma: 400 + 30 = 430
    const res = await request(app).get(`/api/billing/folios/${sharedFolioId}`);
    
    expect(res.statusCode).toBe(200);
    expect(parseFloat(res.body.totalAmount)).toBe(430.00);
    expect(res.body.Charges.length).toBe(2);
  });

  test('3. Debería restar el monto al anular (void) un cargo', async () => {
    // Obtenemos el ID del primer cargo (el de 400)
    const folioData = await request(app).get(`/api/billing/folios/${sharedFolioId}`);
    const chargeId = folioData.body.Charges[0].id;

    // Anulamos el cargo
    const voidRes = await request(app)
      .patch(`/api/billing/charges/${chargeId}/void`)
      .send({ reason: 'Error de digitación' });

    expect(voidRes.statusCode).toBe(200);

    // El total debería ser ahora solo 30 (los snacks)
    const res = await request(app).get(`/api/billing/folios/${sharedFolioId}`);
    expect(parseFloat(res.body.totalAmount)).toBe(30.00);
  });

test('4. Debería registrar un pago y dejar el balance en cero', async () => {
    const folioPrev = await request(app).get(`/api/billing/folios/${sharedFolioId}`);
    const montoPendiente = Number(folioPrev.body.totalAmount);

    const pagoRes = await request(app)
      .post('/api/billing/payments') // <--- RUTA UNIFICADA
      .send({
        folioId: sharedFolioId,    // <--- ID EN EL BODY
        method: 'CASH',
        amount: montoPendiente,
        reference: 'Pago final recepción',
        currency: 'BOB'
      });

    expect(pagoRes.statusCode).toBe(201);
    
    // Ahora el cierre SI funcionará
    const closeRes = await request(app)
      .patch(`/api/billing/folios/${sharedFolioId}/close`)
      .send();

    expect(closeRes.statusCode).toBe(200);
});

  test('5. No debería permitir cerrar un folio con balance pendiente', async () => {
    // 1. Crear un folio nuevo
    const newFolio = await request(app).post('/api/billing/folios').send({
        reservationId: 999,
        tenantId: 1,
        hotelId: 1,
        billingName: 'Cliente Deudor'
    });
    const id = newFolio.body.id;

    // 2. Agregar un cargo VÁLIDO (con description y type correcto)
    await request(app).post(`/api/billing/folios/${id}/charges`).send({
        type: 'SERVICE',        // 'SERVICE' es válido en tu ENUM
        description: 'Room Service de prueba', // Campo obligatorio
        unitPrice: 100,
        quantity: 1
    });

    // 3. Intentar cerrar
    const res = await request(app).patch(`/api/billing/folios/${id}/close`).send();

    expect(res.statusCode).toBe(400); 
    expect(res.body.error).toMatch(/balance pendiente/i);
});

test('6. No debería permitir cargos en un folio cerrado', async () => {
    // Asegurarnos de usar un tipo válido de tu ENUM (SNACK, SERVICE, etc.)
    const res = await request(app)
        .post(`/api/billing/folios/${sharedFolioId}/charges`)
        .send({
            type: 'SNACK', 
            description: 'Intento de cargo post-cierre',
            unitPrice: 50,
            quantity: 1
        });

    expect(res.statusCode).toBe(400); // Aquí debe fallar porque el folio está CLOSED
    expect(res.body.error).toMatch(/no está abierto|cerrado/i);
});

test('7. No debería permitir reabrir un folio cerrado sin autorización', async () => {
    const res = await request(app)
        .patch(`/api/billing/folios/${sharedFolioId}/status`)
        .send({ status: 'OPEN' });

    // Ahora recibirá 403, y el test pasará porque 403 está en el array
    expect([400, 403]).toContain(res.statusCode); 
});

test('8. No debería permitir registrar un pago que exceda el balance pendiente', async () => {
    const res = await request(app)
        .post('/api/billing/payments') // Ruta limpia
        .send({
            folioId: sharedFolioId, // El ID va aquí adentro
            amount: 5000, // Un monto exagerado para forzar el error 400
            method: 'CASH'
        });

    expect(res.statusCode).toBe(400); // Ahora sí recibirá el 400 del Service
    expect(res.body.error).toMatch(/excede el balance/i);
});

test('9. Al anular un pago, el balance del folio debe actualizarse correctamente', async () => {
    // 1. Crear folio y cargo de 100
    const folio = await request(app).post('/api/billing/folios').send({ reservationId: 555, tenantId: 1, hotelId: 1 });
    const fId = folio.body.id;
    await request(app).post(`/api/billing/folios/${fId}/charges`).send({ 
        type: 'SERVICE', description: 'Cena', unitPrice: 100, quantity: 1 
    });

    // 2. Registrar pago de 100 (Balance queda en 0)
    const pago = await request(app).post('/api/billing/payments').send({
        folioId: fId, amount: 100, method: 'CASH'
    });
    const pId = pago.body.id;

    // 3. Anular el pago (Asumiendo que tienes un endpoint de void para pagos)
    await request(app).patch(`/api/billing/payments/${pId}/void`).send({ reason: 'Error de digitación' });

    // 4. Verificar que el folio vuelve a tener balance pendiente
    const res = await request(app).get(`/api/billing/folios/${fId}`);
    
    // El balance debería ser 100 de nuevo
    const totalCharges = res.body.Charges.reduce((s, c) => s + parseFloat(c.amount), 0);
    const totalPayments = res.body.Payments.filter(p => !p.isVoided).reduce((s, p) => s + parseFloat(p.amount), 0);
    
    expect(totalCharges - totalPayments).toBe(100);
});

});