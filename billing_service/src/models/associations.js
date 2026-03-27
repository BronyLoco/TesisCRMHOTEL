const Folio   = require('./Folio');
const Charge  = require('./Charge');
const Product = require('./Product');
const Payment = require('./Payment');

const setupAssociations = () => {

  // ── Folio ↔ Charge ────────────────────────────────────────────────────────
  // Un folio tiene muchos cargos. 
  Folio.hasMany(Charge, { 
    foreignKey: 'folioId', 
    as: 'Charges' 
  });
  Charge.belongsTo(Folio, { 
    foreignKey: 'folioId', 
    as: 'Folio' 
  });

  // Alias extra para cargos anulados (útil para auditoría)
  Folio.hasMany(Charge, { 
    foreignKey: 'folioId', 
    as: 'VoidedCharges',
    scope: { isVoided: true } 
  });

  // ── Product ↔ Charge ──────────────────────────────────────────────────────
  // Relación opcional: un cargo puede nacer de un producto del catálogo.
  Product.hasMany(Charge, { 
    foreignKey: 'productId', 
    as: 'Charges' 
  });
  Charge.belongsTo(Product, { 
    foreignKey: 'productId', 
    as: 'Product',
    constraints: false 
  });

  // ── Folio ↔ Payment ───────────────────────────────────────────────────────
  // Un folio puede tener múltiples pagos (abonos).
  Folio.hasMany(Payment, { 
    foreignKey: 'folioId', 
    as: 'Payments' 
  });
  Payment.belongsTo(Folio, { 
    foreignKey: 'folioId', 
    as: 'Folio' 
  });

  console.log('✅ Asociaciones billing_service configuradas con alias');
};

module.exports = { setupAssociations };