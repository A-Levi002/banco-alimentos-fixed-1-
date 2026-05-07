import React, { useState } from 'react';
import '../styles/pages.css';
import { useAppContext } from '../context/AppContext';
import ModalDetalleProducto from '../components/ModalDetalleProducto';

function MovimientosView() {
  const { movimientos, productos, loading, error, addMovimiento } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Todos');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState({
    producto_id: '',
    type: 'entrada',
    cantidad: 0,
    unidad: 'kg',
    motivo: ''
  });

  const filteredMovements = movimientos.filter(m => {
    const matchesSearch = (m.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (m.meta || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'Todos' || m.type === filterType;
    return matchesSearch && matchesType;
  });

  const entradasCount = movimientos.filter(m => m.type === 'entrada').length;
  const salidasCount = movimientos.filter(m => m.type === 'salida').length;

  const handleProductClick = (movimiento) => {
    const productName = movimiento.title || '';
    const product = productos.find(p => 
      p.name === productName || p.nombre === productName
    );

    if (product) {
      setSelectedProduct({
        name: product.nombre || product.name,
        cat: product.categoria || product.cat || 'Sin categoría',
        img: product.imagen_url || product.img || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
        status: product.estado === 'disponible' ? 'Disponible' : product.estado === 'por_vencer' ? 'Por vencer' : 'Vencido',
        qty: `${product.cantidad || product.qty || 0} ${product.unidad || 'kg'}`,
        stock: Math.min(100, Math.round((product.cantidad || 0) / 5)),
        vence: product.fecha_vencimiento || product.vence || 'N/D',
        vid: product.vida_util_dias ? `${product.vida_util_dias} días` : 'N/D',
        desc: product.descripcion || product.desc || 'Sin descripción disponible.',
        nutri: product.informacion_nutricional || product.nutri || 'Información no disponible.',
        prov: product.proveedor || product.prov || 'Desconocido',
        origen: product.origen || 'Bolivia',
        temp: product.temperatura_conservacion || product.temp || 'Ambiente',
        hum: product.humedad_conservacion || product.hum || 'Ambiente',
        aud1: product.ultima_auditoria || product.aud1 || 'N/D',
        aud2: product.proxima_auditoria || product.aud2 || 'N/D',
        color_hex: product.color_hex
      });
      setShowDetailModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.producto_id || formData.cantidad <= 0 || !formData.motivo.trim()) {
      alert('Completa todos los campos requeridos');
      return;
    }

    const success = await addMovimiento({
      producto_id: parseInt(formData.producto_id),
      type: formData.type,
      cantidad: formData.cantidad,
      unidad: formData.unidad,
      motivo: formData.motivo
    });

    if (success) {
      setShowModal(false);
      setFormData({
        producto_id: '',
        type: 'entrada',
        cantidad: 0,
        unidad: 'kg',
        motivo: ''
      });
    } else {
      alert('Error al crear movimiento');
    }
  };

  if (loading) {
    return (
      <div className="view">
        <div className="hero">
          <h1>Gestión de Movimientos</h1>
          <p>Cargando datos...</p>
        </div>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--accent)' }}></i>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="view">
        <div className="hero">
          <h1>Gestión de Movimientos</h1>
          <p style={{ color: 'var(--salida)' }}>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="view">
      <div className="hero">
        <h1>Gestión de Movimientos</h1>
        <p>Registra entradas y salidas de productos del almacén</p>
        <div className="hero-line">
          <span></span>
          <div className="hero-dot"></div>
          <span></span>
        </div>
      </div>
      
      <div className="card">
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '18px' }}>
          <div className="stat-card">
            <div className="stat-label"><i className="fa-solid fa-rotate"></i> Total Movimientos</div>
            <div className="stat-value">{movimientos.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label"><i className="fa-solid fa-arrow-down"></i> Entradas</div>
            <div className="stat-value" style={{ color: 'var(--entrada)' }}>{entradasCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label"><i className="fa-solid fa-arrow-up"></i> Salidas</div>
            <div className="stat-value" style={{ color: 'var(--salida)' }}>{salidasCount}</div>
          </div>
        </div>
        
        <div className="search-bar">
          <input 
            className="search-inp" 
            type="text" 
            placeholder="Buscar por producto o motivo..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            className="search-inp" 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            style={{ width: '160px' }}
          >
            <option value="Todos">Todos los tipos</option>
            <option value="entrada">Entradas</option>
            <option value="salida">Salidas</option>
          </select>
          <button 
            onClick={() => setShowModal(true)}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: 'none',
              background: 'var(--btn-bg)',
              color: '#fff',
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
              fontSize: '0.82rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <i className="fa-solid fa-plus"></i> Nuevo Movimiento
          </button>
        </div>
        
        {filteredMovements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text2)' }}>
            <i className="fa-solid fa-inbox" style={{ fontSize: '2rem', display: 'block', marginBottom: '10px' }}></i>
            <p>No se encontraron movimientos</p>
          </div>
        ) : (
          <div className="mv-list">
            {filteredMovements.map(m => (
              <div 
                key={m.id} 
                className={`mv-item ${m.type === 'salida' ? 'salida' : ''}`}
                onClick={() => handleProductClick(m)}
                style={{ cursor: 'pointer' }}
              >
                <div className={`mv-icon ${m.type === 'salida' ? 'salida' : ''}`}>
                  <i className={`fa-solid fa-${m.type === 'entrada' ? 'arrow-down' : 'arrow-up'}`}></i>
                </div>
                <div className="mv-info">
                  <div className="mv-title">{m.title}</div>
                  <div className="mv-meta">{m.meta}</div>
                </div>
                <div className={`mv-badge ${m.type === 'salida' ? 'salida' : ''}`}>{m.badge}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL NUEVO MOVIMIENTO */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hdr">
              <div>
                <div className="modal-title">Nuevo Movimiento</div>
                <div className="modal-sub">Registra una entrada o salida del almacén</div>
              </div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-label">Tipo de movimiento</div>
              <div className="type-btns">
                <button
                  type="button"
                  className={`type-btn type-entrada ${formData.type === 'entrada' ? 'active' : ''}`}
                  onClick={() => setFormData(prev => ({ ...prev, type: 'entrada' }))}
                >
                  <i className="fa-solid fa-arrow-down"></i> Entrada
                </button>
                <button
                  type="button"
                  className={`type-btn type-salida ${formData.type === 'salida' ? 'active' : ''}`}
                  onClick={() => setFormData(prev => ({ ...prev, type: 'salida' }))}
                >
                  <i className="fa-solid fa-arrow-up"></i> Salida
                </button>
              </div>

              <div className="modal-label">Producto</div>
              <select
                className="modal-select"
                value={formData.producto_id}
                onChange={(e) => setFormData(prev => ({ ...prev, producto_id: e.target.value }))}
                required
              >
                <option value="">Seleccionar producto...</option>
                {productos.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.qty})</option>
                ))}
              </select>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <div className="modal-label">Cantidad</div>
                  <input
                    className="modal-input"
                    type="number"
                    value={formData.cantidad}
                    onChange={(e) => setFormData(prev => ({ ...prev, cantidad: Number(e.target.value) }))}
                    min="1"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <div className="modal-label">Unidad</div>
                  <select
                    className="modal-select"
                    value={formData.unidad}
                    onChange={(e) => setFormData(prev => ({ ...prev, unidad: e.target.value }))}
                  >
                    <option value="kg">kg</option>
                    <option value="L">L</option>
                    <option value="latas">latas</option>
                    <option value="cajas">cajas</option>
                    <option value="unidades">unidades</option>
                  </select>
                </div>
              </div>

              <div className="modal-label">Motivo / Destino</div>
              <input
                className="modal-input"
                type="text"
                placeholder="Ej: Donación, distribución, compra..."
                value={formData.motivo}
                onChange={(e) => setFormData(prev => ({ ...prev, motivo: e.target.value }))}
                required
              />

              <div className="modal-foot">
                <button type="button" className="modal-btn-cancel" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="modal-btn-confirm">
                  <i className="fa-solid fa-check"></i> Registrar Movimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLE PRODUCTO */}
      <ModalDetalleProducto 
        product={selectedProduct}
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
      />
    </div>
  );
}

export default MovimientosView;