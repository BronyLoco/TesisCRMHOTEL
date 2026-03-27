const request = require('supertest');
const app = require('../src/app');
const { Reservation, ReservationRoom, sequelize } = require('../src/models');
const jwt = require('jsonwebtoken');
const reservationService = require('../src/services/reservationService');

const generateToken = (role = 'RECEPTIONIST', tenantId = 'tarija-01') => {
    const secret = process.env.JWT_SECRET || 'TuPalabraSecretaSuperSegura123!';
    return jwt.sign({ id: 99, role, tenantId }, secret, { expiresIn: '1h' });
};
jest.spyOn(reservationService, 'getExternalRoomInfo').mockImplementation(async (roomId) => {
    // Simulamos que la habitación 101 solo aguanta 2 personas
    if (roomId === 101) {
        return { id: 101, number: '101', maxOccupancy: 2 };
    }
    // Para cualquier otra, damos un margen amplio
    return { id: roomId, number: roomId.toString(), maxOccupancy: 10 };
});
describe('Reservations Service - Integration Tests', () => {

    // Aumentamos timeout para evitar el error de los 5000ms
    beforeAll(async () => {
        await sequelize.authenticate();
        await sequelize.sync({ force: true });
    }, 20000); 

    afterAll(async () => {
        await sequelize.close();
    });

    test('Bulk Check-in: Debería activar todas las habitaciones de una reserva masiva', async () => {
    const token = generateToken('ADMIN');
    
    // 1. Crear reserva tipo BOOKING o RESERVATION (No WALK_IN)
    // Usamos un guestId diferente y fechas lejanas para evitar líos
    const setup = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${token}`)
        .send({
            hotelId: 1, 
            guestId: 10, 
            type: 'RESERVATION', // <--- CAMBIO CLAVE: No uses WALK_IN aquí
            checkIn: '2026-08-01', 
            checkOut: '2026-08-05',
            rooms: [
                { roomTypeId: 1, roomId: 801, pricePerNight: 100 },
                { roomTypeId: 1, roomId: 802, pricePerNight: 100 }
            ]
        });

    const resId = setup.body.id;

    // 2. Ejecutar Bulk Check-in
    const bulkRes = await request(app)
        .post(`/api/reservations/${resId}/bulk-checkin`)
        .set('Authorization', `Bearer ${token}`);

    // LOG DE EMERGENCIA: Si falla, esto te dirá la verdad absoluta
    if (bulkRes.statusCode !== 200) {
        console.log('❌ ERROR EN EL SERVICIO:', bulkRes.body.error);
    }

    expect(bulkRes.statusCode).toBe(200);
    expect(bulkRes.body.count).toBe(2); // El servicio devuelve rooms.length
});

    test('Cancelación: Debería aplicar penalidad si faltan menos de 48h', async () => {
    const token = generateToken('ADMIN');

    // 1. Crear una reserva que NO sea WALK_IN (para que el status sea PENDING/CONFIRMED)
    const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${token}`)
        .send({
            hotelId: 1,
            guestId: 1,
            type: 'RESERVATION', // IMPORTANTE: No usar 'WALK_IN' aquí
            checkIn: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Mañana
            checkOut: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
            rooms: [{ roomTypeId: 1, roomId: 101, pricePerNight: 200, guestsInRoom: 1 }]
        });

    expect(res.statusCode).toBe(201);
    const reservationId = res.body.id;

    // 2. Ejecutar la cancelación
    const cancelRes = await request(app)
        .post(`/api/reservations/${reservationId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

    // Si sigue dando 400, imprimimos el error para saber qué dice el servicio
    if (cancelRes.statusCode !== 200) {
        console.log("❌ ERROR DE CANCELACIÓN:", cancelRes.body.error);
    }

    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.body.status).toBe('CANCELLED');
    expect(Number(cancelRes.body.penaltyAmount)).toBe(200);
});
    test('Multi-Tenancy: No debería permitir a un Tenant acceder o cancelar reservas de otro', async () => {
        const tokenTarija = generateToken('ADMIN', 'tarija-01');
        const tokenSantaCruz = generateToken('ADMIN', 'sc-02');

        const setupTarija = await request(app)
            .post('/api/reservations')
            .set('Authorization', `Bearer ${tokenTarija}`)
            .send({
                hotelId: 1, guestId: 100, type: 'WALK_IN',
                checkIn: '2026-10-01', checkOut: '2026-10-05',
                rooms: [{ roomTypeId: 1, roomId: 901, pricePerNight: 120 }]
            });

        const resIdTarija = setupTarija.body.id;

        // --- PRUEBA DE LECTURA CRUZADA ---
        const getRes = await request(app)
            .get(`/api/reservations/${resIdTarija}`)
            .set('Authorization', `Bearer ${tokenSantaCruz}`);

        // CAMBIO AQUÍ: Ahora esperamos 404 porque tu controlador ya es Pro
        expect(getRes.statusCode).toBe(404); 

        // --- PRUEBA DE ACCIÓN CRUZADA ---
        const cancelRes = await request(app)
            .post(`/api/reservations/${resIdTarija}/cancel`)
            .set('Authorization', `Bearer ${tokenSantaCruz}`);

        // CAMBIO AQUÍ: También esperamos 404
        expect(cancelRes.statusCode).toBe(404);
        expect(cancelRes.body.error).toContain('Reserva no encontrada');
    });
    test('Cálculo de Penalidad: Debería sumar el precio de TODAS las habitaciones si la cancelación es tardía', async () => {
        const token = generateToken('ADMIN');
        
        // 1. Definimos una fecha para MAÑANA (menos de 48h)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = tomorrow.toISOString().split('T')[0];

        // 2. Crear una reserva con 3 habitaciones de diferentes precios
        const setup = await request(app)
            .post('/api/reservations')
            .set('Authorization', `Bearer ${token}`)
            .send({
                hotelId: 1,
                guestId: 77,
                type: 'RESERVATION',
                checkIn: dateStr,
                checkOut: '2026-12-31',
                rooms: [
                    { roomTypeId: 1, roomId: 1001, pricePerNight: 100.50 },
                    { roomTypeId: 1, roomId: 1002, pricePerNight: 200.25 },
                    { roomTypeId: 2, roomId: 1003, pricePerNight: 50.25 }
                ]
            });

        const resId = setup.body.id;
        // La suma esperada es: 100.50 + 200.25 + 50.25 = 351.00
        const expectedPenalty = 351.00;

        // 3. Ejecutar la cancelación
        const cancelRes = await request(app)
            .post(`/api/reservations/${resId}/cancel`)
            .set('Authorization', `Bearer ${token}`);

        // 4. Verificaciones
        expect(cancelRes.statusCode).toBe(200);
        expect(cancelRes.body.status).toBe('CANCELLED');
        
        // Verificamos que la suma sea exacta
        expect(parseFloat(cancelRes.body.penaltyAmount)).toBe(expectedPenalty);
        expect(cancelRes.body.freeCancellation).toBe(false);
    });
    test('Registro de Delegación: Debería crear una reserva grupal con 5 habitaciones y múltiples tipos', async () => {
    const token = generateToken('ADMIN');
    
    const groupPayload = {
        hotelId: 1,
        guestId: 200,
        type: 'WALK_IN',
        checkIn: '2026-12-10', // Una fecha lejana para evitar cruces
        checkOut: '2026-12-15',
        totalGuests: 10,
        rooms: [
            // Usamos números de habitación 5000+ para que no choquen con nadie
            { roomTypeId: 1, roomId: 5001, pricePerNight: 100 },
            { roomTypeId: 1, roomId: 5002, pricePerNight: 100 },
            { roomTypeId: 1, roomId: 5003, pricePerNight: 100 },
            { roomTypeId: 2, roomId: 5004, pricePerNight: 200 },
            { roomTypeId: 2, roomId: 5005, pricePerNight: 200 }
        ]
    };

    const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${token}`)
        .send(groupPayload);

    // DEBUG: Si falla, esto nos dirá por qué (ej: "La habitación 5001 ya está ocupada")
    if (res.statusCode !== 201) {
        console.log('❌ ERROR EN DELEGACIÓN:', res.body.error);
    }

    expect(res.statusCode).toBe(201);
    expect(res.body.ReservationRooms).toHaveLength(5);
});

test('Atomicidad: Debería fallar toda la delegación si UNA habitación está ocupada', async () => {
    const token = generateToken('ADMIN');
    
    // 1. Ocupamos la habitación 999 con una reserva individual previa
    await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${token}`)
        .send({
            hotelId: 1, guestId: 1, type: 'WALK_IN',
            checkIn: '2026-07-01', checkOut: '2026-07-05',
            rooms: [{ roomTypeId: 1, roomId: 999, pricePerNight: 100 }]
        });

    // 2. Intentamos registrar una delegación donde la ÚLTIMA habitación es la 999
    const groupPayload = {
        hotelId: 1,
        guestId: 500,
        type: 'WALK_IN',
        checkIn: '2026-07-01', 
        checkOut: '2026-07-05',
        rooms: [
            { roomTypeId: 1, roomId: 888, pricePerNight: 100 }, // Esta está libre
            { roomTypeId: 1, roomId: 999, pricePerNight: 100 }  // ¡ESTA ESTÁ OCUPADA!
        ]
    };

    const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${token}`)
        .send(groupPayload);

    // --- VERIFICACIONES CRÍTICAS ---
    
    // A. El servidor debe responder con error 400
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('ya está ocupada');

    // B. PRUEBA DE FUEGO: ¿Se guardó la habitación 888? 
    // Buscamos si existe alguna ReservationRoom con la habitación 888 para esa fecha
    const checkRoom = await ReservationRoom.findOne({ where: { roomId: 888 } });
    
    // DEBE SER NULL. Si existe, tu transacción falló y la base de datos quedó inconsistente.
    expect(checkRoom).toBeNull(); 
});
test('Overbooking de Capacidad: Debería rechazar si guestsInRoom > maxOccupancy', async () => {
    const token = generateToken('ADMIN');

    const payload = {
        hotelId: 1,
        guestId: 50,
        type: 'WALK_IN',
        checkIn: '2026-06-01',
        checkOut: '2026-06-05',
        rooms: [
            { 
                roomTypeId: 1, 
                roomId: 101, // Supongamos que esta tiene maxOccupancy: 2
                pricePerNight: 100,
                guestsInRoom: 4 // <--- Intentamos meter 4 personas
            }
        ]
    };

    const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${token}`)
        .send(payload);

    // Verificación
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('solo permite 2 personas'); // O el número que tenga tu semilla (seed)
});
test('Extensión de Estancia: Debería fallar si la habitación ya está reservada para las nuevas fechas', async () => {
    const token = generateToken('ADMIN');

    // 1. Crear Reserva A
    const resA = await request(app).post('/api/reservations').set('Authorization', `Bearer ${token}`)
        .send({
            hotelId: 1, guestId: 1, type: 'WALK_IN',
            checkIn: '2026-04-01', checkOut: '2026-04-05',
            rooms: [{ roomTypeId: 1, roomId: 202, pricePerNight: 100, guestsInRoom: 1 }]
        });

    // Validar que se creó (si esto falla, el ID será undefined)
    expect(resA.statusCode).toBe(201);
    const reservationId = resA.body.id; // <--- Asegúrate de que esto tenga valor

    // 2. Crear Reserva B (Conflicto)
    await request(app).post('/api/reservations').set('Authorization', `Bearer ${token}`)
        .send({
            hotelId: 1, guestId: 2, type: 'RESERVATION',
            checkIn: '2026-04-06', checkOut: '2026-04-10',
            rooms: [{ roomTypeId: 1, roomId: 202, pricePerNight: 100, guestsInRoom: 1 }]
        });

    // 3. Intentar Extensión
    const extension = await request(app)
        .patch(`/api/reservations/${reservationId}/extend`) // <--- Usamos la variable extraída
        .set('Authorization', `Bearer ${token}`)
        .send({ newCheckOut: '2026-04-08' });

    // Debug por si acaso:
    if (extension.statusCode !== 400) {
        console.log('Error recibido:', extension.body);
    }

    expect(extension.statusCode).toBe(400);
    expect(extension.body.error).toContain('ya está ocupada');
});
});