const orderRepo = require('../repositories/order_repo');
const { validateOrderCreate } = require('../validators/order_schema');

const create = async (payload) => {
  const errors = validateOrderCreate(payload);
  if (errors.length) {
    const err = new Error('Validación fallida');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    err.details = errors;
    throw err;
  }

  const created = await orderRepo.createOrderWithTransaction(payload);
  return created;
};

const list = async (query) => {
  return orderRepo.listOrders(query || {});
};

module.exports = { create, list };
