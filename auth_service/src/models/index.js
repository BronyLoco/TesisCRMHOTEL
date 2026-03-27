const { sequelize } = require('../config/db');
const User = require('./User');

// Aquí podrías agregar más modelos si decides separar Roles en otra tabla
module.exports = {
  User,
  sequelize
};