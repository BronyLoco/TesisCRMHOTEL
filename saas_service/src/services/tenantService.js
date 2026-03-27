const Tenant = require('../models/Tenant');
const Plan   = require('../models/Plan');
const axios  = require('axios');

class TenantService {

  async createFullRegistration(registrationData) {
    const { userData, tenantData } = registrationData;

    console.log('🏗️ [TENANT-SERVICE] Iniciando registro coordinado:', {
      userData: { ...userData, password: '[HIDDEN]' },
      tenantData
    });

    // 1. Validar que el plan existe y está activo
    console.log('🔍 [TENANT-SERVICE] Validando plan ID:', tenantData.planId);
    const plan = await Plan.findByPk(tenantData.planId);
    if (!plan) {
      console.log('❌ [TENANT-SERVICE] Plan no encontrado:', tenantData.planId);
      throw new Error('El plan seleccionado no existe.');
    }
    if (!plan.isActive) {
      console.log('❌ [TENANT-SERVICE] Plan inactivo:', plan.name);
      throw new Error('El plan seleccionado no está disponible.');
    }
    console.log('✅ [TENANT-SERVICE] Plan válido:', plan.name);

    // 2. Calcular fin de trial (15 días desde hoy)
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 15);

    let newTenant = null;
    try {
      // 3. Crear Tenant con ownerUserId temporal (0) — se actualiza en paso 5
      console.log('🏢 [TENANT-SERVICE] Creando tenant:', {
        companyName: tenantData.companyName,
        planId: tenantData.planId,
        trialEndsAt
      });
      
      newTenant = await Tenant.create({
        ...tenantData,
        ownerUserId: 0,
        trialEndsAt,
        status: 'TRIAL'
      });

      console.log('✅ [TENANT-SERVICE] Tenant creado con ID:', newTenant.id);

      // 4. Crear usuario admin en auth-service
      console.log('👤 [TENANT-SERVICE] Llamando a auth-service para crear usuario:', {
        email: userData.email,
        username: userData.username,
        tenantId: newTenant.id
      });

      const authResponse = await axios.post(
        'http://auth-service:3001/api/auth/register-internal',
        {
          ...userData,
          tenantId: newTenant.id, // INTEGER — no convertir a string
          role: 'ADMIN'
        }
      );

      const createdUser = authResponse.data;
      console.log('✅ [TENANT-SERVICE] Usuario creado en auth-service:', {
        userId: createdUser.id,
        username: createdUser.username
      });

      // 5. Actualizar Tenant con el ID real del usuario creado
      console.log('🔄 [TENANT-SERVICE] Actualizando ownerUserId del tenant...');
      await newTenant.update({ ownerUserId: createdUser.id });
      console.log('✅ [TENANT-SERVICE] Tenant actualizado con ownerUserId:', createdUser.id);

      const result = {
        tenant: newTenant,
        user: {
          id:       createdUser.id,
          username: createdUser.username,
          email:    createdUser.email
        }
      };

      console.log('🎉 [TENANT-SERVICE] Registro coordinado completado exitosamente');
      return result;

    } catch (error) {
      console.error('💥 [TENANT-SERVICE] Error en registro coordinado:', {
        message: error.message,
        stack: error.stack,
        response: error.response?.data,
        tenantId: newTenant?.id
      });

      // Rollback: si auth-service falla, eliminar el Tenant para no dejar basura
      if (newTenant) {
        console.log('🗑️ [TENANT-SERVICE] Ejecutando rollback - eliminando tenant...');
        try {
          await newTenant.destroy({ force: true });
          console.log('✅ [TENANT-SERVICE] Rollback completado');
        } catch (rollbackError) {
          console.error('❌ [TENANT-SERVICE] Error en rollback:', rollbackError.message);
        }
      }
      
      const errorMsg = error.response?.data?.error || error.message;
      throw new Error(`Fallo en el registro coordinado: ${errorMsg}`);
    }
  }

  async getAllTenants() {
    return await Tenant.findAll({
      include: [{ model: Plan, attributes: ['id', 'name', 'billingCycle'] }]
    });
  }

  async getTenant(id) {
    return await Tenant.findByPk(id, {
      include: [{ model: Plan, attributes: ['id', 'name', 'billingCycle'] }]
    });
  }

  // Soft delete: marca como CANCELLED sin borrar de la BD
  // El modelo Tenant no usa paranoid — usamos status en su lugar
  async softDeleteTenant(id) {
    const tenant = await Tenant.findByPk(id);
    if (!tenant) throw new Error('Tenant no encontrado');
    if (tenant.status === 'CANCELLED') throw new Error('El tenant ya está cancelado');
    return await tenant.update({ status: 'CANCELLED' });
  }

  // Hard delete: borrado físico — solo para entornos de desarrollo/tests
  async hardDeleteTenant(id) {
    const tenant = await Tenant.findByPk(id);
    if (!tenant) throw new Error('Tenant no encontrado');
    return await tenant.destroy({ force: true });
  }
}

module.exports = new TenantService();
