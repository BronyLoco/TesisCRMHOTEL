const Reservation      = require('./Reservation');
const ReservationRoom  = require('./ReservationRoom');
const RoomReassignment = require('./RoomReassignment');

const setupAssociations = () => {
  // Reserva -> Habitaciones
  Reservation.hasMany(ReservationRoom, { 
    foreignKey: 'reservationId', 
    as: 'ReservationRooms' 
  });
  
  ReservationRoom.belongsTo(Reservation, { 
    foreignKey: 'reservationId', 
    as: 'Reservation' 
  });

  // Habitación -> Reasignaciones
  ReservationRoom.hasMany(RoomReassignment, { 
    foreignKey: 'reservationRoomId', 
    as: 'Reassignments' // Agregamos alias aquí también
  });
  
  RoomReassignment.belongsTo(ReservationRoom, { 
    foreignKey: 'reservationRoomId', 
    as: 'ReservationRoom' 
  });

  console.log('✅ Asociaciones configuradas con alias');
};

module.exports = { setupAssociations };
