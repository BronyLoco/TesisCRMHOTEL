const Plan = require('../models/Plan');

class PlanService {

  async getPublicPlans() {
    return await Plan.findAll({
      where: { isActive: true },
      order: [['sortOrder', 'ASC']],
      attributes: [
        'id', 'name', 'description', 'price',
        'currency', 'billingCycle',
        'maxHotels', 'maxRooms', 'maxUsers',
        'features', 'isActive'
      ]
    });
  }

  async getPlanById(planId) {
    const plan = await Plan.findByPk(planId);
    if (!plan) throw new Error('Plan no encontrado');
    return plan;
  }

  async createPlan(planData) {
    // Sequelize valida ENUMs y tipos — los errores de validación
    // suben como SequelizeValidationError al controller
    return await Plan.create(planData);
  }

  async updatePlan(planId, updateData) {
    const plan = await Plan.findByPk(planId);
    if (!plan) throw new Error('Plan no encontrado');
    return await plan.update(updateData);
  }

  // Borrado lógico — nunca se borra un plan para no romper suscripciones existentes
  async deactivatePlan(planId) {
    const plan = await Plan.findByPk(planId);
    if (!plan) throw new Error('Plan no encontrado');
    return await plan.update({ isActive: false });
  }
}

module.exports = new PlanService();
