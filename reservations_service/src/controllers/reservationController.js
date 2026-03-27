const reservationService = require('../services/reservationService');

exports.create = async (req, res) => {
    try {
        // Inyectamos datos de seguridad desde el token
        const reservationData = {
            ...req.body,
            tenantId: req.user.tenantId, // Seguridad lógica
            userId: req.user.id          // Quién registra
        };

        const reservation = await reservationService.createReservation(reservationData);
        res.status(201).json(reservation);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getAll = async (req, res) => {
    try {
        const { hotelId } = req.query; // Filtro opcional por hotel
        const reservations = await reservationService.getAll(req.user.tenantId, hotelId);
        res.json(reservations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const reservation = await reservationService.getById(req.params.id, req.user.tenantId);
        res.json(reservation);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const updated = await reservationService.updateStatus(req.params.id, req.user.tenantId, status);
        res.json(updated);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.reassignRoom = async (req, res) => {
    try {
        const { reservationRoomId } = req.params;
        const reassignmentData = {
            ...req.body,
            userId: req.user.id,        // ID del usuario que reasigna (del Token)
            userName: req.user.name || 'Staff' // Nombre del usuario para el historial
        };

        const result = await reservationService.reassignRoom(
            reservationRoomId, 
            req.user.tenantId, 
            reassignmentData
        );
        
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.bulkCheckIn = async (req, res) => {
    try {
        // Usamos req.params.id porque en la ruta pusiste '/:id/bulk-checkin'
        const result = await reservationService.bulkCheckIn(req.params.id, req.user.tenantId);
        return res.status(200).json(result); 
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }
};

exports.cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || id === 'undefined') {
            return res.status(400).json({ error: 'El ID de reserva es requerido' });
        }
        
        const result = await reservationService.cancelReservation(id, req.user.tenantId);
        return res.status(200).json(result);
    } catch (error) {
        // --- MEJORA AQUÍ ---
        if (error.message === 'Reserva no encontrada') {
            return res.status(404).json({ error: error.message });
        }
        
        // Cualquier otro error (base de datos, etc.) sigue siendo 400
        return res.status(400).json({ error: error.message });
    }
};

exports.extendStay = async (req, res) => {
    try {
        const { id } = req.params;
        const { newCheckOut } = req.body;

        if (!id || id === 'undefined') {
            return res.status(400).json({ error: 'El ID de reserva es requerido' });
        }
        
        if (!newCheckOut) {
            return res.status(400).json({ error: 'La nueva fecha de salida es requerida' });
        }

        const result = await reservationService.extendStay(id, newCheckOut, req.user.tenantId);
        return res.status(200).json(result);
        
    } catch (error) {
        if (error.message === 'Reserva no encontrada') {
            return res.status(404).json({ error: error.message });
        }
        // Aquí caerán errores como "La habitación ya está ocupada" o "Fecha inválida"
        return res.status(400).json({ error: error.message });
    }
};