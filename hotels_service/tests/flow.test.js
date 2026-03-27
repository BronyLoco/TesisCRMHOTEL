const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/config/db');

describe('🔄 Room Flow: Edit & Maintenance Logic', () => {
  let roomId, hotelId;

  beforeAll(async () => {
    await sequelize.sync({ force: true });
    // Setup básico: un hotel y una habitación inicial
    const h = await sequelize.models.Hotel.create({ tenantId: 1, name: "Flow Hotel" });
    hotelId = h.id;

    const res = await request(app)
      .post('/api/rooms')
      .send({
        hotelId,
        tenantId: 1,
        number: "303",
        floor: "3",
        status: "AVAILABLE",
        maxOccupancy: 2
      });
    roomId = res.body.id;
  });

  afterAll(async () => {
    await sequelize.truncate({ cascade: true, restartIdentity: true });
    await sequelize.close();
  });

  test('Debe editar la información básica de la habitación', async () => {
    const res = await request(app)
      .put(`/api/rooms/${roomId}`)
      .send({
        number: "303-VIP", // Cambiamos el número
        floor: "Penthouse",
        notes: "Actualizada via Test"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.number).toBe("303-VIP");
    expect(res.body.floor).toBe("Penthouse");
  });

  test('Debe cambiar status a MAINTENANCE automáticamente al crear mantenimiento urgente', async () => {
    // 1. Creamos el registro de mantenimiento
    const maintenanceRes = await request(app)
      .post('/api/rooms/maintenance')
      .send({
        roomId,
        hotelId,
        tenantId: 1,
        type: 'EMERGENCY',
        title: 'Fuga de agua grave',
        priority: 'URGENT',
        affectsOccupancy: true,
        scheduledDate: new Date()
      });

    expect(maintenanceRes.statusCode).toBe(201);

    // 2. Verificamos que la habitación cambió su estado solita
    const roomRes = await request(app).get(`/api/rooms/${roomId}`);
    expect(roomRes.body.status).toBe('MAINTENANCE');
  });
});