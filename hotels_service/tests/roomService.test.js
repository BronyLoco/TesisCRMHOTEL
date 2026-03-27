const roomService = require('../services/roomService');
const { Room, sequelize } = require('../models');

jest.mock('../models', () => ({
  Room: {
    findAll: jest.fn(),
    findByPk: jest.fn()
  },
  sequelize: {
    fn: jest.fn(),
    col: jest.fn()
  }
}));

describe('Room Service Tests', () => {
  test('Debería generar el resumen de estados correctamente', async () => {
    // Simulamos lo que devuelve Sequelize en un Group By
    const mockDbResponse = [
      { get: (key) => (key === 'count' ? '10' : 'AVAILABLE'), status: 'AVAILABLE' },
      { get: (key) => (key === 'count' ? '5' : 'OCCUPIED'), status: 'OCCUPIED' }
    ];

    Room.findAll.mockResolvedValue(mockDbResponse);

    const summary = await roomService.getHotelStatusSummary(101);

    expect(summary).toEqual({
      AVAILABLE: 10,
      OCCUPIED: 5
    });
  });
});