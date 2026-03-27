const jwt = require('jsonwebtoken');

const getTestToken = (role = 'ADMIN', tenantId = 'tenant-test-123') => {
    const payload = {
        id: 999,
        email: 'test@admin.com',
        role: role,
        tenantId: tenantId
    };
    
    // IMPORTANTE: Usa la misma JWT_SECRET que definiste en tu .env o docker-compose
    const secret = process.env.JWT_SECRET || 'TuPalabraSecretaSuperSegura123!';
    
    return jwt.sign(payload, secret, { expiresIn: '1h' });
};

module.exports = { getTestToken };