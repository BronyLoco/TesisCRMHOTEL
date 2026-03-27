import api from './axiosConfig';

export const auditApi = {
    // Para la tabla principal del Dashboard
    getLogs: (params) => api.get('/audit/dashboard', { params }),
    
    // Para los cuadritos de arriba (Total de logs, críticos, etc)
    getStats: (tenantId) => api.get('/audit/stats', { params: { tenantId } }),
    
    // Para la vista de detalle de un objeto
    getTimeline: (type, id, tenantId) => 
        api.get(`/audit/timeline/${type}/${id}`, { params: { tenantId } })
};