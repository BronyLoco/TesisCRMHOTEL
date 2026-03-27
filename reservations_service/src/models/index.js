const { sequelize } = require('../config/db');
const Reservation = require('./Reservation');
const ReservationRoom = require('./ReservationRoom');
const RoomReassignment = require('./RoomReassignment');
const { setupAssociations } = require('./associations');

// Ejecutamos las asociaciones que definimos previamente
setupAssociations();

module.exports = {
  sequelize,
  Reservation,
  ReservationRoom,
  RoomReassignment
};