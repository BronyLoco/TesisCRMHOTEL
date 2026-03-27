const { RoomType } = require('../models');

// ── Helpers ───────────────────────────────────────────────────────────────

// Mezcla tipo base + override del hotel (misma lógica que en roomService)
const mergeWithBase = (base, override) => {
  const merged = { ...base.toJSON() };
  for (const [key, value] of Object.entries(override.toJSON())) {
    if (value !== null) merged[key] = value;
  }
  merged.id           = override.id;
  merged.parentTypeId = base.id;
  delete merged.baseType;
  return merged;
};

// ── RoomType CRUD ─────────────────────────────────────────────────────────

// Lista tipos base del tenant + tipos del hotel (mezclados con herencia)
exports.getRoomTypes = async (tenantId, hotelId) => {
  const types = await RoomType.findAll({
    where: {
      tenantId,
      isActive: true,
      ...(hotelId ? { hotelId } : { hotelId: null }) // base o específicos del hotel
    },
    include: [{ model: RoomType, as: 'baseType' }],
    order: [['sortOrder', 'ASC'], ['name', 'ASC']]
  });

  return types.map(t => t.baseType ? mergeWithBase(t.baseType, t) : t.toJSON());
};

// Lista TODOS los tipos visibles para un hotel:
// tipos base del tenant + personalizaciones del hotel
exports.getAvailableRoomTypes = async (tenantId, hotelId) => {
  const types = await RoomType.findAll({
    where: {
      tenantId,
      isActive: true,
      hotelId: hotelId ? [null, hotelId] : null // base y del hotel
    },
    include: [{ model: RoomType, as: 'baseType' }],
    order: [['sortOrder', 'ASC'], ['name', 'ASC']]
  });

  return types.map(t => t.baseType ? mergeWithBase(t.baseType, t) : t.toJSON());
};

exports.getRoomTypeById = async (id) => {
  const type = await RoomType.findByPk(id, {
    include: [
      { model: RoomType, as: 'baseType'       },
      { model: RoomType, as: 'hotelOverrides' }
    ]
  });
  if (!type) throw new Error('Tipo de habitación no encontrado');

  const result = type.baseType ? mergeWithBase(type.baseType, type) : type.toJSON();
  result.hotelOverrides = type.hotelOverrides;
  return result;
};

// Crea un tipo base (tenantId, hotelId: null) o una personalización de hotel
exports.createRoomType = async (data) => {
  // Si tiene parentTypeId, validar que el padre exista y sea un tipo base
  if (data.parentTypeId) {
    const parent = await RoomType.findByPk(data.parentTypeId);
    if (!parent) throw new Error('El tipo base especificado no existe');
    if (parent.parentTypeId) throw new Error('No se puede heredar de una personalización — solo de tipos base');
  }

  // Un tipo base requiere al menos basePrice y capacity
  if (!data.parentTypeId) {
    if (!data.basePrice) throw new Error('Los tipos base requieren basePrice');
    if (!data.capacity)  throw new Error('Los tipos base requieren capacity');
  }

  return await RoomType.create(data);
};

exports.updateRoomType = async (id, data) => {
  const type = await RoomType.findByPk(id);
  if (!type) throw new Error('Tipo de habitación no encontrado');

  // No permitir cambiar parentTypeId en un update — cambia la jerarquía
  if (data.parentTypeId && data.parentTypeId !== type.parentTypeId) {
    throw new Error('No se puede cambiar el tipo base de una personalización existente');
  }

  return await type.update(data);
};

// Borrado lógico — no se borra para no romper habitaciones que lo usan
exports.deleteRoomType = async (id) => {
  const type = await RoomType.findByPk(id, {
    include: [{ model: RoomType, as: 'hotelOverrides' }]
  });
  if (!type) throw new Error('Tipo de habitación no encontrado');

  // Si es un tipo base con personalizaciones activas, no se puede desactivar
  const activeOverrides = type.hotelOverrides?.filter(o => o.isActive) || [];
  if (activeOverrides.length > 0) {
    throw new Error(
      `No se puede desactivar: tiene ${activeOverrides.length} personalización(es) activa(s) en hoteles`
    );
  }

  return await type.update({ isActive: false });
};
