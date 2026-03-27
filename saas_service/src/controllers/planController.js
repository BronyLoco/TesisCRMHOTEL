const planService = require('../services/planService');

/**
 * GET /api/plans/public
 * Planes activos para mostrar en el registro — ruta pública
 */
exports.getPublicPlans = async (req, res) => {
  try {
    const plans = await planService.getPublicPlans();
    res.json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los planes', error: error.message });
  }
};

/**
 * POST /api/plans
 * Crear plan — proteger con middleware SUPERADMIN en producción
 */
exports.createPlan = async (req, res) => {
  try {
    const newPlan = await planService.createPlan(req.body);
    res.status(201).json(newPlan);
  } catch (error) {
    // SequelizeValidationError tiene .errors[], otros errores no
    const details = error.errors
      ? error.errors.map(e => ({ campo: e.path, mensaje: e.message }))
      : null;
    res.status(400).json({ message: 'Fallo en validación de datos', error: error.message, details });
  }
};

/**
 * PUT /api/plans/:id
 */
exports.updatePlan = async (req, res) => {
  try {
    const updatedPlan = await planService.updatePlan(req.params.id, req.body);
    res.json(updatedPlan);
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ message: 'Error al actualizar el plan', error: error.message });
  }
};

/**
 * DELETE /api/plans/:id
 * Borrado lógico — cambia isActive a false
 */
exports.deletePlan = async (req, res) => {
  try {
    await planService.deactivatePlan(req.params.id);
    res.json({ message: 'Plan desactivado correctamente' });
  } catch (error) {
    const status = error.message.includes('no encontrado') ? 404 : 400;
    res.status(status).json({ message: error.message });
  }
};
