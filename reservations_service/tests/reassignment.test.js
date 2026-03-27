const request = require('supertest');
const app = require('../src/app'); // Importamos la app de express
const { 
    Reservation, 
    ReservationRoom, 
    RoomReassignment, 
    sequelize 
} = require('../src/models'); // Importamos los modelos y la conexión
const jwt = require('jsonwebtoken');

// 1. DEFINICIÓN: Helper para generar el Token
const generateToken = (role = 'ADMIN', tenantId = 'tarija-01') => {
    const secret = process.env.JWT_SECRET || 'TuPalabraSecretaSuperSegura123!';
    return jwt.sign(
        { id: 1, role, tenantId, name: 'Admin Test' }, 
        secret, 
        { expiresIn: '1h' }
    );
};

// 2. ESTRUCTURA: Suite de pruebas
describe('Reservations Service - Reassignment Logic', () => {

    // Se ejecuta una vez antes de todos los tests
    beforeAll(async () => {
        await sequelize.authenticate();
        // Sincronizamos para asegurar que las tablas existan
        await sequelize.sync({ alter: true });
    });

    // Se ejecuta antes de CADA test (limpieza)
    beforeEach(async () => {
        // Limpiamos las tablas involucradas en orden por las FK
        await RoomReassignment.destroy({ where: {}, truncate: true, cascade: true });
        await ReservationRoom.destroy({ where: {}, truncate: true, cascade: true });
        await Reservation.destroy({ where: {}, truncate: true, cascade: true });
    });

    // Se ejecuta al final de todo
    afterAll(async () => {
        await sequelize.close();
    });

    // 3. EL TEST DE REASIGNACIÓN
    test('Debería reasignar habitación y crear historial inmutable', async () => {
        const token = generateToken('ADMIN');
        
        // --- PASO 1: Crear la reserva inicial (Habitación 101) ---
        const setupRes = await request(app)
            .post('/api/reservations')
            .set('Authorization', `Bearer ${token}`)
            .send({
                hotelId: 1,
                guestId: 1,
                type: 'WALK_IN',
                checkIn: '2026-03-24',
                checkOut: '2026-03-26',
                rooms: [{ 
                    roomTypeId: 1, 
                    roomId: 101, 
                    pricePerNight: 100 
                }]
            });

        // Verificamos que se creó bien para seguir
        expect(setupRes.statusCode).toBe(201);
        const reservationRoomId = setupRes.body.ReservationRooms[0].id;

        // --- PASO 2: Ejecutar la reasignación a la 102 ---
        const reassignRes = await request(app)
            .patch(`/api/reservations/rooms/${reservationRoomId}/reassign`)
            .set('Authorization', `Bearer ${token}`)
            .send({
                newRoomId: 102,
                reason: 'MAINTENANCE',
                notes: 'Fuga de agua en el baño'
            });

        if (reassignRes.statusCode !== 200) {
            console.error('❌ Error en reasignación:', reassignRes.body);
        }

        expect(reassignRes.statusCode).toBe(200);

        // --- PASO 3: VERIFICACIÓN EN BASE DE DATOS ---
        
        // A. ¿Se actualizó la habitación actual?
        const updatedRoom = await ReservationRoom.findByPk(reservationRoomId);
        expect(updatedRoom.roomId).toBe(102);

        // B. ¿Se creó el registro en la tabla de historial?
        const history = await RoomReassignment.findOne({ 
            where: { reservationRoomId } 
        });
        
        expect(history).toBeDefined();
        expect(history.previousRoomId).toBe(101);
        expect(history.newRoomId).toBe(102);
        expect(history.reason).toBe('MAINTENANCE');
        expect(history.changedByName).toBe('Admin Test');
    });

    // Test de error: Intentar reasignar algo que no existe
    test('Debería fallar (400) si el ID de habitación de reserva es inválido', async () => {
        const token = generateToken('ADMIN');
        const res = await request(app)
            .patch('/api/reservations/rooms/9999/reassign')
            .set('Authorization', `Bearer ${token}`)
            .send({ newRoomId: 202, reason: 'OTHER' });

        expect(res.statusCode).toBe(400);
    });
});