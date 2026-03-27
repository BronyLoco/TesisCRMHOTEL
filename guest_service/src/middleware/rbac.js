const checkRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(500).json({ error: 'RBAC requiere verifyToken previo' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                error: `Acceso denegado. Se requiere rol: ${allowedRoles.join(' o ')}` 
            });
        }
        next();
    };
};

module.exports = checkRole;