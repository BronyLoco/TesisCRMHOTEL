const { Guest, GuestCreditLimit, sequelize } = require('../models');
const { Op } = require('sequelize');

class GuestService {
    
    /**
     * 1. Listar huéspedes con filtros para el Dashboard
     */
    async listGuests(tenantId, { search, isVip }) {
        const where = { tenantId };
        
        if (search) {
        where[Op.or] = [
            { firstName: { [Op.iLike]: `%${search}%` } },
            { lastName: { [Op.iLike]: `%${search}%` } },
            { documentId: { [Op.iLike]: `%${search}%` } }
        ];
    }

        if (isVip !== undefined) {
            where.isVip = isVip === 'true';
        }

        return await Guest.findAll({
            where,
            include: [{ model: GuestCreditLimit, as: 'GuestCreditLimit' }],
            order: [['lastName', 'ASC']]
        });
    }

    /**
     * 2. Registrar un nuevo huésped con validación de duplicados
     */
    async registerGuest(guestData) {
        const existing = await Guest.findOne({
            where: { 
                tenantId: guestData.tenantId, 
                documentId: guestData.documentId 
            }
        });

        if (existing) {
            throw new Error(`Ya existe un huésped registrado con el documento ${guestData.documentId}`);
        }

        return await Guest.create(guestData);
    }

    /**
     * 3. Configurar o actualizar el límite de crédito (Para VIPs)
     */
    async setCreditLimit(guestId, creditData) {
        const guest = await Guest.findByPk(guestId);
        if (!guest) throw new Error('Huésped no encontrado');

        // Si el dueño le da crédito, lo marcamos como VIP automáticamente
        if (!guest.isVip) {
            await guest.update({ isVip: true });
        }

        const [limit, created] = await GuestCreditLimit.findOrCreate({
            where: { guestId, tenantId: guest.tenantId },
            defaults: creditData
        });

        if (!created) {
            return await limit.update(creditData);
        }

        return limit;
    }

    /**
     * 4. Actualizar perfil de huésped
     */
    async updateGuest(guestId, updateData) {
        const guest = await Guest.findByPk(guestId);
        if (!guest) throw new Error('Huésped no encontrado');

        // Evitamos que se cambie el tenantId por error
        delete updateData.tenantId;

        return await guest.update(updateData);
    }
}

module.exports = new GuestService();