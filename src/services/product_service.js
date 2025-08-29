const productRepo = require('../repositories/product_repo');
const { validateProductCreate, validateProductUpdate } = require('../validators/product_schema');

const create = async (payload) => {
  const errors = validateProductCreate(payload);
  if (errors.length) {
    const err = new Error('Validación fallida');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    err.details = errors;
    throw err;
  }

  const duplicates = await productRepo.findByName(payload.nombre);
  if (duplicates && duplicates.length) {
    const err = new Error('El nombre del producto ya existe');
    err.statusCode = 409;
    err.code = 'DUPLICATE_PRODUCT';
    throw err;
  }

  const created = await productRepo.createProduct(payload);
  return created;
};

const list = async (query) => {
  return productRepo.listProducts(query || {});
};

const getById = async (id) => {
  const product = await productRepo.findById(id);
  if (!product) {
    const err = new Error('Producto no encontrado');
    err.statusCode = 404;
    err.code = 'PRODUCT_NOT_FOUND';
    throw err;
  }
  return product;
};

const update = async (id, payload) => {
  const existing = await productRepo.findById(id);
  if (!existing) {
    const err = new Error('Producto no encontrado');
    err.statusCode = 404;
    err.code = 'PRODUCT_NOT_FOUND';
    throw err;
  }

  const errors = validateProductUpdate(payload);
  if (errors.length) {
    const err = new Error('Validación fallida');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    err.details = errors;
    throw err;
  }

  if (payload.nombre !== undefined) {
    const duplicates = await productRepo.findByName(payload.nombre);
    const isDuplicate = duplicates.some((d) => d.id !== id);
    if (isDuplicate) {
      const err = new Error('El nombre del producto ya existe');
      err.statusCode = 409;
      err.code = 'DUPLICATE_PRODUCT';
      throw err;
    }
  }

  const updateData = {};
  if (payload.nombre !== undefined) updateData.nombre = payload.nombre.trim();
  if (payload.precio !== undefined) updateData.precio = Number(payload.precio);
  if (payload.stock !== undefined) updateData.stock = Number(payload.stock);

  const updated = await productRepo.updateById(id, updateData);
  return updated;
};

const remove = async (id) => {
  const existing = await productRepo.findById(id);
  if (!existing) {
    const err = new Error('Producto no encontrado');
    err.statusCode = 404;
    err.code = 'PRODUCT_NOT_FOUND';
    throw err;
  }
  await productRepo.deleteById(id);
  return { success: true };
};

module.exports = { create, list, getById, update, remove };
