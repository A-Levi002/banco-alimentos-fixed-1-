const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Error ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.warn(`⚠️ API no disponible (${endpoint}): ${error.message}`);
    return [];
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const calcStockPercent = (cantidad, maxStock = 1000) => {
  return Math.min(Math.round((cantidad / maxStock) * 100), 100);
};

const mapEstado = (estado) => {
  const estados = {
    'disponible': 'Disponible',
    'por_vencer': 'Por vencer',
    'vencido': 'Vencido',
    'activo': 'activo',
    'activa': 'activo',
    'pendiente': 'pendiente',
    'inactiva': 'pendiente',
    'sin_resolver': 'critical',
    'resuelta': 'info'
  };
  return estados[estado] || estado;
};

export const productosService = {
  getAll: async () => {
    const data = await request('/productos');
    return data.map(p => ({
      ...p,
      cat: p.categoria,
      name: p.nombre,
      qty: `${p.cantidad} ${p.unidad}`,
      stock: calcStockPercent(p.cantidad),
      status: mapEstado(p.estado),
      badge: mapEstado(p.estado),
      badgeOk: p.estado === 'disponible',
      vence: formatDate(p.fecha_vencimiento),
      vida: p.vida_util_dias ? `${p.vida_util_dias} días` : '—',
      desc: p.descripcion || 'Sin descripción',
      nutri: p.informacion_nutricional || 'No disponible',
      prov: p.proveedor || 'No especificado',
      origen: p.origen || 'Bolivia',
      temp: p.temperatura_conservacion || 'Ambiente',
      hum: p.humedad_conservacion || '—',
      aud1: p.ultima_auditoria ? formatDate(p.ultima_auditoria) : '—',
      aud2: p.proxima_auditoria ? formatDate(p.proxima_auditoria) : '—',
      img: p.imagen_url || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80',
      color: p.color_hex || '#c0392b'
    }));
  },
  create: (data) => request('/productos', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/productos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/productos/${id}`, { method: 'DELETE' })
};

export const movimientosService = {
  getAll: async () => {
    const data = await request('/movimientos');
    if (!Array.isArray(data)) return [];
    return data.map(m => ({
      id: m.id,
      type: m.tipo,
      title: m.producto_nombre || `Producto #${m.producto_id}`,
      meta: `${m.cantidad} ${m.unidad} · ${m.motivo} · ${formatDate(m.fecha_movimiento)}`,
      badge: m.tipo === 'entrada' ? 'Entrada' : 'Salida',
      producto_id: m.producto_id,
      cantidad: m.cantidad,
      unidad: m.unidad,
      motivo: m.motivo,
      fecha: formatDate(m.fecha_movimiento)
    }));
  },
  create: (data) => request('/movimientos', {
    method: 'POST',
    body: JSON.stringify({
      producto_id: data.producto_id,
      tipo: data.type,
      cantidad: data.cantidad,
      unidad: data.unidad,
      motivo: data.motivo
    })
  })
};

export const alertasService = {
  getAll: async () => {
    const data = await request('/alertas');
    if (!Array.isArray(data)) return [];
    return data.map(a => ({
      id: a.id,
      severity: mapEstado(a.estado),
      badge: a.estado === 'sin_resolver' ? 'Sin resolver' : 'Resuelta',
      title: a.producto_nombre || `Producto #${a.producto_id}`,
      meta: a.descripcion || a.tipo,
      producto_id: a.producto_id,
      descripcion: a.descripcion,
      tipo: a.tipo,
      estado: a.estado,
      fecha: formatDate(a.fecha_creacion),
      resolucion: a.resolucion,
      fecha_resolucion: a.fecha_resolucion,
      cantidad: a.cantidad || '—',
      unidad: a.unidad || '',
      fecha_vencimiento: a.fecha_vencimiento ? formatDate(a.fecha_vencimiento) : '—',
      producto_estado: a.producto_estado,
      proveedor: a.proveedor || null
    }));
  },
  create: (data) => request('/alertas', { method: 'POST', body: JSON.stringify(data) }),
  resolve: (id, resolucion) => request(`/alertas/${id}/resolver`, {
    method: 'PUT',
    body: JSON.stringify({ resolucion })
  })
};

export const comunidadesService = {
  getAll: async () => {
    const data = await request('/comunidades');
    if (!Array.isArray(data)) return [];
    return data.map(c => ({
      id: c.id,
      name: c.nombre,
      depto: c.departamento,
      region: c.region,
      ben: c.beneficiarios?.toLocaleString() || '0',
      freq: c.frecuencia_distribucion || '—',
      entregas: c.total_recibido_kg ? `${c.total_recibido_kg.toLocaleString()} kg` : '—',
      status: mapEstado(c.estado),
      desc: c.descripcion || 'Sin descripción',
      contacto: c.contacto,
      lat: c.latitud,
      lng: c.longitud,
      lastDelivery: c.ultima_entrega ? formatDate(c.ultima_entrega) : '—',
      mapPosition: { x: `${30 + Math.random() * 40}%`, y: `${20 + Math.random() * 50}%` }
    }));
  },
  create: (data) => request('/comunidades', {
    method: 'POST',
    body: JSON.stringify({
      nombre: data.name,
      departamento: data.depto,
      region: data.region,
      beneficiarios: parseInt(String(data.ben || '0').replace(/,/g, '')) || 0,
      frecuencia_distribucion: data.freq || 'Mensual',
      contacto: data.contacto || '',
      descripcion: data.desc || '',
      latitud: data.lat || null,
      longitud: data.lng || null,
      estado: 'activa'
    })
  })
};

export const almacenesService = {
  getAll: async () => {
    const data = await request('/almacenes');
    if (!Array.isArray(data)) return [];
    return data.map(a => ({
      id: a.id,
      name: a.nombre,
      tipo: a.tipo,
      capacidad: a.capacidad_m3,
      ocupacion: a.ocupacion_porcentaje,
      temp: a.temperatura,
      humedad: a.humedad,
      encargado: a.encargado,
      estado: a.estado
    }));
  },
  updateOccupancy: (id, data) => request(`/almacenes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  })
};