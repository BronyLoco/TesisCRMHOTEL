const Guest            = require('./Guest');
const GuestCreditLimit = require('./GuestCreditLimit');
const GroupEvent       = require('./GroupEvent');
const GroupEventGuest  = require('./GroupEventGuest');
const GroupEventDiscount = require('./GroupEventDiscount');

const setupAssociations = () => {

  // ── Guest ↔ GuestCreditLimit (uno a uno por tenant) ───────────────────────
  Guest.hasOne(GuestCreditLimit, { foreignKey: 'guestId' });
  GuestCreditLimit.belongsTo(Guest, { foreignKey: 'guestId' });

  // ── Guest ↔ GroupEvent (muchos a muchos) ──────────────────────────────────
  Guest.belongsToMany(GroupEvent, {
    through: GroupEventGuest,
    foreignKey: 'guestId',
    otherKey: 'groupEventId'
  });
  GroupEvent.belongsToMany(Guest, {
    through: GroupEventGuest,
    foreignKey: 'groupEventId',
    otherKey: 'guestId'
  });

  // ── GroupEvent → Guest (líder) ────────────────────────────────────────────
  // Alias 'leadGuest' para no colisionar con la relación belongsToMany.
  // REGLA DE NEGOCIO: al asignar leadGuestId, ese Guest debe estar en
  // GroupEventGuest con role='ORGANIZER' para mantener consistencia.
  GroupEvent.belongsTo(Guest, {
    foreignKey: 'leadGuestId',
    as: 'leadGuest',
    constraints: false
  });

  // ── GroupEventGuest (tabla intermedia) ────────────────────────────────────
  GroupEventGuest.belongsTo(GroupEvent, { foreignKey: 'groupEventId' });
  GroupEventGuest.belongsTo(Guest,      { foreignKey: 'guestId' });

  // ── GroupEvent → GroupEventDiscount (historial negociaciones) ─────────────
  GroupEvent.hasMany(GroupEventDiscount,    { foreignKey: 'groupEventId' });
  GroupEventDiscount.belongsTo(GroupEvent,  { foreignKey: 'groupEventId' });

  console.log('✅ Asociaciones guests_service configuradas');
};

module.exports = setupAssociations;
