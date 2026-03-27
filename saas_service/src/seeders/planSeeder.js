const { sequelize } = require('../config/db');
const Plan = require('../models/Plan');

const seedPlans = async () => {
  try {
    await sequelize.authenticate();
    console.log('⏳ Conectado. Iniciando población de planes...');

    // Datos basados exactamente en tu modelo Plan.js
    const plans = [
      { 
        id: 1, 
        name: 'Basic', 
        description: 'Ideal para hoteles pequeños o independientes',
        price: 29.00, 
        currency: 'BOB', //
        billingCycle: 'MONTHLY', //
        maxHotels: 1, //
        maxRooms: 50, //
        maxUsers: 5,  //
        features: { groupEvents: false, advancedReports: false }, //
        isActive: true,
        sortOrder: 1
      },
      { 
        id: 2, 
        name: 'Pro', 
        description: 'Para cadenas hoteleras con múltiples sedes',
        price: 79.00, 
        currency: 'BOB',
        billingCycle: 'MONTHLY',
        maxHotels: 5, 
        maxRooms: 200, 
        maxUsers: 20,
        features: { groupEvents: true, advancedReports: true },
        isActive: true,
        sortOrder: 2
      }
    ];

    // bulkCreate con updateOnDuplicate para permitir re-ejecución sin errores de llave primaria
    await Plan.bulkCreate(plans, { 
      updateOnDuplicate: [
        'name', 'description', 'price', 'maxHotels', 
        'maxRooms', 'maxUsers', 'features', 'isActive', 'sortOrder'
      ] 
    });

    console.log('✅ Seed completado: Planes sincronizados correctamente.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error ejecutando el seeder:', error);
    process.exit(1);
  }
};

seedPlans();