
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';

  if (err.code === '23505') { 
    statusCode = 409;
    message = 'El registro ya existe';
  }
  if (err.code === '23503') { 
    statusCode = 400;
    message = 'Referencia inválida: el registro relacionado no existe';
  }
  if (err.code === '23502') { 
    statusCode = 400;
    message = 'Faltan campos requeridos';
  }

  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', {
      message: err.message,
      stack: err.stack,
      code: err.code
    });
  }

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

const notFound = (req, res, next) => {
  const error = new AppError(`Ruta no encontrada: ${req.originalUrl}`, 404);
  next(error);
};

module.exports = { AppError, errorHandler, notFound };