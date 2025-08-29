const productService = require('../services/product_service');

const create = async (req, res, next) => {
  try {
    const created = await productService.create(req.body);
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
    const result = await productService.list(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const product = await productService.getById(req.params.id);
    res.json(product);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const updated = await productService.update(req.params.id, req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    if (err.details) {
      return res.status(err.statusCode || 400).json({ errors: err.details });
    }
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await productService.remove(req.params.id);
    res.json({ success: true, message: 'Producto eliminado exitosamente' });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, getById, update, remove };
