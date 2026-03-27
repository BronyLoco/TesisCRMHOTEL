const creditService = require('../services/creditService');
const guestService = require('../services/guestService');

exports.authorizeCredit = async (req, res) => {
    try {
        const { guestId } = req.params;
        const { creditLimit, notes } = req.body;
        const { id: userId, firstName } = req.user;

        const credit = await guestService.setCreditLimit(guestId, {
            creditLimit,
            notes,
            approvedByUserId: userId,
            approvedByName: firstName,
            tenantId: req.user.tenantId
        });
        res.status(200).json(credit);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getCreditStatus = async (req, res) => {
    try {
        const { guestId } = req.params;
        const status = await creditService.getGuestCreditStatus(guestId);
        res.status(200).json(status);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};