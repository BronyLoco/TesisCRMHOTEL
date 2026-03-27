const { sequelize, Room, RoomType, RoomBed, Hotel, RoomMaintenance } = require('../models');
const { Op } = require('sequelize');

// ── Lógica de herencia de RoomType ────────────────────────────────────────
// Si el tipo tiene parentTypeId, mezcla sus campos con los del tipo base.
// Los campos null en el override NO pisan el valor del base (fallback correcto).
const getMergedRoomType = async (roomTypeId) => {
  if (!roomTypeId) return null;

  const type = await RoomType.findByPk(roomTypeId, {
    include: [{ model: RoomType, as: 'baseType' }]
  });

  if (!type) return null;
  if (!type.baseType) return type.toJSON();

  const base     = type.baseType.toJSON();
  const override = type.toJSON();

  // Solo pisa campos del base cuando el override tiene un valor real (no null)
  const merged = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (value !== null) merged[key] = value;
  }

  merged.id           = override.id;   // ID del tipo del hotel, no del base
  merged.parentTypeId = base.id;
  delete merged.baseType;

  return merged;
};

// ── Habitaciones ──────────────────────────────────────────────────────────

exports.createRoom = async (roomData) => {
  const { beds, ...data } = roomData;

  const hotel = await Hotel.findByPk(data.hotelId);
  if (!hotel) throw new Error('El hotel especificado no existe');

  // Transacción: si las camas fallan, la habitación no queda sin camas
  const result = await sequelize.transaction(async (t) => {
    const room = await Room.create(data, { transaction: t });

    if (beds && beds.length > 0) {
      const bedsWithId = beds.map(b => ({ ...b, roomId: room.id }));
      await RoomBed.bulkCreate(bedsWithId, { transaction: t });
    }

    return room;
  });

  return result;
};

exports.getHotelRooms = async (hotelId) => {
  return await Room.findAll({
    where: { hotelId, isActive: true },
    include: [
      { model: RoomType, as: 'roomType' },
      { model: RoomBed,  as: 'beds'     }
    ],
    order: [['number', 'ASC']]
  });
};

exports.getRoomDetails = async (roomId) => {
  const room = await Room.findByPk(roomId, {
    include: [{ model: RoomBed, as: 'beds' }]
  });
  if (!room) return null;

  const effectiveType = await getMergedRoomType(room.roomTypeId);
  return { ...room.toJSON(), roomType: effectiveType };
};

exports.updateRoom = async (roomId, updateData) => {
  const { beds, ...data } = updateData;
  const room = await Room.findByPk(roomId);
  if (!room) throw new Error('Habitación no encontrada');

  await sequelize.transaction(async (t) => {
    await room.update(data, { transaction: t });

    if (beds !== undefined) {
      // Reemplaza todas las camas — sync simple
      await RoomBed.destroy({ where: { roomId }, transaction: t });
      if (beds.length > 0) {
        const bedsWithId = beds.map(b => ({ ...b, roomId }));
        await RoomBed.bulkCreate(bedsWithId, { transaction: t });
      }
    }
  });

  // Reload para devolver el estado actualizado
  await room.reload({ include: [{ model: RoomBed, as: 'beds' }] });
  return room;
};

exports.deleteRoom = async (roomId) => {
  const room = await Room.findByPk(roomId);
  if (!room) throw new Error('Habitación no encontrada');
  return await room.update({ isActive: false });
};

// ── Mantenimiento ─────────────────────────────────────────────────────────

exports.createMaintenance = async (maintenanceData) => {
  const room = await Room.findByPk(maintenanceData.roomId);
  if (!room) throw new Error('Habitación no existe');

  const maintenance = await RoomMaintenance.create(maintenanceData);

  // Actualizar status de la habitación según el tipo de mantenimiento
  if (maintenanceData.type === 'CLEANING') {
    await room.update({ status: 'DIRTY' });
  } else if (maintenanceData.affectsOccupancy) {
    await room.update({ status: 'MAINTENANCE' });
  }

  return maintenance;
};

// ── Dashboard ─────────────────────────────────────────────────────────────

exports.getHotelStatusSummary = async (hotelId) => {
  // sequelize importado correctamente arriba
  const rooms = await Room.findAll({
    where: { hotelId, isActive: true },
    attributes: [
      'status',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['status']
  });

  return rooms.reduce((acc, r) => {
    acc[r.status] = parseInt(r.get('count'));
    return acc;
  }, {});
};

exports.getRoomsRequiringAttention = async (hotelId) => {
  return await Room.findAll({
    where: {
      hotelId,
      isActive: true,
      status: { [Op.in]: ['DIRTY', 'MAINTENANCE', 'OUT_OF_SERVICE'] }
    },
    include: [{
      model: RoomMaintenance,
      as: 'maintenances',
      where: { status: { [Op.in]: ['SCHEDULED', 'IN_PROGRESS'] } },
      required: false
    }],
    order: [['number', 'ASC']]
  });
};
