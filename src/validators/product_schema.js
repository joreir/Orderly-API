const validateProductCreate = (data) => {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return ['payload inválido'];
  }

  const { nombre, precio, stock } = data;

  if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
    errors.push('nombre es requerido y debe ser un string válido');
  }

  if (precio === undefined || precio === null || Number.isNaN(Number(precio)) || Number(precio) <= 0) {
    errors.push('precio es requerido y debe ser mayor a 0');
  }

  if (stock === undefined || stock === null || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    errors.push('stock es requerido y debe ser un entero mayor o igual a 0');
  }

  return errors;
};

const validateProductUpdate = (data) => {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return ['payload inválido'];
  }

  const { nombre, precio, stock } = data;

  if (nombre !== undefined) {
    if (typeof nombre !== 'string' || nombre.trim() === '') {
      errors.push('nombre debe ser un string válido');
    }
  }

  if (precio !== undefined) {
    if (Number.isNaN(Number(precio)) || Number(precio) <= 0) {
      errors.push('precio debe ser mayor a 0');
    }
  }

  if (stock !== undefined) {
    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      errors.push('stock debe ser un entero mayor o igual a 0');
    }
  }

  return errors;
};

module.exports = { validateProductCreate, validateProductUpdate };
