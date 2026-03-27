const { sequelize } = require('../config/db');
const AuditLog = require('./AuditLog');

module.exports = {
    sequelize,
    AuditLog
};