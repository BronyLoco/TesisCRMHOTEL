const { Folio, Charge, Product, Payment, sequelize } = require('../models');

class BillingService {
    /**
     * Crea un nuevo folio. 
     * Generalmente se dispara al hacer Check-in en Reservas.
     */
    async createFolio(data) {
        return await Folio.create({
            tenantId: data.tenantId,
            hotelId: data.hotelId,
            reservationId: data.reservationId,
            payerGuestId: data.payerGuestId,
            billingName: data.billingName,
            billingNit: data.billingNit,
            checkOutSnapshot: data.checkOutDate, // Importante para auditoría
            status: 'OPEN'
        });
    }

    /**
     * Agrega un cargo al folio y actualiza los totales.
     */
    async addCharge(data) {
    const transaction = await sequelize.transaction();
    try {
        const folio = await Folio.findByPk(data.folioId, { transaction });
        
        if (!folio) throw new Error('Folio no encontrado');

        // REGLA DE ORO: Solo permitir cargos si está OPEN
        if (folio.status !== 'OPEN') {
            throw new Error('El folio no está abierto para nuevos cargos');
        }

        const totalChargeAmount = parseFloat(data.unitPrice) * parseInt(data.quantity);

        const charge = await Charge.create({
            ...data,
            amount: totalChargeAmount,
            tenantId: folio.tenantId,
            hotelId: folio.hotelId
        }, { transaction });

        await this._updateFolioTotals(folio, transaction);

        await transaction.commit();
        return charge;
    } catch (error) {
        if (transaction) await transaction.rollback();
        throw error;
    }
}
    /**
     * Anula un cargo (isVoided = true) sin eliminarlo.
     */
    async voidCharge(chargeId, voidData) {
        const t = await sequelize.transaction();
        try {
            const charge = await Charge.findByPk(chargeId, { transaction: t });
            if (!charge) throw new Error('Cargo no encontrado');
            if (charge.isVoided) throw new Error('El cargo ya está anulado');

            await charge.update({
                isVoided: true,
                voidedAt: new Date(),
                voidedByUserId: voidData.userId,
                voidReason: voidData.reason
            }, { transaction: t });

            const folio = await Folio.findByPk(charge.folioId, { transaction: t });
            await this._updateFolioTotals(folio, t);

            await t.commit();
            return { message: 'Cargo anulado exitosamente' };
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    /**
     * Método privado para mantener la consistencia financiera.
     */
    async _updateFolioTotals(folio, transaction) {
    const charges = await Charge.findAll({
        where: { folioId: folio.id, isVoided: false },
        transaction
    });

    // Sumamos el campo 'amount' de cada cargo
    const total = charges.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);
    
    console.log(`📊 DEBUG [_updateFolioTotals]: Nuevo total para Folio ${folio.id} es ${total}`);
    
    folio.totalAmount = total;
    // finalAmount podría incluir descuentos a futuro
    folio.finalAmount = total - parseFloat(folio.discountAmount || 0);
    
    await folio.save({ transaction });
}

    async getFolioWithDetails(folioId) {
    try {
        const folio = await Folio.findByPk(folioId, {
            include: [
                {
                    model: Charge,
                    as: 'Charges',
                    where: { isVoided: false },
                    required: false
                },
                {
                    model: Charge,
                    as: 'VoidedCharges',
                    where: { isVoided: true },
                    required: false
                },
                {
                    model: Payment,
                    as: 'Payments', 
                    required: false
                }
            ]
        });
        return folio;
    } catch (error) {
        throw error;
    }
}

    async closeFolio(folioId) {
    const folio = await this.getFolioWithDetails(folioId);
    if (!folio) throw new Error('Folio no encontrado');

    // Sumamos lo que realmente hay en las tablas
    const totalCharges = (folio.Charges || []).reduce((sum, c) => sum + (parseFloat(c.unitPrice) * parseInt(c.quantity)), 0);
    const totalPayments = (folio.Payments || []).reduce((sum, p) => sum + parseFloat(p.amount), 0);

    console.log(`BALANCE REAL -> Charges: ${totalCharges}, Payments: ${totalPayments}`);

    if (Math.abs(totalCharges - totalPayments) > 0.01) {
        throw new Error('No se puede cerrar el folio: Existe un balance pendiente.');
    }

    folio.status = 'CLOSED';
    await folio.save();
    return folio;
}
    async createPayment(data) {
    const transaction = await sequelize.transaction();
    try {
        // 1. Buscar el folio con sus cargos y pagos actuales
        const folio = await Folio.findByPk(data.folioId, {
            include: ['Charges', 'Payments'], // Asegúrate que los alias coincidan
            transaction
        });

        if (!folio) throw new Error('Folio no encontrado');

        // 2. Calcular cuánto debe el cliente realmente
        const totalCharges = (folio.Charges || [])
            .filter(c => !c.isVoided)
            .reduce((sum, c) => sum + parseFloat(c.amount), 0);

        const totalPayments = (folio.Payments || [])
            .filter(p => !p.isVoided)
            .reduce((sum, p) => sum + parseFloat(p.amount), 0);

        const balancePendiente = totalCharges - totalPayments;

        // 3. VALIDACIÓN: ¿Está pagando de más?
        if (parseFloat(data.amount) > (balancePendiente + 0.01)) {
            throw new Error('El monto del pago excede el balance pendiente');
        }

        // 4. Crear el pago
        const payment = await Payment.create({
            ...data,
            tenantId: folio.tenantId,
            hotelId: folio.hotelId
        }, { transaction });

        await transaction.commit();
        return payment;
    } catch (error) {
        if (transaction) await transaction.rollback();
        throw error;
    }
}

async updateFolioStatus(folioId, newStatus, userId) {
    const folio = await Folio.findByPk(folioId);
    if (!folio) throw new Error('Folio no encontrado');

    // REGLA DE NEGOCIO: Prohibir reabrir folios cerrados manualmente
    if (folio.status === 'CLOSED' && newStatus === 'OPEN') {
        // En una tesis, esto demuestra control de integridad
        throw new Error('No se puede reabrir un folio que ya ha sido cerrado.');
    }

    // Aquí podrías agregar más lógica, como registrar QUIÉN cambió el estado
    folio.status = newStatus;
    await folio.save();
    
    return folio;
}

async voidPayment(paymentId, { reason }) {
    const payment = await Payment.findByPk(paymentId);
    if (!payment) throw new Error('Pago no encontrado');
    
    // Si el pago ya estaba anulado, no hacemos nada
    if (payment.isVoided) return payment;

    payment.isVoided = true;
    payment.voidReason = reason;
    await payment.save();

    // Importante: No cerramos el folio aquí, porque al anular un pago, 
    // el folio probablemente vuelve a tener deuda.
    return payment;
}

}

module.exports = new BillingService();