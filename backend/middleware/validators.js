
const validateProducto = (req, res, next) => {
  const { categoria, nombre, cantidad, unidad, fecha_vencimiento } = req.body;
  const errors = [];

  if (!categoria || typeof categoria !== 'string' || categoria.trim().length === 0) {
    errors.push('Categoría es requerida');
  }
  if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 2) {
    errors.push('Nombre debe tener al menos 2 caracteres');
  }
  if (cantidad === undefined || cantidad === null || isNaN(cantidad) || Number(cantidad) <= 0) {
    errors.push('Cantidad debe ser un número mayor a 0');
  }
  if (!unidad || typeof unidad !== 'string') {
    errors.push('Unidad es requerida');
  }
  if (!fecha_vencimiento || isNaN(Date.parse(fecha_vencimiento))) {
    errors.push('Fecha de vencimiento inválida');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

const validateMovimiento = (req, res, next) => {
  const { producto_id, tipo, cantidad, unidad, motivo } = req.body;
  const errors = [];

  if (!producto_id || isNaN(producto_id)) {
    errors.push('producto_id debe ser un número válido');
  }
  if (!tipo || !['entrada', 'salida'].includes(tipo)) {
    errors.push('Tipo debe ser "entrada" o "salida"');
  }
  if (!cantidad || isNaN(cantidad) || Number(cantidad) <= 0) {
    errors.push('Cantidad debe ser un número mayor a 0');
  }
  if (!unidad || typeof unidad !== 'string') {
    errors.push('Unidad es requerida');
  }
  if (!motivo || typeof motivo !== 'string' || motivo.trim().length < 3) {
    errors.push('Motivo debe tener al menos 3 caracteres');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

const validateAlerta = (req, res, next) => {
  const { producto_id, tipo, descripcion } = req.body;
  const errors = [];

  if (!producto_id || isNaN(producto_id)) {
    errors.push('producto_id debe ser un número válido');
  }
  if (!tipo || typeof tipo !== 'string' || tipo.trim().length === 0) {
    errors.push('Tipo de alerta es requerido');
  }
  if (!descripcion || typeof descripcion !== 'string' || descripcion.trim().length < 5) {
    errors.push('Descripción debe tener al menos 5 caracteres');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

const validateResolucion = (req, res, next) => {
  const { resolucion } = req.body;
  
  if (!resolucion || typeof resolucion !== 'string' || resolucion.trim().length < 5) {
    return res.status(400).json({ 
      error: 'La resolución debe tener al menos 5 caracteres' 
    });
  }
  next();
};

const validateComunidad = (req, res, next) => {
  const { nombre, departamento, region, beneficiarios } = req.body;
  const errors = [];

  if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 3) {
    errors.push('Nombre debe tener al menos 3 caracteres');
  }
  if (!departamento || typeof departamento !== 'string') {
    errors.push('Departamento es requerido');
  }
  if (!region || typeof region !== 'string') {
    errors.push('Región es requerida');
  }
  if (!beneficiarios || isNaN(beneficiarios) || Number(beneficiarios) < 0) {
    errors.push('Beneficiarios debe ser un número válido');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

const validateAlmacenUpdate = (req, res, next) => {
  const { ocupacion_porcentaje, temperatura, humedad } = req.body;
  const errors = [];

  if (ocupacion_porcentaje !== undefined && (isNaN(ocupacion_porcentaje) || ocupacion_porcentaje < 0 || ocupacion_porcentaje > 100)) {
    errors.push('Ocupación debe ser un número entre 0 y 100');
  }
  if (temperatura !== undefined && isNaN(temperatura)) {
    errors.push('Temperatura debe ser un número válido');
  }
  if (humedad !== undefined && (isNaN(humedad) || humedad < 0 || humedad > 100)) {
    errors.push('Humedad debe ser un número entre 0 y 100');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

module.exports = {
  validateProducto,
  validateMovimiento,
  validateAlerta,
  validateResolucion,
  validateComunidad,
  validateAlmacenUpdate
};