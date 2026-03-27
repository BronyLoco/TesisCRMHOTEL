const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(403).json({ error: 'No se proporcionó un token' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Inyectamos los datos del usuario en la request
        req.user = {
            id: decoded.id,
            firstName: decoded.firstName,
            role: decoded.role,
            tenantId: decoded.tenantId,
            hotelId: decoded.hotelId
        };
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido o expirado' });
    }
};

module.exports = verifyToken;