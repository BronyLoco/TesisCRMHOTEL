const { AuditLog } = require('../models');
const { Op } = require('sequelize');

class AuditService {
    /**
     * 1. Registrar un evento (Ingesta de datos)
     * Centraliza los logs de todos los microservicios.
     */
    async createLog(logData) {
        // Validaciones de integridad para la auditoría
        if (!logData.service || !logData.action) {
            throw new Error('Datos de auditoría incompletos: service y action son requeridos');
        }

        return await AuditLog.create({
            tenantId: logData.tenantId,
            hotelId: logData.hotelId,
            correlationId: logData.correlationId || undefined, // Genera uno nuevo si no viene
            service: logData.service,
            severity: logData.severity || 'INFO',
            action: logData.action,
            entityType: logData.entityType,
            entityId: String(logData.entityId),
            previousData: logData.previousData,
            newData: logData.newData,
            userId: logData.userId,
            username: logData.username,
            ipAddress: logData.ipAddress,
            userAgent: logData.userAgent,
            reason: logData.reason
        });
    }

    /**
     * 2. Listar logs con filtros avanzados para el Dashboard
     */
    async listLogs(tenantId, filters = {}) {
        const { 
            service, 
            severity, 
            userId, 
            entityType, 
            startDate, 
            endDate 
        } = filters;

        const where = { tenantId };

        if (service) where.service = service;
        if (severity) where.severity = severity;
        if (userId) where.userId = userId;
        if (entityType) where.entityType = entityType;

        // Filtro por rango de fechas
        if (startDate && endDate) {
            where.createdAt = {
                [Op.between]: [new Date(startDate), new Date(endDate)]
            };
        }

        return await AuditLog.findAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: 100 // Paginación básica por seguridad
        });
    }

    /**
     * 3. Obtener el "Timeline" de una entidad específica
     * Ejemplo: Ver todos los cambios que ha sufrido la Reserva #500
     */
    async getEntityHistory(tenantId, entityType, entityId) {
        return await AuditLog.findAll({
            where: { 
                tenantId, 
                entityType, 
                entityId: String(entityId) 
            },
            order: [['createdAt', 'ASC']]
        });
    }

    async getDashboardLogs(query) {
        const { 
            tenantId, 
            service, 
            severity, 
            action, 
            startDate, 
            endDate, 
            page = 1, 
            limit = 20 
        } = query;

        const where = {};
        if (tenantId) where.tenantId = tenantId;
        if (service) where.service = service;
        if (severity) where.severity = severity;
        if (action) where.action = { [Op.iLike]: `%${action}%` };

        // Filtro de fechas (crucial para auditoría)
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt[Op.gte] = new Date(startDate);
            if (endDate) where.createdAt[Op.lte] = new Date(endDate);
        }

        const offset = (page - 1) * limit;

        const { count, rows } = await AuditLog.findAndCountAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        return {
            totalItems: count,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page),
            logs: rows
        };
    }

    /**
     * Estadísticas rápidas para los widgets del Dashboard
     */
    async getAuditStats(tenantId) {
        const totalLogs = await AuditLog.count({ where: { tenantId } });
        const criticalEvents = await AuditLog.count({ 
            where: { tenantId, severity: 'CRITICAL' } 
        });
        
        return { totalLogs, criticalEvents };
    }

    async getEntityHistory(tenantId, entityType, entityId) {
    if (!tenantId || !entityType || !entityId) {
        throw new Error('Faltan parámetros obligatorios: tenantId, entityType o entityId');
    }

    return await AuditLog.findAll({
        where: {
            tenantId,
            entityType,
            entityId: String(entityId) // Aseguramos coincidencia de tipos
        },
        order: [['createdAt', 'DESC'], ['id', 'DESC']]
    });
}

}

module.exports = new AuditService();