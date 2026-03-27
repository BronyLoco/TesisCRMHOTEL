import api from './axiosConfig';

export const reservationApi = {
    // 1. Buscar si el huésped ya existe (GUESTS_SERVICE)
    findGuestByDocument: (tenantId, documentId) => 
        api.get(`/guests/search`, { params: { tenantId, documentId } }),

    // 2. Crear huésped nuevo si no existe (GUESTS_SERVICE)
    createGuest: (guestData) => 
        api.post(`/guests`, guestData),

    // 3. Obtener habitaciones disponibles hoy (ROOMS_SERVICE)
    getAvailableRooms: (hotelId, roomTypeId) => 
        api.get(`/rooms/available`, { params: { hotelId, roomTypeId } }),

    // 4. Crear el bloque completo de la reserva (RESERVATIONS_SERVICE)
    // El backend debe encargarse de insertar en Reservation y ReservationRoom en una transacción
    createWalkIn: (walkInData) => 
        api.post(`/reservations/walk-in`, walkInData)
};