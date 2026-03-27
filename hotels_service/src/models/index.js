const { sequelize } = require('../config/db');

// ── Importar modelos en orden de dependencia ──────────────────────────────
// Las tablas padre siempre antes que las tablas hijo que las referencian.

const Hotel          = require('./Hotel');          // sin dependencias internas
const HotelStaff     = require('./HotelStaff');     // depende de: Hotel
const RoomType       = require('./RoomType');        // depende de: Hotel (hotelId nullable), self (parentTypeId)
const Room           = require('./Room');            // depende de: Hotel, RoomType
const RoomBed        = require('./RoomBed');         // depende de: Room
const RoomMaintenance = require('./RoomMaintenance'); // depende de: Room

// ── Asociaciones ──────────────────────────────────────────────────────────
// Todo consolidado aquí — associations.js eliminado para evitar
// tener lógica de relaciones repartida en dos archivos.

// Hotel → HotelStaff
Hotel.hasMany(HotelStaff, { foreignKey: 'hotelId', as: 'staff', onDelete: 'CASCADE' });
HotelStaff.belongsTo(Hotel, { foreignKey: 'hotelId' });

// Hotel → Room
Hotel.hasMany(Room, { foreignKey: 'hotelId', as: 'rooms', onDelete: 'CASCADE' });
Room.belongsTo(Hotel, { foreignKey: 'hotelId' });

// Hotel → RoomType (personalizaciones del hotel — hotelId NOT NULL)
// Los tipos base del tenant tienen hotelId: null y no tienen Hotel padre.
// constraints: false evita que Sequelize falle al incluir tipos base en queries.
Hotel.hasMany(RoomType, { foreignKey: 'hotelId', as: 'roomTypes', constraints: false });
RoomType.belongsTo(Hotel, { foreignKey: 'hotelId', constraints: false });

// RoomType auto-referencia (jerarquía base → personalización por hotel)
RoomType.hasMany(RoomType, { foreignKey: 'parentTypeId', as: 'hotelOverrides', constraints: false });
RoomType.belongsTo(RoomType, { foreignKey: 'parentTypeId', as: 'baseType', constraints: false });

// RoomType → Room
RoomType.hasMany(Room, { foreignKey: 'roomTypeId' });
Room.belongsTo(RoomType, { foreignKey: 'roomTypeId', as: 'roomType', constraints: false });
// constraints: false porque roomTypeId es nullable y puede apuntar a tipos base sin hotelId

// Room → RoomBed
Room.hasMany(RoomBed, { foreignKey: 'roomId', as: 'beds', onDelete: 'CASCADE' });
RoomBed.belongsTo(Room, { foreignKey: 'roomId' });

// Room → RoomMaintenance
Room.hasMany(RoomMaintenance, { foreignKey: 'roomId', as: 'maintenances' });
RoomMaintenance.belongsTo(Room, { foreignKey: 'roomId' });

// ── Exportar ──────────────────────────────────────────────────────────────
module.exports = {
  sequelize,
  Hotel,
  HotelStaff,
  RoomType,
  Room,
  RoomBed,
  RoomMaintenance,
};
