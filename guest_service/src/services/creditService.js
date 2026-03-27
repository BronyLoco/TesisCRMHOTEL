const { GuestCreditLimit, Guest, sequelize } = require('../models');
const auditClient = require('../utils/auditClient');
class CreditService {

    /**
     * Verifica si el huésped puede cargar un monto a su cuenta de crédito.
     */
    async canGuestAbsorbCharge(guestId, amount) {
        const credit = await GuestCreditLimit.findOne({ where: { guestId, isActive: true } });
        
        if (!credit) return false;
        if (credit.creditLimit === null) return true; // Confianza total

        const pendingTotal = parseFloat(credit.currentDebt) + parseFloat(amount);
        return pendingTotal <= parseFloat(credit.creditLimit);
    }

    /**
     * Registra un nuevo cargo en la deuda del huésped (Check-out al crédito).
     */
    async addDebt(guestId, amount, tenantId, userContext = {}) {
    return await sequelize.transaction(async (t) => {
        const credit = await GuestCreditLimit.findOne({ 
            where: { guestId, tenantId },
            transaction: t 
        });

        if (!credit || !credit.isActive) {
            throw new Error('El huésped no tiene una línea de crédito activa');
        }

        // --- 1. CONSTANTES PARA AUDITORÍA ---
        const previousDebt = parseFloat(credit.currentDebt);
        const chargeAmount = parseFloat(amount);
        const newDebt = previousDebt + chargeAmount;
        
        // --- 2. VALIDACIÓN DE LÍMITE ---
        if (credit.creditLimit !== null && newDebt > parseFloat(credit.creditLimit)) {
            throw new Error('El cargo excede el límite de crédito autorizado');
        }

        // --- 3. ACTUALIZACIÓN ---
        const updatedCredit = await credit.update(
            { currentDebt: newDebt }, 
            { transaction: t }
        );

        // --- 4. DISPARO DE AUDITORÍA (Asíncrono) ---
        // No usamos await aquí para que la respuesta al usuario sea instantánea
        auditClient.send({
            tenantId: tenantId,
            service: 'guests_service',
            action: 'DEBT_ADDED',
            entityType: 'GuestCreditLimit',
            entityId: String(credit.id),
            
            userId: userContext.userId || null,
            username: userContext.username || 'system_auto', 
        
            previousData: { currentDebt: previousDebt },
            newData: { currentDebt: newDebt },
            
            ipAddress: userContext.ip || null,
            userAgent: userContext.userAgent || null
        });

        return updatedCredit;
    });
}
    /**
     * Procesa un pago de la deuda acumulada.
     */
    async payDebt(guestId, amount) {
        const credit = await GuestCreditLimit.findOne({ where: { guestId } });
        if (!credit) throw new Error('No se encontró registro de crédito');

        const newDebt = parseFloat(credit.currentDebt) - parseFloat(amount);
        if (newDebt < 0) throw new Error('El pago no puede ser mayor a la deuda actual');

        return await credit.update({ currentDebt: newDebt });
    }
}

module.exports = new CreditService();