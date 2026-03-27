const { sequelize } = require('../config/db');
const Folio = require('./Folio');
const Charge = require('./Charge');
const Product = require('./Product');
const Payment = require('./Payment');

// Exportamos tanto los modelos como la instancia de conexión
module.exports = {
  sequelize,
  Folio,
  Charge,
  Product,
  Payment
};