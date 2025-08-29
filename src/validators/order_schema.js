const validateOrderCreate = (data) => {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return ['payload inválido'];
  }

  const { producto_id, cantidad } = data;

  if (!producto_id || typeof producto_id !== 'string') {
    errors.push('producto_id es requerido y debe ser un string válido');
  }

  if (cantidad === undefined || cantidad === null || !Number.isInteger(Number(cantidad)) || Number(cantidad) < 1) {
    errors.push('cantidad es requerida y debe ser un entero mayor o igual a 1');
  }

  return errors;
};

module.exports = { validateOrderCreate };
