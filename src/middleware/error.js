const notFoundHandler = (req, res, next) => {
  res.status(404).json({ 
    message: 'Ruta no encontrada',
    code: 'NOT_FOUND',
    details: `La ruta ${req.method} ${req.originalUrl} no existe`
  });
};

const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';
  const code = err.code || 'INTERNAL_ERROR';
  const details = err.details || null;

  const errorResponse = {
    message,
    code,
    ...(details && { details })
  };

  res.status(status).json(errorResponse);
};

module.exports = { notFoundHandler, errorHandler };
