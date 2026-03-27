const billingService = require('../services/billingService');

exports.createFolio = async (req, res) => {
    try {
        // En un entorno real, tenantId y hotelId vienen del token (req.user)
        const data = { 
            ...req.body, 
            tenantId: req.user.tenantId,
            hotelId: req.user.hotelId 
        };
        const folio = await billingService.createFolio(data);
        return res.status(201).json(folio);
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }
};

exports.addCharge = async (req, res) => {
    try {
        // Asegúrate de que estás pasando el folioId al service
        const charge = await billingService.addCharge({
            ...req.body,
            folioId: req.params.folioId || req.body.folioId // <--- Verifica esto
        });
        res.status(200).json(charge);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.voidCharge = async (req, res) => {
    try {
        const { chargeId } = req.params;
        const voidData = {
            userId: req.user.id,
            reason: req.body.reason
        };
        const result = await billingService.voidCharge(chargeId, voidData);
        return res.status(200).json(result);
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }
};

exports.getFolio = async (req, res) => {
  try {
    const folio = await billingService.getFolioWithDetails(req.params.id);
    if (!folio) {
      return res.status(404).json({ error: 'Folio no encontrado' });
    }
    res.json(folio);
  } catch (error) {
    // ESTO es lo que verás en 'docker logs'
    console.error("Fallo en GET /folios/:id ->", error); 
    res.status(500).json({ error: error.message });
  }
};

exports.closeFolio = async (req, res) => {
  try {
    const folio = await billingService.closeFolio(req.params.id);
    res.status(200).json(folio);
  } catch (error) {
    // Si el balance no es cero, el servicio debería lanzar un error
    res.status(400).json({ error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        const updatedFolio = await billingService.updateFolioStatus(id, status);
        
        res.status(200).json(updatedFolio);
    } catch (error) {
        // Si el Service lanza el error de "No se puede reabrir",
        // respondemos con 400 (Bad Request) o 403 (Forbidden)
        res.status(400).json({ error: error.message });
    }
};

exports.createPayment = async (req, res) => {
    try {
        // Extraemos los datos del cuerpo de la petición
        const paymentData = req.body;

        // Llamamos al servicio para procesar la lógica de negocio y validaciones
        const payment = await billingService.createPayment(paymentData);

        // Si todo sale bien, respondemos con 201 (Created)
        res.status(201).json(payment);
    } catch (error) {
        // Si el balance excede o el folio no existe, el service lanzará un error
        // Aquí lo capturamos y respondemos con 400 (Bad Request)
        console.error("🚨 Error al crear pago:", error.message);
        res.status(400).json({ error: error.message });
    }
};

exports.voidPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        const result = await billingService.voidPayment(id, { reason });
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

