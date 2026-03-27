const jwt = require('jsonwebtoken');

/**
 * 1. SEGURIDAD INTER-SERVICIOS (SaaS <-> Auth)
 * Verifica que la petición provenga de otro microservicio confiable
 * mediante una clave secreta compartida en los headers.
 */
exports.verifyInternalKey = (req, res, next) => {
  const internalKey = req.headers['x-internal-key'];
  const secret = process.env.INTERNAL_SERVICES_SECRET || 'mi_clave_secreta_tesis';

  if (!internalKey || internalKey !== secret) {
    return res.status(401).json({ 
      error: 'Acceso denegado. Solo servicios internos autorizados (Invalid Internal Key).' 
    });
  }
  next();
};

/**
 * 2. SEGURIDAD DE USUARIO (Frontend <-> Auth)
 * Verifica el token JWT enviado por el cliente tras el Login.
 */
exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  // El formato esperado es "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Inyectamos los datos decodificados (id, tenantId, role) en el objeto request
    req.user = decoded; 
    
    next(); 
  } catch (error) {
    res.status(403).json({ error: 'Token inválido o expirado.' });
  }
};

/**
 * 3. CONTROL DE ACCESO BASADO EN ROLES (RBAC)
 * Restringe el acceso a rutas según el rol del usuario inyectado por verifyToken.
 * Uso: authorize('ADMIN', 'MANAGER')
 */
exports.authorize = (...allowedRoles) => {
  return (req, res, next) => {
    // Si el usuario no existe en la petición o su rol no está permitido
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: `Acceso prohibido. Se requiere uno de los siguientes roles: ${allowedRoles.join(', ')}` 
      });
    }
    next();
  };
};