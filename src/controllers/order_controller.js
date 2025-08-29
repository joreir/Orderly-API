const orderService = require('../services/order_service');

const create = async (req, res, next) => {
  try {
    const created = await orderService.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err.details) {
      return res.status(err.statusCode || 400).json({ errors: err.details });
    }
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const result = await orderService.list(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list };
