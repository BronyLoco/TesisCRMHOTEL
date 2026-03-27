import api from './axiosConfig';

export const saasApi = {
    // ==========================================
    // SECCIÓN DE PLANES (Basado en planRoutes.js)
    // ==========================================
    
    /**
     * Obtiene los planes activos para mostrar en el formulario de registro
     * Endpoint: GET /api/plans/public
     */
    getPublicPlans: () => {
        const fullUrl = api.getUri() + 'plans/public';
        console.log('🔍 Ruta completa de getPublicPlans:', fullUrl);
        return api.get('/plans/public');
    },

    /**
     * Crea un nuevo plan (Uso exclusivo de ADMIN del SaaS)
     * Endpoint: POST /api/plans
     */
    createPlan: (planData) => api.post('/plans', planData),

    /**
     * Actualiza un plan existente
     * Endpoint: PUT /api/plans/:id
     */
    updatePlan: (id, planData) => api.put(`/plans/${id}`, planData),

    /**
     * Desactiva un plan (Borrado lógico)
     * Endpoint: DELETE /api/plans/:id
     */
    deletePlan: (id) => api.delete(`/plans/${id}`),


    // ==========================================
    // SECCIÓN DE TENANTS (Basado en tenantRoutes.js)
    // ==========================================

    /**
     * Registra un nuevo Tenant
     * Endpoint: POST /api/tenants
     */
    registerTenant: async (tenantData) => {
        console.log('📤 [SAAS-API] Enviando solicitud de registro:', {
            url: api.getUri() + 'tenants',
            data: { ...tenantData, password: '[HIDDEN]' }
        });

        try {
            const response = await api.post('/tenants/', tenantData);
            
            console.log('📥 [SAAS-API] Respuesta recibida:', {
                status: response.status,
                data: response.data,
                headers: response.headers
            });
            
            return response;
        } catch (error) {
            console.error('💥 [SAAS-API] Error en la llamada:', {
                message: error.message,
                code: error.code,
                response: error.response?.data,
                status: error.response?.status,
                config: error.config
            });
            throw error;
        }
    },

    /**
     * Obtiene todos los tenants (Vista de SuperAdmin)
     * Endpoint: GET /api/tenants
     */
    getAllTenants: () => api.get('/tenants'),

    /**
     * Obtiene los detalles de un tenant específico
     * Endpoint: GET /api/tenants/:id
     */
    getTenantById: (id) => api.get(`/tenants/${id}`),

    /**
     * Borrado lógico de un tenant
     * Endpoint: DELETE /api/tenants/:id
     */
    removeTenant: (id) => api.delete(`/tenants/${id}`),

    /**
     * Borrado físico (Solo para limpieza en Desarrollo)
     * Endpoint: DELETE /api/tenants/:id/permanent
     */
    hardDeleteTenant: (id) => api.delete(`/tenants/${id}/permanent`),

    /**
     * Obtiene los hoteles pertenecientes a un Tenant específico
     * Endpoint: GET /api/hotels/tenant/:tenantId
     */
    getMyHotels: (tenantId) => {
        const fullUrl = api.getUri() + `hotels/tenant/${tenantId}`;
        console.log('🔍 [SAAS-API] URL completa de getMyHotels:', fullUrl);
        console.log('📤 [SAAS-API] Solicitando hoteles para tenant:', tenantId);
        return api.get(`/hotels/tenant/${tenantId}`);
    },

    /**
     * Crea un nuevo hotel en el microservicio de hoteles
     * POST /api/hotels/
     */
    createHotel: (hotelData) => {
        return api.post('/hotels', hotelData);
    },
};