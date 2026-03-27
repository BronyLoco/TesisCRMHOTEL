const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Importamos todos los middlewares necesarios
const { 
  verifyToken, 
  authorize, 
  verifyInternalKey 
} = require('../middleware/authMiddleware');

/**
 * 1. RUTAS DE COMUNICACIÓN INTER-SERVICIOS
 * Estas rutas NO usan JWT porque son llamadas de servidor a servidor.
 * Usan una API Key interna para validarse.
 */
router.post(
  '/register-internal', 
  authController.registerInternal
);


/**
 * 2. RUTAS PÚBLICAS
 * Disponibles para cualquier usuario (Registro manual o Login).
 */
router.post('/register', authController.register);
router.post('/login', authController.login);


/**
 * 3. RUTAS PROTEGIDAS POR JWT
 * Requieren que el usuario esté logueado y tenga un token válido.
 */

// Obtener perfil del usuario actual
router.get('/me', authController.getMe);

// Ruta administrativa de ejemplo con restricción de rol
router.get(
  '/users',
  authorize('SUPERADMIN'), 
  (req, res) => {
    res.json({ message: "Hola, Jefe Supremo" });
  }
);

module.exports = router;