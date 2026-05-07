import React, { useState } from 'react';
import '../styles/pages.css';
import { useAppContext } from '../context/AppContext';

function InventarioView() {
  const { productos, loading, error, addMovimiento, reload } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterCategory, setFilterCategory] = useState('Todos');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    categoria: '',
    nombre: '',
    cantidad: 0,
    unidad: 'kg',
    fecha_vencimiento: '',
    proveedor: '',
    descripcion: '',
    imagen_url: '',
    humedad_conservacion: '',
    ultima_auditoria: '',
    proxima_auditoria: ''
  });

  const mapCategory = (catStr) => {
    if (!catStr) return '';
    const str = catStr.toLowerCase();
    if (str.includes('milk') || str.includes('dairy') || str.includes('lacteo')) return 'Lácteos';
    if (str.includes('canned') || str.includes('preserve')) return 'Conservas';
    if (str.includes('oil') || str.includes('aceite')) return 'Aceites';
    if (str.includes('cereal') || str.includes('rice') || str.includes('grain') || str.includes('wheat') || str.includes('oat') || str.includes('maiz') || str.includes('corn')) return 'Cereales';
    if (str.includes('legume') || str.includes('bean') || str.includes('lentil')) return 'Legumbres';
    if (str.includes('sugar') || str.includes('sweetener') || str.includes('azucar')) return 'Endulzantes';
    if (str.includes('salt') || str.includes('spice') || str.includes('condiment')) return 'Condimentos';
    return '';
  };

  const categories = ['Todos', ...new Set(productos.map(p => p.cat).filter(Boolean))];

  const filteredProducts = productos.filter(p => {
    const matchesSearch = (p.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (p.cat || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'Todos' || p.status === filterStatus;
    const matchesCategory = filterCategory === 'Todos' || p.cat === filterCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const availableCount = filteredProducts.filter(p => p.status === 'Disponible').length;
  const warningCount = filteredProducts.filter(p => p.status === 'Por vencer').length;
  const expiredCount = filteredProducts.filter(p => p.status === 'Vencido').length;

  const getStockClass = (stock) => {
    if (stock < 40) return 'low';
    if (stock < 70) return 'mid';
    return '';
  };

  const handleOpenDetail = (product) => {
    setSelectedProduct(product);
    setShowDetail(true);
  };

  const handleCreate = () => {
    setIsEditing(false);
    setFormData({
      categoria: '', nombre: '', cantidad: 0, unidad: 'kg',
      fecha_vencimiento: '', proveedor: '', descripcion: '', imagen_url: '',
      humedad_conservacion: '', ultima_auditoria: '', proxima_auditoria: ''
    });
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setIsEditing(true);
    setFormData({
      id: product.id,
      categoria: product.cat || '',
      nombre: product.name || '',
      cantidad: product.cantidad || 0,
      unidad: product.unidad || 'kg',
      fecha_vencimiento: product.fecha_vencimiento || '',
      proveedor: product.prov || '',
      descripcion: product.desc || '',
      imagen_url: product.img || '',
      humedad_conservacion: product.hum || '',
      ultima_auditoria: product.aud1 || '',
      proxima_auditoria: product.aud2 || ''
    });
    setShowDetail(false);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.nombre || !formData.categoria || formData.cantidad <= 0) {
      alert('Completa los campos requeridos: nombre, categoría y cantidad');
      return;
    }
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const body = JSON.stringify({
        categoria: formData.categoria,
        nombre: formData.nombre,
        cantidad: formData.cantidad,
        unidad: formData.unidad,
        fecha_vencimiento: formData.fecha_vencimiento || null,
        proveedor: formData.proveedor,
        descripcion: formData.descripcion,
        imagen_url: formData.imagen_url,
        humedad_conservacion: formData.humedad_conservacion,
        ultima_auditoria: formData.ultima_auditoria || null,
        proxima_auditoria: formData.proxima_auditoria || null
      });
      const response = await fetch(`${apiUrl}/productos${isEditing ? '/' + formData.id : ''}`, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      });
      if (response.ok) {
        alert(isEditing ? 'Producto actualizado' : 'Producto creado');
        reload();
        setShowForm(false);
      } else {
        alert('Error al guardar producto');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión con el servidor');
    }
  };

  const handleDelete = async (product) => {
    if (!confirm(`¿Eliminar "${product.name}"?`)) return;
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
      const response = await fetch(`${apiUrl}/productos/${product.id}`, { method: 'DELETE' });
      if (response.ok) {
        alert('Producto eliminado');
        reload();
        setShowDetail(false);
      } else {
        alert('Error al eliminar');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    }
  };

  const handleAddMovement = async (product, type) => {
    const success = await addMovimiento({
      producto_id: product.id, type,
      cantidad: 1, unidad: product.unidad || 'kg',
      motivo: `${type === 'entrada' ? 'Ingreso' : 'Egreso'} desde inventario`
    });
    if (success) alert(`Movimiento de ${type} registrado`);
    else alert('Error al registrar movimiento');
  };

  if (loading) {
    return (
      <div className="view">
        <div className="hero"><h1>Gestión de Inventario</h1><p>Cargando productos...</p></div>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--accent)' }}></i>
        </div>
      </div>
    );
  }

  return (
    <div className="view">
      <div className="hero">
        <h1>Gestión de Inventario</h1>
        <p>Controla el stock, monitorea vencimientos y gestiona productos del almacén</p>
        <div className="hero-line"><span></span><div className="hero-dot"></div><span></span></div>
      </div>

      <div className="card">
        <div className="search-bar" style={{ display: 'flex', gap: '8px', marginBottom: '14px', alignItems: 'center' }}>
          <input className="search-inp" type="text" placeholder="Buscar producto..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ flex: 1 }} />
          <select className="search-inp" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: '160px' }}>
            <option value="Todos">Todos los estados</option>
            <option value="Disponible">Disponible</option>
            <option value="Por vencer">Por vencer</option>
            <option value="Vencido">Vencido</option>
          </select>
          <button onClick={handleCreate} style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', background: 'var(--btn-bg)', color: '#fff', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <i className="fa-solid fa-plus"></i> Nuevo Producto
          </button>
        </div>

        <div className="filter-row" style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', marginBottom: '14px', alignItems: 'center' }}>
          {categories.map(cat => (<div key={cat} className={`ftag ${filterCategory === cat ? 'active' : ''}`} onClick={() => setFilterCategory(cat)}>{cat}</div>))}
        </div>

        <div style={{ fontSize: '0.76rem', color: 'var(--text2)', marginBottom: '14px' }}>
          {filteredProducts.length} de {productos.length} productos &nbsp;·&nbsp;
          <span style={{ color: 'var(--entrada)', fontWeight: 600 }}>{availableCount} disponibles</span> &nbsp;·&nbsp;
          <span style={{ color: 'var(--yellow)', fontWeight: 600 }}>{warningCount} por vencer</span> &nbsp;·&nbsp;
          <span style={{ color: 'var(--salida)', fontWeight: 600 }}>{expiredCount} vencidos</span>
        </div>

        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text2)' }}>
            <i className="fa-solid fa-box-open" style={{ fontSize: '2rem', marginBottom: '10px', display: 'block' }}></i>
            <p>No se encontraron productos</p>
          </div>
        ) : (
          <div className="prod-grid">
            {filteredProducts.map((p) => {
              const stockClass = getStockClass(p.stock);
              return (
                <div key={p.id} className="prod-card" onClick={() => handleOpenDetail(p)}>
                  <div className="prod-img">
                    <img src={p.img || 'https://via.placeholder.com/400'} alt={p.name} loading="lazy" />
                    <div className="prod-img-overlay"></div>
                    <div className="prod-img-top">{p.cat}</div>
                    <div className={`prod-badge ${p.status === 'Disponible' ? 'ok' : ''}`}>{p.status}</div>
                    <div className="prod-img-name">{p.name}</div>
                  </div>
                  <div className="prod-body">
                    <div className="prod-bar-wrap">
                      <div className="prod-bar-lbl"><span>Stock</span><span>{p.stock}%</span></div>
                      <div className="prod-bar-bg"><div className={`prod-bar ${stockClass}`} style={{ width: `${p.stock}%` }}></div></div>
                    </div>
                    <div className="prod-foot"><span>{p.qty}</span><span>Vence: {p.vence}</span></div>
                    <div onClick={(e) => e.stopPropagation()} style={{ marginTop: '6px' }}>
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                        <button className="card-action" style={{ flex: 1, fontSize: '0.6rem', padding: '3px 4px' }} onClick={() => handleAddMovement(p, 'entrada')}><i className="fa-solid fa-plus"></i> Entrada</button>
                        <button className="card-action" style={{ flex: 1, fontSize: '0.6rem', padding: '3px 4px' }} onClick={() => handleAddMovement(p, 'salida')}><i className="fa-solid fa-minus"></i> Salida</button>
                      </div>
                      <button className="card-action" style={{ width: '100%', fontSize: '0.6rem', padding: '3px 4px', justifyContent: 'center' }} onClick={() => handleEdit(p)}><i className="fa-solid fa-pen"></i> Editar</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL DETALLE */}
      {showDetail && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ position: 'relative' }}>
              <img src={selectedProduct.img || 'https://via.placeholder.com/400'} alt={selectedProduct.name} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '10px', marginBottom: '16px' }} />
              <button className="modal-close" onClick={() => setShowDetail(false)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff' }}>×</button>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--salida)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700 }}>{selectedProduct.cat}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.6rem', fontWeight: 900, color: 'var(--modal-text)', margin: '4px 0 16px' }}>{selectedProduct.name}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px', marginBottom: '14px' }}>
              <div className="detail-box"><div className="detail-lbl">Cantidad</div><div className="detail-val">{selectedProduct.qty}</div></div>
              <div className="detail-box"><div className="detail-lbl">Stock</div><div className="detail-val">{selectedProduct.stock}%</div></div>
              <div className="detail-box"><div className="detail-lbl">Vence</div><div className="detail-val">{selectedProduct.vence}</div></div>
              <div className="detail-box"><div className="detail-lbl">Vida útil</div><div className="detail-val">{selectedProduct.vida}</div></div>
            </div>
            <div className="detail-section" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '9px', padding: '13px 14px', marginBottom: '9px' }}>
              <div className="detail-section-title" style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '6px' }}>Descripción</div>
              <p style={{ fontSize: '0.82rem', color: 'var(--modal-text)', lineHeight: 1.5 }}>{selectedProduct.desc}</p>
            </div>
            <div className="detail-section" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '9px', padding: '13px 14px', marginBottom: '9px' }}>
              <div className="detail-section-title" style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '6px' }}>Información Nutricional</div>
              <p style={{ fontSize: '0.82rem', color: 'var(--modal-text)', lineHeight: 1.5 }}>{selectedProduct.nutri}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '9px', marginBottom: '14px' }}>
              <div className="detail-box"><div className="detail-lbl">Proveedor</div><div className="detail-val detail-val-sm">{selectedProduct.prov}</div></div>
              <div className="detail-box"><div className="detail-lbl">Origen</div><div className="detail-val detail-val-sm">{selectedProduct.origen}</div></div>
              <div className="detail-box"><div className="detail-lbl">Temperatura</div><div className="detail-val">{selectedProduct.temp}</div></div>
              <div className="detail-box"><div className="detail-lbl">Humedad</div><div className="detail-val">{selectedProduct.hum}</div></div>
              <div className="detail-box"><div className="detail-lbl">Última auditoría</div><div className="detail-val">{selectedProduct.aud1}</div></div>
              <div className="detail-box"><div className="detail-lbl">Próx. auditoría</div><div className="detail-val">{selectedProduct.aud2}</div></div>
            </div>
            <div className="modal-foot" style={{ display: 'flex', gap: '9px', marginTop: '20px' }}>
              <button className="modal-btn-cancel" onClick={() => handleDelete(selectedProduct)} style={{ flex: 1 }}><i className="fa-solid fa-trash"></i> Eliminar</button>
              <button className="modal-btn-cancel" onClick={() => handleEdit(selectedProduct)} style={{ flex: 1 }}><i className="fa-solid fa-pen"></i> Editar</button>
              <button className="modal-btn-confirm" onClick={() => setShowDetail(false)} style={{ flex: 2 }}><i className="fa-solid fa-check"></i> Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FORMULARIO */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" style={{ maxWidth: '550px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hdr">
              <div>
                <div className="modal-title">{isEditing ? 'Editar Producto' : 'Nuevo Producto'}</div>
                <div className="modal-sub">{isEditing ? 'Modifica los datos del producto' : 'Agrega un nuevo producto al inventario'}</div>
              </div>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-label">Categoría</div>
              <select className="modal-select" value={formData.categoria} onChange={(e) => setFormData(prev => ({ ...prev, categoria: e.target.value }))} required>
                <option value="">Seleccionar categoría...</option>
                <option value="Lácteos">Lácteos</option>
                <option value="Conservas">Conservas</option>
                <option value="Aceites">Aceites</option>
                <option value="Cereales">Cereales</option>
                <option value="Legumbres">Legumbres</option>
                <option value="Endulzantes">Endulzantes</option>
                <option value="Condimentos">Condimentos</option>
                <option value="Granos">Granos</option>
              </select>

              <div className="modal-label" style={{ marginTop: '10px' }}>Nombre del producto</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input className="modal-input" type="text" placeholder="Ej: Arroz Blanco" value={formData.nombre} onChange={(e) => setFormData(prev => ({ ...prev, nombre: e.target.value }))} required style={{ flex: 1 }} />
                <button type="button" onClick={() => setShowScanner(true)} style={{ padding: '10px 14px', borderRadius: '9px', border: '1px solid var(--accent2)', background: 'transparent', color: 'var(--accent2)', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }} title="Buscar por código de barras">
                  <i className="fa-solid fa-barcode"></i>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                <div><div className="modal-label">Cantidad</div><input className="modal-input" type="number" value={formData.cantidad} onChange={(e) => setFormData(prev => ({ ...prev, cantidad: Number(e.target.value) }))} min="0" step="0.01" required /></div>
                <div><div className="modal-label">Unidad</div><select className="modal-select" value={formData.unidad} onChange={(e) => setFormData(prev => ({ ...prev, unidad: e.target.value }))}><option value="kg">kg</option><option value="L">L</option><option value="latas">latas</option><option value="cajas">cajas</option><option value="unidades">unidades</option></select></div>
              </div>

              <div className="modal-label" style={{ marginTop: '10px' }}>Fecha de vencimiento</div>
              <input className="modal-input" type="date" value={formData.fecha_vencimiento} onChange={(e) => setFormData(prev => ({ ...prev, fecha_vencimiento: e.target.value }))} />

              <div className="modal-label" style={{ marginTop: '10px' }}>Proveedor</div>
              <input className="modal-input" type="text" placeholder="Nombre del proveedor" value={formData.proveedor} onChange={(e) => setFormData(prev => ({ ...prev, proveedor: e.target.value }))} />

              <div className="modal-label" style={{ marginTop: '10px' }}>Descripción</div>
              <textarea className="modal-textarea" placeholder="Descripción del producto..." value={formData.descripcion} onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))} rows={3} />

              <div className="modal-label" style={{ marginTop: '10px' }}>URL de imagen</div>
              <input className="modal-input" type="text" placeholder="https://..." value={formData.imagen_url} onChange={(e) => setFormData(prev => ({ ...prev, imagen_url: e.target.value }))} />
              {formData.imagen_url && (<img src={formData.imagen_url} alt="Vista previa" style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '8px', marginTop: '8px' }} onError={(e) => e.target.style.display = 'none'} />)}

              <div className="modal-label" style={{ marginTop: '10px' }}>Humedad de conservación</div>
              <input className="modal-input" type="text" placeholder="Ej: < 70%" value={formData.humedad_conservacion} onChange={(e) => setFormData(prev => ({ ...prev, humedad_conservacion: e.target.value }))} />

              <div className="modal-label" style={{ marginTop: '10px' }}>Última auditoría</div>
              <input className="modal-input" type="date" value={formData.ultima_auditoria} onChange={(e) => setFormData(prev => ({ ...prev, ultima_auditoria: e.target.value }))} />

              <div className="modal-label" style={{ marginTop: '10px' }}>Próxima auditoría</div>
              <input className="modal-input" type="date" value={formData.proxima_auditoria} onChange={(e) => setFormData(prev => ({ ...prev, proxima_auditoria: e.target.value }))} />

              <div className="modal-foot" style={{ marginTop: '20px' }}>
                <button type="button" className="modal-btn-cancel" onClick={() => setShowForm(false)}>Cancelar</button>
                <button type="submit" className="modal-btn-confirm"><i className="fa-solid fa-check"></i> {isEditing ? 'Actualizar' : 'Crear'} Producto</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BUSCAR POR CÓDIGO DE BARRAS */}
      {showScanner && (
        <div className="modal-overlay" onClick={() => setShowScanner(false)}>
          <div className="modal" style={{ maxWidth: '450px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hdr">
              <div>
                <div className="modal-title">Buscar Producto</div>
                <div className="modal-sub">Busca por código de barras del producto</div>
              </div>
              <button className="modal-close" onClick={() => setShowScanner(false)}>×</button>
            </div>

            <div className="modal-label">Código de barras</div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <input className="modal-input" type="text" placeholder="Ej: 5449000000996" id="barcode-manual" style={{ flex: 1, textAlign: 'center', fontSize: '1rem', letterSpacing: '2px' }} autoFocus />
              <button type="button" className="modal-btn-confirm" style={{ flex: 0, padding: '8px 16px', fontSize: '0.8rem' }}
                onClick={async () => {
                  const code = document.getElementById('barcode-manual')?.value?.trim();
                  if (!code) { alert('Ingresa un código de barras'); return; }
                  setShowScanner(false);
                  setScanning(true);
                  try {
                    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
                    const response = await fetch(`${apiUrl}/openfood/barcode/${code}`);
                    const data = await response.json();
                    if (data.encontrado) {
                      setFormData(prev => ({ ...prev, nombre: data.nombre || prev.nombre, categoria: mapCategory(data.categoria || ''), descripcion: data.descripcion || prev.descripcion, imagen_url: data.imagen_url || prev.imagen_url, proveedor: data.marca || prev.proveedor }));
                      alert(`Producto: ${data.nombre} - ${data.marca}`);
                    } else { alert('Código no encontrado.'); }
                  } catch (err) { alert('Error al buscar'); }
                  setScanning(false);
                }}>
                <i className="fa-solid fa-search"></i> Buscar
              </button>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', textAlign: 'center' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text2)', marginBottom: '6px' }}>
                <i className="fa-solid fa-info-circle"></i> Encuentra el código de barras en el empaque del producto
              </p>
              <p style={{ fontSize: '0.65rem', color: 'var(--text2)', lineHeight: 1.4 }}>
                Códigos de ejemplo:<br/>
                Coca-Cola: <span style={{ color: 'var(--accent)', fontFamily: 'Share Tech Mono' }}>5449000000996</span><br/>
                Arroz: <span style={{ color: 'var(--accent)', fontFamily: 'Share Tech Mono' }}>7750241001234</span>
              </p>
            </div>

            <div className="modal-foot" style={{ marginTop: '14px' }}>
              <button className="modal-btn-cancel" onClick={() => setShowScanner(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InventarioView;