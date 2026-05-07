import React, { useState } from 'react';
import '../styles/pages.css';
import { useAppContext } from '../context/AppContext';

function AlertasView() {
  const { alertas, comunidades, resolveAlerta, reload } = useAppContext();
  const [filterSeverity, setFilterSeverity] = useState('Todas');
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [selectedAccion, setSelectedAccion] = useState('');
  const [comunidadDestino, setComunidadDestino] = useState('');
  const [resolutionText, setResolutionText] = useState('');

  const filteredAlertas = filterSeverity === 'Todas' 
    ? alertas 
    : alertas.filter(a => a.estado === filterSeverity || a.severity === filterSeverity);

  const unresolvedAlerts = alertas.filter(a => a.estado === 'sin_resolver');
  const resolvedAlerts = alertas.filter(a => a.estado === 'resuelta');

  const comunidadesActivas = comunidades.filter(c => c.status === 'activo' || c.estado === 'activa');

  const handleResolveClick = (alertItem) => {
    setSelectedAlert(alertItem);
    setSelectedAccion('');
    setComunidadDestino('');
    setResolutionText('');
    setShowResolveModal(true);
  };

  const handleDetailClick = (alertItem) => {
    setSelectedAlert(alertItem);
    setShowDetailModal(true);
  };

  const getNivelUrgencia = (alerta) => {
    if (!alerta) return { nivel: 'normal', color: 'var(--text2)', icon: 'fa-clock', label: 'Normal', bg: 'transparent' };
    const vence = alerta.producto_estado === 'vencido';
    const porVencer = alerta.producto_estado === 'por_vencer';
    if (vence) return { nivel: 'critico', color: '#ff0040', icon: 'fa-skull', label: 'Crítico', bg: 'rgba(255,0,60,0.08)' };
    if (porVencer) return { nivel: 'urgente', color: '#ff6600', icon: 'fa-fire', label: 'Urgente', bg: 'rgba(255,102,0,0.08)' };
    return { nivel: 'normal', color: 'var(--yellow)', icon: 'fa-clock', label: 'Normal', bg: 'transparent' };
  };

  const handleConfirmResolve = async () => {
    if (!selectedAlert) return;
    if (!selectedAccion) { alert('Selecciona una acción'); return; }
    if (selectedAccion === 'distribuir' && !comunidadDestino) { alert('Selecciona una comunidad de destino'); return; }

    let resolucionFinal = resolutionText.trim();
    if (selectedAccion === 'distribuir' && comunidadDestino) {
      const com = comunidades.find(c => c.id === parseInt(comunidadDestino));
      const nombreCom = com ? (com.name || com.nombre) : 'comunidad';
      resolucionFinal = `Distribuido a ${nombreCom}. ${resolucionFinal}`;
    }
    if (!resolucionFinal || resolucionFinal.length < 10) { alert('La descripción debe tener al menos 10 caracteres'); return; }

    const success = await resolveAlerta(selectedAlert.id, resolucionFinal);
    if (success) {
      setShowResolveModal(false);
      setSelectedAlert(null);
      setResolutionText('');
      setSelectedAccion('');
      setComunidadDestino('');
      await reload();
    }
  };

  return (
    <div className="view">
      <div className="hero">
        <h1>Centro de Alertas</h1>
        <p>Monitorea productos vencidos y próximos a vencer para tomar acciones preventivas</p>
        <div className="hero-line"><span></span><div className="hero-dot"></div><span></span></div>
      </div>
      
      {/* KPIs con bordes de colores */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', marginBottom: '18px' }}>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--accent)' }}>
          <div className="stat-label"><i className="fa-solid fa-bell"></i> Total</div>
          <div className="stat-value">{alertas.length}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '3px solid #ff0040' }}>
          <div className="stat-label"><i className="fa-solid fa-circle-exclamation"></i> Sin resolver</div>
          <div className="stat-value" style={{ color: '#ff0040' }}>{unresolvedAlerts.length}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--entrada)' }}>
          <div className="stat-label"><i className="fa-solid fa-check-circle"></i> Resueltas</div>
          <div className="stat-value" style={{ color: 'var(--entrada)' }}>{resolvedAlerts.length}</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '3px solid #ff6600' }}>
          <div className="stat-label"><i className="fa-solid fa-skull"></i> Vencidos</div>
          <div className="stat-value" style={{ color: '#ff6600' }}>{alertas.filter(a => a.producto_estado === 'vencido').length}</div>
        </div>
      </div>
      
      <div className="card">
        <div className="filter-row" style={{ marginBottom: '16px' }}>
          {[
            { key: 'Todas', label: `Todas (${alertas.length})` },
            { key: 'sin_resolver', label: `Sin resolver (${unresolvedAlerts.length})` },
            { key: 'resuelta', label: `Resueltas (${resolvedAlerts.length})` }
          ].map(sev => (
            <div key={sev.key} className={`ftag ${filterSeverity === sev.key ? 'active' : ''}`} onClick={() => setFilterSeverity(sev.key)}>
              {sev.label}
            </div>
          ))}
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredAlertas.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text2)' }}>
              <i className="fa-solid fa-check-circle" style={{ fontSize: '2.5rem', color: 'var(--entrada)', marginBottom: '10px', display: 'block' }}></i>
              <p>No hay alertas en esta categoría</p>
            </div>
          ) : (
            filteredAlertas.map(a => {
              const urgencia = getNivelUrgencia(a);
              return (
                <div key={a.id} 
                  onClick={() => handleDetailClick(a)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '14px',
                    padding: '14px 16px', cursor: 'pointer',
                    background: urgencia.bg || 'var(--surface2)',
                    border: '1px solid var(--border)',
                    borderLeft: `4px solid ${urgencia.color}`,
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.3s',
                    position: 'relative', overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = urgencia.color; e.currentTarget.style.boxShadow = `0 0 15px ${urgencia.color}22`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '50%',
                    background: urgencia.color + '18',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, border: `2px solid ${urgencia.color}44`
                  }}>
                    <i className={`fa-solid ${urgencia.icon}`} style={{ color: urgencia.color, fontSize: '1.2rem' }}></i>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{
                        padding: '2px 8px', fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px',
                        background: urgencia.color + '22', color: urgencia.color, border: `1px solid ${urgencia.color}44`
                      }}>
                        <i className={`fa-solid ${urgencia.icon}`}></i> {urgencia.label}
                      </span>
                      <span className={`alert-badge ${a.estado === 'sin_resolver' ? 'ab-red' : 'ab-green'}`}>
                        {a.estado === 'sin_resolver' ? 'Sin resolver' : 'Resuelta'}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{a.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text2)', marginTop: '2px' }}>{a.meta}</div>
                    {a.resolucion && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--entrada)', marginTop: '4px' }}>
                        <i className="fa-solid fa-check"></i> {a.resolucion}
                      </div>
                    )}
                  </div>

                  {a.estado === 'sin_resolver' ? (
                    <button className="resolve-btn" onClick={(e) => { e.stopPropagation(); handleResolveClick(a); }}
                      style={{ padding: '6px 14px', fontSize: '0.7rem', flexShrink: 0 }}>
                      <i className="fa-solid fa-check"></i> Resolver
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.7rem', color: 'var(--entrada)', fontWeight: 600, flexShrink: 0 }}>
                      <i className="fa-solid fa-check-double"></i> Completado
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL DETALLE ALERTA */}
      {showDetailModal && selectedAlert && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal" style={{ maxWidth: '550px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hdr">
              <div><div className="modal-title">Detalle de Alerta</div><div className="modal-sub">Información completa del producto</div></div>
              <button className="modal-close" onClick={() => setShowDetailModal(false)}>×</button>
            </div>

            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <i className={`fa-solid ${getNivelUrgencia(selectedAlert).icon}`} style={{ color: getNivelUrgencia(selectedAlert).color, fontSize: '1.5rem' }}></i>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>{selectedAlert.title}</div>
                  <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '0.65rem', background: getNivelUrgencia(selectedAlert).color + '22', color: getNivelUrgencia(selectedAlert).color, fontWeight: 700, textTransform: 'uppercase' }}>
                    {getNivelUrgencia(selectedAlert).label}
                  </span>
                </div>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text2)', lineHeight: 1.5 }}>{selectedAlert.meta}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
              <div className="detail-box"><div className="detail-lbl"><i className="fa-solid fa-tag"></i> Estado</div><div className="detail-val" style={{ color: selectedAlert.estado === 'sin_resolver' ? 'var(--salida)' : 'var(--entrada)' }}>{selectedAlert.estado === 'sin_resolver' ? 'Sin resolver' : 'Resuelta'}</div></div>
              <div className="detail-box"><div className="detail-lbl"><i className="fa-solid fa-box"></i> Producto</div><div className="detail-val detail-val-sm">{selectedAlert.title}</div></div>
              <div className="detail-box"><div className="detail-lbl"><i className="fa-solid fa-calendar"></i> Fecha alerta</div><div className="detail-val detail-val-sm">{selectedAlert.fecha}</div></div>
              <div className="detail-box"><div className="detail-lbl"><i className="fa-solid fa-clock"></i> Tipo</div><div className="detail-val detail-val-sm">{selectedAlert.tipo || 'vencimiento'}</div></div>
              <div className="detail-box"><div className="detail-lbl"><i className="fa-solid fa-scale-balanced"></i> Cantidad</div><div className="detail-val">{selectedAlert.cantidad || '—'} {selectedAlert.unidad || ''}</div></div>
              <div className="detail-box"><div className="detail-lbl"><i className="fa-solid fa-calendar-xmark"></i> Vencimiento</div><div className="detail-val detail-val-sm">{selectedAlert.fecha_vencimiento || '—'}</div></div>
              <div className="detail-box" style={{ gridColumn: '1 / -1' }}><div className="detail-lbl"><i className="fa-solid fa-truck"></i> Proveedor</div><div className="detail-val detail-val-sm">{selectedAlert.proveedor || 'No especificado'}</div></div>
            </div>

            {selectedAlert.resolucion && (
              <div style={{ marginBottom: '14px', padding: '12px', background: 'var(--entrada)11', borderRadius: '8px', border: '1px solid var(--entrada)33' }}>
                <div className="detail-lbl" style={{ marginBottom: '4px' }}><i className="fa-solid fa-check-circle"></i> Resolución</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--entrada)', lineHeight: 1.5 }}>{selectedAlert.resolucion}</div>
                {selectedAlert.fecha_resolucion && (
                  <div style={{ fontSize: '0.68rem', color: 'var(--text2)', marginTop: '4px' }}>
                    <i className="fa-solid fa-clock"></i> Resuelto el {new Date(selectedAlert.fecha_resolucion).toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                )}
              </div>
            )}

            <div className="modal-foot">
              <button className="modal-btn-cancel" onClick={() => setShowDetailModal(false)}>Cerrar</button>
              {selectedAlert.estado === 'sin_resolver' && (
                <button className="modal-btn-confirm" onClick={() => { setShowDetailModal(false); handleResolveClick(selectedAlert); }}>
                  <i className="fa-solid fa-check"></i> Resolver
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL RESOLVER ALERTA */}
      {showResolveModal && selectedAlert && (
        <div className="modal-overlay" onClick={() => setShowResolveModal(false)}>
          <div className="modal" style={{ maxWidth: '550px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-hdr">
              <div><div className="modal-title">Resolver Alerta</div><div className="modal-sub">Selecciona la acción a tomar</div></div>
              <button className="modal-close" onClick={() => setShowResolveModal(false)}>×</button>
            </div>
            
            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className={`fa-solid ${getNivelUrgencia(selectedAlert).icon}`} style={{ color: getNivelUrgencia(selectedAlert).color, fontSize: '1.3rem' }}></i>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{selectedAlert.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{selectedAlert.meta}</div>
                  <div style={{ marginTop: '6px', padding: '4px 10px', borderRadius: '12px', display: 'inline-block', background: getNivelUrgencia(selectedAlert).color + '22', color: getNivelUrgencia(selectedAlert).color, border: '1px solid ' + getNivelUrgencia(selectedAlert).color + '44', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <i className={`fa-solid ${getNivelUrgencia(selectedAlert).icon}`}></i> {getNivelUrgencia(selectedAlert).label}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-label">¿Qué acción tomar? *</div>
            <div className="type-btns" style={{ marginBottom: '12px' }}>
              <button type="button" className={`type-btn type-salida ${selectedAccion === 'distribuir' ? 'active' : ''}`} onClick={() => { setSelectedAccion('distribuir'); setResolutionText(''); }}>
                <i className="fa-solid fa-truck-fast"></i> Distribuir
              </button>
              <button type="button" className={`type-btn type-salida ${selectedAccion === 'desechar' ? 'active' : ''}`} onClick={() => { setSelectedAccion('desechar'); setComunidadDestino(''); setResolutionText('Producto vencido desechado según protocolo de seguridad alimentaria.'); }} style={{ borderColor: '#ff6600' }}>
                <i className="fa-solid fa-trash-can"></i> Desechar
              </button>
              <button type="button" className={`type-btn type-entrada ${selectedAccion === 'reprocesar' ? 'active' : ''}`} onClick={() => { setSelectedAccion('reprocesar'); setComunidadDestino(''); setResolutionText('Producto enviado a reprocesamiento para verificación de calidad.'); }}>
                <i className="fa-solid fa-gear"></i> Reprocesar
              </button>
            </div>

            {selectedAccion === 'distribuir' && (
              <>
                <div style={{ background: 'var(--surface)', border: '1px solid var(--accent)44', borderRadius: '8px', padding: '10px 14px', marginBottom: '12px', fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 500 }}>
                  <i className="fa-solid fa-circle-info"></i> Al distribuir, se creará un movimiento de salida automático y el stock del producto llegará a 0.
                </div>
                <div className="modal-label">Comunidad de destino *</div>
                <select className="modal-select" value={comunidadDestino} onChange={(e) => { setComunidadDestino(e.target.value); const com = comunidades.find(c => c.id === parseInt(e.target.value)); if (com) setResolutionText(`Envío prioritario a ${com.name || com.nombre}. Producto próximo a vencer entregado para consumo inmediato.`); }} required>
                  <option value="">Seleccionar comunidad...</option>
                  {comunidadesActivas.map(c => (<option key={c.id} value={c.id}>{c.name || c.nombre} — {c.depto || c.departamento} ({c.ben || c.beneficiarios || 0} benef.)</option>))}
                </select>
              </>
            )}

            {selectedAccion === 'desechar' && (
              <div style={{ background: '#ff660022', border: '1px solid #ff660044', borderRadius: '8px', padding: '10px 14px', marginBottom: '12px', fontSize: '0.75rem', color: '#ff6600', fontWeight: 500 }}>
                <i className="fa-solid fa-triangle-exclamation"></i> El producto se marcará como vencido definitivamente.
              </div>
            )}

            <div className="modal-label">Descripción de la acción *</div>
            <textarea className="modal-textarea" placeholder="Describe detalladamente lo que se hizo con el producto..." value={resolutionText} onChange={(e) => setResolutionText(e.target.value)} maxLength={200} rows={3} />
            <div className="char-count">{resolutionText.length}/200</div>
            
            <div className="modal-foot">
              <button className="modal-btn-cancel" onClick={() => setShowResolveModal(false)}>Cancelar</button>
              <button className="modal-btn-confirm" onClick={handleConfirmResolve} disabled={!selectedAccion || (selectedAccion === 'distribuir' && !comunidadDestino) || resolutionText.length < 10} style={{ opacity: (!selectedAccion || (selectedAccion === 'distribuir' && !comunidadDestino) || resolutionText.length < 10) ? 0.5 : 1 }}>
                <i className="fa-solid fa-check"></i> Confirmar resolución
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AlertasView;