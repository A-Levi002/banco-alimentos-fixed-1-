import React, { useState, useEffect, useRef } from 'react';
import '../styles/pages.css';
import { useAppContext } from '../context/AppContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const activeIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});
const pendingIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

function DistribucionView() {
  const { comunidades, productos, loading, addComunidad, reload } = useAppContext();
  const [showComunidadModal, setShowComunidadModal] = useState(false);
  const [showDistribucionModal, setShowDistribucionModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [comunidadSeleccionada, setComunidadSeleccionada] = useState(null);

  const [formData, setFormData] = useState({
    name: '', depto: '', region: '', ben: 0, freq: 'Mensual', contacto: '', desc: '', lat: '', lng: ''
  });

  const [distForm, setDistForm] = useState({
    comunidad_id: '', producto_id: '', cantidad: 1, unidad: 'kg', observaciones: ''
  });

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  const departamentos = ['La Paz', 'Cochabamba', 'Santa Cruz', 'Potosí', 'Oruro', 'Chuquisaca', 'Tarija', 'Beni', 'Pando'];
  const regiones = ['Altiplano', 'Valles', 'Llanos', 'Oriente'];

  const activeCommunities = comunidades.filter(c => c.status === 'activo' || c.estado === 'activa');
  const pendingCommunities = comunidades.filter(c => c.status === 'pendiente' || c.estado === 'pendiente');

  const totalBeneficiarios = activeCommunities.reduce((sum, c) => {
    const num = parseInt(String(c.ben || c.beneficiarios || '0').replace(/,/g, ''));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  const totalKgDistribuidos = activeCommunities.reduce((sum, c) => {
    const kg = parseFloat(String(c.entregas || '0').replace(/[^0-9.]/g, '')) || parseFloat(c.total_recibido_kg || 0);
    return sum + kg;
  }, 0);

  const handleSelectComunidad = (comunidadId) => {
    const comunidad = comunidades.find(c => c.id === parseInt(comunidadId));
    if (comunidad) {
      setComunidadSeleccionada(comunidad);
      setDistForm(prev => ({
        ...prev,
        comunidad_id: comunidadId,
        observaciones: `Distribución a ${comunidad.name || comunidad.nombre} - ${comunidad.depto || comunidad.departamento}, ${comunidad.region}`
      }));
    } else {
      setComunidadSeleccionada(null);
    }
  };

  const handleDistribucionSubmit = async (e) => {
    e.preventDefault();
    if (!distForm.comunidad_id || !distForm.producto_id || distForm.cantidad <= 0) {
      alert('Completa todos los campos requeridos');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('http://localhost:3001/api/distribuciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          comunidad_id: parseInt(distForm.comunidad_id),
          producto_id: parseInt(distForm.producto_id),
          cantidad: parseFloat(distForm.cantidad),
          unidad: distForm.unidad,
          observaciones: distForm.observaciones
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error al crear distribución');
      }

      alert('Distribución registrada correctamente');
      setShowDistribucionModal(false);
      setDistForm({ comunidad_id: '', producto_id: '', cantidad: 1, unidad: 'kg', observaciones: '' });
      setComunidadSeleccionada(null);
      await reload();
    } catch (err) {
      console.error('Error:', err);
      alert('Error al registrar distribución: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivarComunidad = (c) => {
    setFormData({
      name: c.name || c.nombre || '',
      depto: c.depto || c.departamento || '',
      region: c.region || '',
      ben: parseInt(String(c.ben || c.beneficiarios || '0').replace(/,/g, '')) || 0,
      freq: 'Mensual',
      contacto: c.contacto || '',
      desc: c.desc || c.descripcion || '',
      lat: c.lat || c.latitud || '',
      lng: c.lng || c.longitud || ''
    });
    setShowComunidadModal(true);
  };

  // ========== MAPA CYBERPUNK 2077 ==========
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([-16.5, -64.5], 6);
    mapInstanceRef.current = map;

    // Tile oscuro cyberpunk
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    // Zoom control personalizado abajo derecha
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Overlay borde neón
    const glitchOverlay = document.createElement('div');
    glitchOverlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1000;border:2px solid rgba(255,0,60,0.5);box-shadow:inset 0 0 80px rgba(255,0,60,0.15), 0 0 30px rgba(255,0,60,0.3), 0 0 60px rgba(0,200,255,0.1);border-radius:10px;';
    mapRef.current.appendChild(glitchOverlay);

    // Scanlines
    const scanline = document.createElement('div');
    scanline.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1001;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,0,60,0.04) 2px,rgba(255,0,60,0.04) 4px);border-radius:10px;';
    mapRef.current.appendChild(scanline);

    // Línea de escaneo horizontal animada
    const scanLineH = document.createElement('div');
    scanLineH.style.cssText = 'position:absolute;left:0;width:100%;height:2px;background:rgba(255,0,60,0.6);box-shadow:0 0 20px rgba(255,0,60,0.8),0 0 40px rgba(0,200,255,0.4);z-index:1002;pointer-events:none;animation:scanDown 4s linear infinite;border-radius:10px;';
    mapRef.current.appendChild(scanLineH);

    // Agregar animación al DOM
    const style = document.createElement('style');
    style.textContent = '@keyframes scanDown{0%{top:0}100%{top:100%}}';
    document.head.appendChild(style);

    return () => { 
      map.remove(); 
      mapInstanceRef.current = null; 
      document.head.removeChild(style);
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    comunidades.forEach(c => {
      const lat = parseFloat(c.lat || c.latitud);
      const lng = parseFloat(c.lng || c.longitud);
      if (!lat || !lng) return;
      const isActive = c.status === 'activo' || c.estado === 'activa';
      const icon = isActive ? activeIcon : pendingIcon;
      const marker = L.marker([lat, lng], { icon }).addTo(map);
      marker.bindPopup(`
        <div style="font-family:'Share Tech Mono',monospace;min-width:220px;background:#0a0a0a;color:#ff0040;padding:12px;border:1px solid #ff0040;box-shadow:0 0 20px rgba(255,0,60,0.5),0 0 40px rgba(0,200,255,0.2);">
          <strong style="font-size:0.9rem;text-shadow:0 0 10px #ff0040;color:#ff3366;">${c.name || c.nombre}</strong><br/>
          <span style="color:#00c8ff;">${c.depto || c.departamento} · ${c.region}</span><br/>
          <span style="color:#ccc;">👥 ${(c.ben || c.beneficiarios || 0).toLocaleString?.() || c.ben || c.beneficiarios} beneficiarios</span><br/>
          <span style="color:${isActive ? '#ff0040' : '#ff8800'}">${isActive ? '◆ ' + (c.freq || c.frecuencia_distribucion || 'Mensual') : '◇ Pendiente'}</span><br/>
          ${isActive ? `<span style="color:#00c8ff;">📦 ${c.entregas || (c.total_recibido_kg ? c.total_recibido_kg + ' kg' : '—')}</span>` : ''}
        </div>
      `);
      markersRef.current.push(marker);
    });
  }, [comunidades]);

  const handleSubmitComunidad = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.depto || !formData.region) { alert('Completa los campos requeridos'); return; }
    setSubmitting(true);
    try {
      const success = await addComunidad({
        name: formData.name, depto: formData.depto, region: formData.region,
        ben: formData.ben.toString(), freq: formData.freq,
        contacto: formData.contacto, desc: formData.desc,
        lat: formData.lat ? parseFloat(formData.lat) : null,
        lng: formData.lng ? parseFloat(formData.lng) : null,
      });
      if (success) {
        setShowComunidadModal(false);
        setFormData({ name: '', depto: '', region: '', ben: 0, freq: 'Mensual', contacto: '', desc: '', lat: '', lng: '' });
        await reload();
      } else { alert('Error al registrar comunidad'); }
    } finally { setSubmitting(false); }
  };

  if (loading && comunidades.length === 0) {
    return (<div className="view"><div className="hero"><h1>Distribución</h1><p>Cargando...</p></div><div style={{ textAlign: 'center', padding: '40px' }}><i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--accent)' }}></i></div></div>);
  }

  return (
    <div className="view">
      <div className="hero"><h1>Distribución a Comunidades</h1><p>Mapa de cobertura, beneficiarios activos y gestión de comunidades en Bolivia</p><div className="hero-line"><span></span><div className="hero-dot"></div><span></span></div></div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-label"><i className="fa-solid fa-users"></i> Beneficiarios totales</div><div className="stat-value">{totalBeneficiarios.toLocaleString()}</div></div>
        <div className="stat-card"><div className="stat-label"><i className="fa-solid fa-scale-balanced"></i> Kg distribuidos</div><div className="stat-value">{totalKgDistribuidos.toLocaleString()} kg</div></div>
        <div className="stat-card"><div className="stat-label"><i className="fa-solid fa-location-dot"></i> Comunidades activas</div><div className="stat-value">{activeCommunities.length}/{comunidades.length}</div></div>
        <div className="stat-card"><div className="stat-label"><i className="fa-regular fa-clock"></i> Pendientes de cobertura</div><div className="stat-value">{pendingCommunities.length}</div></div>
      </div>
      <div className="card">
        <div className="card-hdr">
          <div className="card-title"><i className="fa-solid fa-map-location-dot"></i> Mapa de Cobertura <span style={{ fontSize: '0.74rem', fontWeight: 400, color: 'var(--text2)', marginLeft: '8px' }}>{comunidades.length} comunidades</span></div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setShowDistribucionModal(true)} style={{ padding: '6px 13px', borderRadius: '16px', border: 'none', background: 'var(--entrada)', color: '#fff', fontSize: '0.76rem', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontWeight: 600 }}><i className="fa-solid fa-truck"></i> Nueva distribución</button>
            <button onClick={() => setShowComunidadModal(true)} style={{ padding: '6px 13px', borderRadius: '16px', border: 'none', background: 'var(--btn-bg)', color: '#fff', fontSize: '0.76rem', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontWeight: 600 }}><i className="fa-solid fa-plus"></i> Agregar comunidad</button>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '10px' }}>
          {[['#ff0040','Activas'],['#ff8800','Potenciales']].map(([color, label]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.74rem', color: 'var(--text2)' }}><div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}` }}></div> {label}</div>
          ))}
        </div>
        <div ref={mapRef} style={{ height: '400px', borderRadius: '10px', overflow: 'hidden', zIndex: 0, border: '2px solid rgba(255,0,60,0.4)', boxShadow: '0 0 30px rgba(255,0,60,0.2), 0 0 60px rgba(0,200,255,0.1)' }}></div>
      </div>
      <div className="card">
        <div className="card-hdr"><div className="card-title"><i className="fa-solid fa-table-list"></i> Comunidades</div></div>
        <div style={{ fontSize: '0.68rem', color: 'var(--salida)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '8px' }}>Beneficiarias</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="com-table">
            <thead><tr><th>Comunidad</th><th>Depto.</th><th>Región</th><th>Beneficiarios</th><th>Frecuencia</th><th>Última entrega</th><th>Total recibido</th><th>Estado</th></tr></thead>
            <tbody>{activeCommunities.map((c, i) => (<tr key={i}><td><i className="fa-solid fa-circle" style={{ color: '#ff0040', fontSize: '0.5rem' }}></i> {c.name || c.nombre}</td><td>{c.depto || c.departamento}</td><td>{c.region}</td><td>{(c.ben || c.beneficiarios || '—').toLocaleString?.() || c.ben || c.beneficiarios || '—'}</td><td>{c.freq || c.frecuencia_distribucion || '—'}</td><td>{c.lastDelivery || c.ultima_entrega || '—'}</td><td style={{ color: 'var(--entrada)', fontWeight: 600 }}>{c.entregas || (c.total_recibido_kg ? `${c.total_recibido_kg} kg` : '—')}</td><td><span className="badge badge-activa">Activo</span></td></tr>))}</tbody>
          </table>
        </div>
        {pendingCommunities.length > 0 && (<>
          <div style={{ fontSize: '0.68rem', color: 'var(--text2)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', margin: '16px 0 8px' }}>Potenciales (sin cobertura)</div>
          <div style={{ overflowX: 'auto' }}><table className="com-table"><thead><tr><th>Comunidad</th><th>Depto.</th><th>Región</th><th>Estim. beneficiarios</th><th>Descripción</th><th>Acción</th></tr></thead><tbody>{pendingCommunities.map((c, i) => (<tr key={i}><td><i className="fa-regular fa-circle" style={{ color: '#ff8800', fontSize: '0.5rem' }}></i> {c.name || c.nombre}</td><td>{c.depto || c.departamento}</td><td>{c.region}</td><td>{c.ben || c.beneficiarios || '—'}</td><td style={{ fontSize: '0.73rem', color: 'var(--text2)' }}>{c.desc || c.descripcion || '—'}</td><td><button style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text2)', fontSize: '0.7rem', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }} onClick={() => handleActivarComunidad(c)}><i className="fa-solid fa-plus"></i> Activar</button></td></tr>))}</tbody></table></div>
        </>)}
      </div>

      {showDistribucionModal && (
        <div className="modal-overlay" onClick={() => setShowDistribucionModal(false)}><div className="modal" style={{ maxWidth: '550px' }} onClick={(e) => e.stopPropagation()}><div className="modal-hdr"><div><div className="modal-title">Nueva Distribución</div></div><button className="modal-close" onClick={() => setShowDistribucionModal(false)}>×</button></div>
          <form onSubmit={handleDistribucionSubmit}>
            <div className="modal-label">Comunidad *</div><select className="modal-select" value={distForm.comunidad_id} onChange={(e) => handleSelectComunidad(e.target.value)} required><option value="">Seleccionar...</option>{comunidades.filter(c => c.status === 'activo' || c.estado === 'activa').map(c => (<option key={c.id} value={c.id}>{c.name || c.nombre} — {c.depto || c.departamento}</option>))}</select>
            {comunidadSeleccionada && (<div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', marginTop: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}><div><div className="detail-lbl">Depto</div><div style={{ fontWeight: 600 }}>{comunidadSeleccionada.depto || comunidadSeleccionada.departamento}</div></div><div><div className="detail-lbl">Región</div><div style={{ fontWeight: 600 }}>{comunidadSeleccionada.region}</div></div><div><div className="detail-lbl">Benef.</div><div style={{ fontWeight: 600 }}>{(comunidadSeleccionada.ben || comunidadSeleccionada.beneficiarios || 0).toLocaleString?.()}</div></div><div><div className="detail-lbl">Frec.</div><div style={{ fontWeight: 600 }}>{comunidadSeleccionada.freq || comunidadSeleccionada.frecuencia_distribucion}</div></div></div>)}
            <div className="modal-label" style={{ marginTop: '14px' }}>Producto *</div><select className="modal-select" value={distForm.producto_id} onChange={(e) => { const prod = productos.find(p => p.id === parseInt(e.target.value)); setDistForm(prev => ({ ...prev, producto_id: e.target.value, unidad: prod?.unidad || prev.unidad })); }} required><option value="">Seleccionar...</option>{productos.filter(p => p.cantidad > 0).map(p => (<option key={p.id} value={p.id}>{p.name || p.nombre} — Stock: {p.qty || `${p.cantidad} ${p.unidad}`}</option>))}</select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}><div><div className="modal-label">Cantidad *</div><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><button type="button" onClick={() => setDistForm(prev => ({ ...prev, cantidad: Math.max(1, prev.cantidad - 1) }))} style={{ width: '32px', height: '32px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer' }}>−</button><input className="modal-input" type="number" value={distForm.cantidad} onChange={(e) => setDistForm(prev => ({ ...prev, cantidad: Math.max(1, Number(e.target.value)) }))} min="1" required style={{ textAlign: 'center', fontWeight: 700 }} /><button type="button" onClick={() => setDistForm(prev => ({ ...prev, cantidad: prev.cantidad + 1 }))} style={{ width: '32px', height: '32px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer' }}>+</button></div></div><div><div className="modal-label">Unidad</div><select className="modal-select" value={distForm.unidad} onChange={(e) => setDistForm(prev => ({ ...prev, unidad: e.target.value }))}><option value="kg">kg</option><option value="L">L</option><option value="latas">latas</option><option value="cajas">cajas</option><option value="unidades">unidades</option></select></div></div>
            <div className="modal-label" style={{ marginTop: '10px' }}>Observaciones</div><textarea className="modal-textarea" rows={3} value={distForm.observaciones} onChange={(e) => setDistForm(prev => ({ ...prev, observaciones: e.target.value }))} />
            <div className="modal-foot"><button type="button" className="modal-btn-cancel" onClick={() => setShowDistribucionModal(false)}>Cancelar</button><button type="submit" className="modal-btn-confirm" disabled={submitting} style={{ background: 'var(--entrada)' }}>{submitting ? <i className="fa-solid fa-spinner fa-spin"></i> : <><i className="fa-solid fa-truck"></i> Registrar</>}</button></div>
          </form>
        </div></div>
      )}

      {showComunidadModal && (
        <div className="modal-overlay" onClick={() => setShowComunidadModal(false)}><div className="modal" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}><div className="modal-hdr"><div><div className="modal-title">Registrar Comunidad</div></div><button className="modal-close" onClick={() => setShowComunidadModal(false)}>×</button></div>
          <div className="modal-label">Cargar datos existentes</div><select className="modal-select" value="" onChange={(e) => { const com = comunidades.find(c => c.id === parseInt(e.target.value)); if (com) setFormData({ name: com.name || com.nombre || '', depto: com.depto || com.departamento || '', region: com.region || '', ben: parseInt(String(com.ben || com.beneficiarios || '0').replace(/,/g, '')) || 0, freq: com.freq || com.frecuencia_distribucion || 'Mensual', contacto: com.contacto || '', desc: com.desc || com.descripcion || '', lat: com.lat || com.latitud || '', lng: com.lng || com.longitud || '' }); }}><option value="">Seleccionar...</option>{comunidades.map(c => (<option key={c.id} value={c.id}>{c.name || c.nombre}</option>))}</select>
          <div style={{ marginTop: '14px', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
            <div className="modal-label">Nombre *</div><input className="modal-input" type="text" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} required />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}><div><div className="modal-label">Depto *</div><select className="modal-select" value={formData.depto} onChange={(e) => setFormData(p => ({ ...p, depto: e.target.value }))} required><option value="">...</option>{departamentos.map(d => <option key={d} value={d}>{d}</option>)}</select></div><div><div className="modal-label">Región *</div><select className="modal-select" value={formData.region} onChange={(e) => setFormData(p => ({ ...p, region: e.target.value }))} required><option value="">...</option>{regiones.map(r => <option key={r} value={r}>{r}</option>)}</select></div></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}><div><div className="modal-label">Beneficiarios</div><input className="modal-input" type="number" value={formData.ben} onChange={(e) => setFormData(p => ({ ...p, ben: Number(e.target.value) }))} /></div><div><div className="modal-label">Frecuencia</div><select className="modal-select" value={formData.freq} onChange={(e) => setFormData(p => ({ ...p, freq: e.target.value }))}><option>Mensual</option><option>Quincenal</option><option>Semanal</option></select></div></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}><div><div className="modal-label">Latitud</div><input className="modal-input" type="number" step="0.0001" value={formData.lat} onChange={(e) => setFormData(p => ({ ...p, lat: e.target.value }))} /></div><div><div className="modal-label">Longitud</div><input className="modal-input" type="number" step="0.0001" value={formData.lng} onChange={(e) => setFormData(p => ({ ...p, lng: e.target.value }))} /></div></div>
            <div className="modal-label">Contacto</div><input className="modal-input" type="email" value={formData.contacto} onChange={(e) => setFormData(p => ({ ...p, contacto: e.target.value }))} />
            <div className="modal-label">Descripción</div><textarea className="modal-textarea" rows={3} value={formData.desc} onChange={(e) => setFormData(p => ({ ...p, desc: e.target.value }))} />
            <div className="modal-foot"><button type="button" className="modal-btn-cancel" onClick={() => setShowComunidadModal(false)}>Cancelar</button><button className="modal-btn-confirm" onClick={handleSubmitComunidad} disabled={submitting}>{submitting ? <i className="fa-solid fa-spinner fa-spin"></i> : <><i className="fa-solid fa-check"></i> Registrar</>}</button></div>
          </div>
        </div></div>
      )}
    </div>
  );
}

export default DistribucionView;