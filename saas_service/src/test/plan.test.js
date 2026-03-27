// tests/planService.test.js
const planService = require('../services/planService');
const Plan = require('../models/Plan');

// Mockeamos el modelo Plan
jest.mock('../models/Plan');

describe('PlanService - Unidad', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('getPublicPlans debe filtrar por isActive y ordenar por sortOrder', async () => {
    const mockData = [{ id: 1, name: 'Plan Test', isActive: true }];
    Plan.findAll.mockResolvedValue(mockData);

    const result = await planService.getPublicPlans();

    expect(Plan.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { isActive: true },
      order: [['sortOrder', 'ASC']]
    }));
    expect(result).toEqual(mockData);
  });

  test('deactivatePlan debe cambiar el estado a false', async () => {
    const mockInstance = { 
      id: 1, 
      isActive: true, 
      update: jest.fn().mockResolvedValue({ id: 1, isActive: false }) 
    };
    Plan.findByPk.mockResolvedValue(mockInstance);

    const result = await planService.deactivatePlan(1);

    expect(mockInstance.update).toHaveBeenCalledWith({ isActive: false });
    expect(result.isActive).toBe(false);
  });
});