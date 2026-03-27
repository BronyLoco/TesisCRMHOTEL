const hotelService = require('../services/hotelService');
const { Hotel } = require('../models');
const axios = require('axios');

// Mockeamos las dependencias
jest.mock('../models');
jest.mock('axios');

describe('Hotel Service Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('Debería retornar todos los hoteles de un Tenant específico', async () => {
    const mockHotels = [
      { id: 1, name: 'Hotel Alpha', tenantId: 1, isActive: true },
      { id: 2, name: 'Hotel Beta', tenantId: 1, isActive: true }
    ];

    Hotel.findAll.mockResolvedValue(mockHotels);

    const result = await hotelService.getAllByTenant(1);

    expect(Hotel.findAll).toHaveBeenCalledWith({
      where: { tenantId: 1, isActive: true }
    });
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe('Hotel Alpha');
  });

  test('Debería lanzar error al crear hotel si el Tenant está inactivo', async () => {
    // Simulamos respuesta de saas-service diciendo que el tenant está suspendido
    axios.get.mockResolvedValue({ data: { status: 'SUSPENDED' } });

    const newHotelData = { name: 'New Hotel', tenantId: 1 };

    await expect(hotelService.createHotel(newHotelData))
      .rejects
      .toThrow('El tenant está inactivo');
  });
});