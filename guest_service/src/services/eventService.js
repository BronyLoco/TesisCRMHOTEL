const { 
    GroupEvent, 
    GroupEventGuest, 
    GroupEventDiscount, 
    Guest, 
    sequelize 
} = require('../models');

class EventService {
    
    /**
     * 1. Lista eventos para el Dashboard con información del responsable.
     */
    async listEventsForDashboard(hotelId, tenantId) {
        return await GroupEvent.findAll({
            where: { hotelId, tenantId },
            include: [{ 
                model: Guest, 
                as: 'leadGuest', 
                attributes: ['firstName', 'lastName', 'documentId'] 
            }],
            order: [['startDate', 'ASC']]
        });
    }

    /**
     * 2. Reasigna al responsable del grupo y asegura su rol en la lista de invitados.
     */
    async reassignLeadGuest(eventId, newGuestId) {
        return await sequelize.transaction(async (t) => {
            const event = await GroupEvent.findByPk(eventId, { transaction: t });
            if (!event) throw new Error('Evento no encontrado');
            if (event.status === 'CLOSED' || event.status === 'CANCELLED') {
                throw new Error('No se puede reasignar el responsable de un evento finalizado');
            }

            // Regla de Negocio: El líder debe estar en la lista con rol ORGANIZER
            const [membership, created] = await GroupEventGuest.findOrCreate({
                where: { groupEventId: eventId, guestId: newGuestId },
                defaults: { role: 'ORGANIZER' },
                transaction: t
            });

            if (!created && membership.role !== 'ORGANIZER') {
                await membership.update({ role: 'ORGANIZER' }, { transaction: t });
            }

            return await event.update({ leadGuestId: newGuestId }, { transaction: t });
        });
    }

    /**
     * 3. Aplica la negociación manual (Redondeo de precio).
     * Esta función es inmutable: guarda el historial en GroupEventDiscount.
     */
    async applyManualDiscount(eventId, { agreedPrice, approvedByUserId, approvedByName, reason }) {
        return await sequelize.transaction(async (t) => {
            const event = await GroupEvent.findByPk(eventId, { transaction: t });
            if (!event) throw new Error('Evento no encontrado');

            const previousPrice = event.agreedPrice || 0;
            // Si es la primera negociación, el precio original es el base calculado
            const originalPrice = event.agreedPrice || event.roomRequirements.reduce((acc, curr) => acc + (curr.price || 0), 0);

            // 1. Crear registro de auditoría (Inmutable)
            await GroupEventDiscount.create({
                groupEventId: eventId,
                previousPrice,
                agreedPrice,
                originalPrice,
                reason,
                approvedByUserId,
                approvedByName
            }, { transaction: t });

            // 2. Actualizar el precio acordado en el evento
            return await event.update({ agreedPrice }, { transaction: t });
        });
    }

    /**
     * 4. Edición de logística (Capacidad máxima y fechas).
     */
    async updateEventLogistics(eventId, updateData) {
        const event = await GroupEvent.findByPk(eventId);
        if (!event) throw new Error('Evento no encontrado');
        
        // Evitar edición si el evento ya no está activo
        const restrictedStatus = ['CLOSED', 'CANCELLED', 'COMPLETED'];
        if (restrictedStatus.includes(event.status)) {
            throw new Error(`No se puede editar información en estado ${event.status}`);
        }

        return await event.update(updateData);
    }

    /**
     * 5. Gestión de Bajas (Cambio de estado del invitado).
     */
    async updateGuestStatusInEvent(eventId, guestId, status) {
        const membership = await GroupEventGuest.findOne({
            where: { groupEventId: eventId, guestId }
        });
        
        if (!membership) throw new Error('El huésped no pertenece a este evento');
        
        return await membership.update({ status }); // 'ACTIVE' o 'CANCELLED'
    }
}

module.exports = new EventService();