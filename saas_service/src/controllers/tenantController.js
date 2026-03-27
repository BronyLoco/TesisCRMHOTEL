const tenantService = require('../services/tenantService');

/**
 * GET /api/tenants
 * Lista todos los tenants — proteger con middleware SUPERADMIN en producción
 */
exports.getAll = async (req, res) => {
  try {
    const tenants = await tenantService.getAllTenants();
    res.json(tenants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * POST /api/tenants
 * Registro atómico: crea Tenant + Usuario Admin en auth-service.
 * El rollback en caso de fallo vive en tenantService, no aquí.
 */
exports.register = async (req, res) => {
  const { userData, tenantData } = req.body;

  console.log('📥 [TENANT-CONTROLLER] Datos recibidos:', {
    userData: { ...userData, password: '[HIDDEN]' },
    tenantData
  });

  if (!userData || !tenantData) {
    console.log('❌ [TENANT-CONTROLLER] Faltan datos:', { userData: !!userData, tenantData: !!tenantData });
    return res.status(400).json({ error: 'Se requieren userData y tenantData' });
  }

  try {
    console.log('🚀 [TENANT-CONTROLLER] Iniciando registro coordinado...');
    const result = await tenantService.createFullRegistration({
      userData: {
        ...userData,
        role: 'ADMIN', // el primer usuario siempre es ADMIN
        isActive: true
      },
      tenantData
    });

    console.log('✅ [TENANT-CONTROLLER] Registro completado:', {
      tenantId: result.tenant.id,
      userId: result.user.id,
      tenantName: result.tenant.companyName
    });

    res.status(201).json({
      message: 'Registro completado con éxito',
      tenant: result.tenant,
      adminUser: result.user
    });

  } catch (error) {
    console.error('💥 [TENANT-CONTROLLER] Error en registro:', {
      message: error.message,
      stack: error.stack,
      response: error.response?.data
    });

    // El rollback ya ocurrió en tenantService si fue necesario
    // error.response existe si el fallo vino de axios (auth-service)
    const status  = error.response?.status  || 400;
    const message = error.response?.data?.error || error.message;
    res.status(status).json({ error: `Fallo en el registro: ${message}` });
  }
};

/**
 * GET /api/tenants/:id
 */
exports.getById = async (req, res) => {
  try {
    const tenant = await tenantService.getTenant(req.params.id);
    if (!tenant) return res.status(404).json({ message: 'Tenant no encontrado' });
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * DELETE /api/tenants/:id
 * Soft delete — cambia status a CANCELLED
 */
exports.remove = async (req, res) => {
  try {
    await tenantService.softDeleteTenant(req.params.id);
    res.json({ message: 'Tenant cancelado correctamente' });
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};

/**
 * DELETE /api/tenants/:id/permanent
 * Hard delete — solo para DEV/tests
 */
exports.permanentRemove = async (req, res) => {
  try {
    await tenantService.hardDeleteTenant(req.params.id);
    res.json({ message: 'Tenant eliminado físicamente' });
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ error: error.message });
  }
};
