const { User } = require('../models');
const jwt = require('jsonwebtoken');
const axios = require('axios');

exports.registerInternal = async (userData) => {
  console.log(' [AUTH-SERVICE] Datos recibidos para registro interno:', {
    ...userData,
    password: '[HIDDEN]'
  });

  // Verificamos si el usuario ya existe para evitar errores de Sequelize
  console.log(' [AUTH-SERVICE] Verificando si email ya existe:', userData.email);
  const existingUser = await User.findOne({ where: { email: userData.email } });
  if (existingUser) {
    console.log(' [AUTH-SERVICE] Email ya registrado:', userData.email);
    throw new Error('El email ya está registrado en el sistema de autenticación.');
  }

  try {
    console.log(' [AUTH-SERVICE] Creando nuevo usuario:', {
      username: userData.username,
      email: userData.email,
      role: userData.role || 'ADMIN',
      tenantId: userData.tenantId
    });

    // El hashing ocurre automáticamente en el hook beforeCreate del modelo User.js
    const newUser = await User.create({
      ...userData,
      role: userData.role || 'ADMIN', // Nos aseguramos que sea ADMIN si viene del SaaS
      isActive: true
    });

    console.log(' [AUTH-SERVICE] Usuario creado exitosamente:', {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      tenantId: newUser.tenantId
    });

    return newUser;

  } catch (error) {
    console.error(' [AUTH-SERVICE] Error al crear usuario:', {
      message: error.message,
      stack: error.stack,
      userData: { ...userData, password: '[HIDDEN]' }
    });
    throw error;
  }
};

/**
 * Registra un nuevo usuario en el sistema
 */
exports.register = async (userData) => {
  // El hashing de la contraseña ocurre automáticamente en el modelo User.js (Hook beforeCreate)
  return await User.create(userData);
};

/**
 * Valida credenciales y genera un token JWT
 */
exports.login = async (email, password) => {
  const user = await User.findOne({ where: { email, isActive: true } });
  
  if (!user) throw new Error('Credenciales inválidas');

  // Usamos el método comparePassword que definimos en el prototipo del modelo
  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new Error('Credenciales inválidas');

  // Generar Token
  const token = jwt.sign(
    { 
      id: user.id, 
      role: user.role, 
      tenantId: user.tenantId, 
      email: user.email 
    },
    process.env.JWT_SECRET,
    { expiresIn: '8h' } // El token expira en 8 horas
  );

  return { 
    token, 
    user: { 
      id: user.id, 
      username: user.username, 
      role: user.role, 
      tenantId: user.tenantId 
    } 
  };
};