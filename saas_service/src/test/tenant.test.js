// tests/tenantService.test.js
const tenantService = require('../services/tenantService');
const Tenant = require('../models/Tenant');
const Plan = require('../models/Plan');
const axios = require('axios');

jest.mock('../models/Tenant');
jest.mock('../models/Plan');
jest.mock('axios');

describe('TenantService - Registro Atómico', () => {
  
  const mockRegistrationData = {
    userData: { username: 'admin', email: 'test@hotel.com', password: '123' },
    tenantData: { companyName: 'Hotel Palace', planId: 1 }
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('Debe fallar si el plan seleccionado no existe', async () => {
    Plan.findByPk.mockResolvedValue(null); // Simulamos plan no encontrado

    await expect(tenantService.createFullRegistration(mockRegistrationData))
      .rejects.toThrow('El plan seleccionado no existe.');
  });

  test('Debe crear el Tenant y llamar al servicio de Auth correctamente', async () => {
    // 1. Mock de Plan
    Plan.findByPk.mockResolvedValue({ id: 1, name: 'Basic', isActive: true, maxRooms: 10 });
    
    // 2. Mock de Tenant.create
    const mockTenantInstance = { 
        id: 101, 
        update: jest.fn().mockResolvedValue(true) 
    };
    Tenant.create.mockResolvedValue(mockTenantInstance);

    // 3. Mock de Axios (Auth Service)
    axios.post.mockResolvedValue({ 
        data: { id: 50, username: 'admin' } 
    });

    const result = await tenantService.createFullRegistration(mockRegistrationData);

    // Verificaciones:
    expect(Tenant.create).toHaveBeenCalled();
    expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('register-internal'),
        expect.objectContaining({ tenantId: 101 })
    );
    // Verificar que se actualizó el ownerUserId con el ID devuelto por Auth
    expect(mockTenantInstance.update).toHaveBeenCalledWith({ ownerUserId: 50 });
    expect(result.user.id).toBe(50);
  });

  test('ROLLBACK: Debe destruir el Tenant si el servicio de Auth falla', async () => {
    Plan.findByPk.mockResolvedValue({ id: 1, name: 'Basic', isActive: true, maxRooms: 10 });
    const mockTenantInstance = { 
        id: 101, 
        destroy: jest.fn().mockResolvedValue(true) 
    };
    Tenant.create.mockResolvedValue(mockTenantInstance);

    // Simulamos que Auth Service está caído o da error
    axios.post.mockRejectedValue(new Error('Auth Service Error'));

    await expect(tenantService.createFullRegistration(mockRegistrationData))
      .rejects.toThrow(/Fallo en el registro coordinado/);

    // El corazón del rollback:
    expect(mockTenantInstance.destroy).toHaveBeenCalledWith({ force: true });
  });
});