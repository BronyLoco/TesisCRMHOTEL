const { sequelize } = require('../config/db');
const Guest = require('./Guest');
const GuestCreditLimit = require('./GuestCreditLimit');
const GroupEventGuest = require('./GroupEventGuest');
const GroupEvent = require('./GroupEvent');
const GroupEventDiscount = require('./GroupEventDiscount');

const setupAssociations = require('./associations');
setupAssociations();
const models = {
    Guest,
    GuestCreditLimit,
    GroupEvent,
    GroupEventDiscount,
    GroupEventGuest
};

// Ejecutamos las asociaciones para que las llaves foráneas existan en DB


// Exportamos tanto la conexión como los modelos para usarlos en Services y Tests
module.exports = {
    sequelize,
    ...models
};