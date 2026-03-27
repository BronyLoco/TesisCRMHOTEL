// Sugerencia para completar roomService en hotelApi.js
import api from './axiosConfig';

export const hotelApi = {
    getRoomsStatus: (hotelId) => api.get(`/hotels/${hotelId}/rooms`),
    getGuestsByStatus: (hotelId, status) => 
        api.get(`/guests`, { params: { hotelId, status } }),
};

export const roomService = {
  getRoomsByHotel: (hotelId) => api.get(`/rooms/hotel/${hotelId}`),
  getSummary: (hotelId) => api.get(`/rooms/hotel/${hotelId}/summary`),
  getAttentionRequired: (hotelId) => api.get(`/rooms/hotel/${hotelId}/attention-required`),
  
  createRoom: (roomData) => api.post('/rooms', roomData),
  getRoom: (id) => api.get(`/rooms/${id}`),
  updateRoom: (id, roomData) => api.put(`/rooms/${id}`, roomData),
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
  
  getRoomTypes: () => api.get('/room-types'),
  createRoomType: (roomTypeData) => api.post('/room-types', roomTypeData),
  updateRoomType: (id, roomTypeData) => api.put(`/room-types/${id}`, roomTypeData),
  deleteRoomType: (id) => api.delete(`/room-types/${id}`),
  
  createMaintenance: (data) => api.post('/rooms/maintenance', data),
};