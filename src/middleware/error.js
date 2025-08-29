const notFoundHandler = (req, res, next) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
};

const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';
  res.status(status).json({ error: message });
};

module.exports = { notFoundHandler, errorHandler };
