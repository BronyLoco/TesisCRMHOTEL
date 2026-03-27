const { Hotel, Room, RoomType, RoomBed } = require('../models');

const runSeed = async () => {
  try {
    console.log('🌱 Iniciando Seeding...');

    // 1. Crear un Hotel de prueba (Asumiendo que tenantId 1 existe en SaaS)
    const hotel = await Hotel.create({
      tenantId: 1,
      name: "Hotel Tarija Real",
      address: "Av. Las Panosas",
      city: "Tarija",
      stars: 5
    });

    // 2. Crear un RoomType BASE (Nivel 1 - Plantilla del Tenant)
    const baseType = await RoomType.create({
      tenantId: 1,
      hotelId: null, // Es base
      name: "Suite Estándar",
      category: "SUITE",
      basePrice: 150.00,
      capacity: 2,
      amenities: ["WiFi", "TV", "Minibar"]
    });

    // 3. Crear un RoomType PERSONALIZADO (Nivel 2 - Para el Hotel específico)
    const hotelType = await RoomType.create({
      tenantId: 1,
      hotelId: hotel.id,
      parentTypeId: baseType.id, // Hereda de Suite Estándar
      name: "Suite Tarija VIP", 
      basePrice: 180.00, // Sobreercribe el precio base
      amenities: ["WiFi", "TV", "Minibar", "Jacuzzi"] // Añade Jacuzzi
    });

    // 4. Crear una Habitación usando el tipo del Hotel
    const room = await Room.create({
      hotelId: hotel.id,
      tenantId: 1,
      roomTypeId: hotelType.id,
      number: "101",
      floor: "1",
      maxOccupancy: 2,
      status: 'AVAILABLE'
    });

    // 5. Añadir Camas a esa habitación
    await RoomBed.bulkCreate([
      { roomId: room.id, bedType: 'KING', label: 'Cama Principal' }
    ]);

    console.log('✅ Seed finalizado con éxito');
  } catch (error) {
    console.error('❌ Error en el Seed:', error.message);
  }
};

module.exports = runSeed;