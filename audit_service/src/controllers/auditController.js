const auditService = require('../services/auditService');

exports.recordEvent = async (req, res) => {
    try {
        const log = await auditService.createLog(req.body);
        res.status(201).json({ success: true, data: log });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

exports.getLogs = async (req, res) => {
    try {
        const { tenantId } = req.query; // En producción vendría del token JWT
        const logs = await auditService.listLogs(tenantId, req.query);
        res.status(200).json({ success: true, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getDashboardData = async (req, res) => {
    try {
        const data = await auditService.getDashboardLogs(req.query);
        res.status(200).json({ success: true, ...data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const stats = await auditService.getAuditStats(req.query.tenantId);
        res.status(200).json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getTimeline = async (req, res) => {
    try {
        const { tenantId } = req.query;
        const { entityType, entityId } = req.params;

        const history = await auditService.getEntityHistory(tenantId, entityType, entityId);
        
        res.status(200).json({ 
            success: true, 
            count: history.length,
            data: history 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};