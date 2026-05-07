import React, { useState, useEffect } from 'react';
import '../styles/pages.css';
import { useAppContext } from '../context/AppContext';

const KANBAN_KEY = 'ba_kanban_columns';

const DEFAULT_COLUMNS = {
  recepcion: [],
  proceso: [],
  listo: []
};

function AlmacenView() {
  const { almacenes, productos, movimientos, loading, error } = useAppContext();
  
  const [columns, setColumns] = useState(() => {
    try {
      const saved = localStorage.getItem(KANBAN_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  // Usar datos REALES del backend (ya vienen con ocupacion_porcentaje actualizado)
  const almacenesData = almacenes.map(a => ({
    ...a,
    ocupacion: parseFloat(a.ocupacion_porcentaje || a.ocupacion || 0),
    name: a.nombre || a.name,
    temperatura: a.temperatura || a.temp,
    humedad: a.humedad,
    encargado: a.encargado
  }));

  // Contar productos por almacén
  const productosPorAlmacen = (almacenId) => {
    return productos.filter(p => p.almacen_id === almacenId).length;
  };

  // Sincronizar Kanban con productos actuales
  const handleSyncKanban = () => {
    const synced = {
      recepcion: productos
        .filter(p => p.estado === 'por_vencer' || p.status === 'Por vencer')
        .slice(0, 6)
        .map(p => ({
          id: p.id,
          name: p.name || p.nombre,
          tag: p.cat || p.categoria,
          tagClass: 'tag-red',
          qty: p.qty || `${p.cantidad} ${p.unidad}`,
          vence: p.vence || p.fecha_vencimiento || '—',
          user: p.prov || p.proveedor || '—'
        })),
      proceso: productos
        .filter(p => p.estado === 'disponible' || p.status === 'Disponible')
        .slice(0, 6)
        .map(p => ({
          id: p.id,
          name: p.name || p.nombre,
          tag: p.cat || p.categoria,
          tagClass: 'tag-yellow',
          qty: p.qty || `${p.cantidad} ${p.unidad}`,
          vence: p.vence || p.fecha_vencimiento || '—',
          user: p.prov || p.proveedor || '—'
        })),
      listo: []
    };
    setColumns(synced);
    localStorage.setItem(KANBAN_KEY, JSON.stringify(synced));
  };

  useEffect(() => {
    if (!columns && productos.length > 0) {
      handleSyncKanban();
    }
  }, [productos, columns]);

  const [draggedItem, setDraggedItem] = useState(null);
  const [dragSource, setDragSource] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const saveColumns = (newCols) => {
    setColumns(newCols);
    localStorage.setItem(KANBAN_KEY, JSON.stringify(newCols));
  };

  const handleDragStart = (e, item, sourceCol) => {
    setDraggedItem(item);
    setDragSource(sourceCol);
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.transform = 'scale(1.03)';
  };

  const handleDragOverCol = (e, colId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(colId);
  };

  const handleDragLeave = () => setDragOver(null);

  const handleDrop = (e, targetCol) => {
    e.preventDefault();
    setDragOver(null);
    if (!draggedItem || !dragSource || dragSource === targetCol) return;

    const newCols = { ...columns };
    newCols[dragSource] = columns[dragSource].filter(item => item.id !== draggedItem.id);
    newCols[targetCol] = [...columns[targetCol], { 
      ...draggedItem, 
      tagClass: targetCol === 'listo' ? 'tag-green' : targetCol === 'proceso' ? 'tag-yellow' : 'tag-red' 
    }];
    saveColumns(newCols);
    setDraggedItem(null);
    setDragSource(null);
  };

  const handleReset = () => {
    localStorage.removeItem(KANBAN_KEY);
    setColumns(null);
  };

  if (loading && almacenes.length === 0) {
    return (
      <div className="view">
        <div className="hero"><h1>Gestión de Almacén</h1><p>Cargando datos...</p></div>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--accent)' }}></i>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="view">
        <div className="hero"><h1>Gestión de Almacén</h1>
          <p style={{ color: 'var(--salida)' }}>Error: {error}</p>
        </div>
      </div>
    );
  }

  const ocupacionPromedio = almacenesData.length > 0 
    ? Math.round(almacenesData.reduce((sum, a) => sum + (parseFloat(a.ocupacion) || 0), 0) / almacenesData.length)
    : 0;

  const currentCols = columns || DEFAULT_COLUMNS;

  const neonColors = ['#00ff60', '#00d4ff', '#ffd700'];
  const neonGlows = [
    '0 0 12px rgba(0, 255, 96, 0.4)',
    '0 0 12px rgba(0, 212, 255, 0.4)',
    '0 0 12px rgba(255, 215, 0, 0.4)'
  ];

  return (
    <div className="view">
      <div className="hero">
        <h1>Gestión de Almacén</h1>
        <p>Controla la ocupación de salas y gestiona el flujo de productos con el tablero Kanban</p>
        <div className="hero-line"><span></span><div className="hero-dot"></div><span></span></div>
      </div>
      
      {/* OCUPACIÓN - BARRA NEÓN */}
      <div className="card" style={{ 
        background: 'var(--surface)', 
        backdropFilter: 'blur(24px)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        animation: 'pulseGlow 3s ease-in-out infinite'
      }}>
        <div className="card-hdr">
          <div className="card-title">
            <i className="fa-solid fa-layer-group" style={{ color: 'var(--accent)', textShadow: '0 0 8px var(--accent)' }}></i> 
            Ocupación Total — Distribución por salas
          </div>
          <div style={{ 
            fontFamily: "'JetBrains Mono', monospace", 
            fontSize: '1.6rem', 
            fontWeight: 700, 
            color: 'var(--accent)',
            textShadow: '0 0 12px var(--accent)',
            animation: 'pulse 2s infinite'
          }}>
            {ocupacionPromedio}%
          </div>
        </div>
        <div style={{ height: '30px', borderRadius: '15px', overflow: 'hidden', display: 'flex', margin: '14px 0' }}>
          {almacenesData.map((a, i) => (
            <div 
              key={a.id}
              title={`${a.name}: ${a.ocupacion}% (${productosPorAlmacen(a.id)} productos)`}
              style={{ 
                width: `${100 / almacenesData.length}%`, 
                background: `linear-gradient(135deg, ${neonColors[i]}, ${neonColors[i]}cc)`,
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: '#000', 
                fontSize: '0.7rem', 
                fontWeight: 700,
                boxShadow: neonGlows[i],
                transition: 'all 0.5s ease',
                animation: `barPulse 2s ${i * 0.5}s infinite`
              }}
            >
              {a.name} {a.ocupacion}%
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {almacenesData.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', animation: `fadeUp 0.5s ${i * 0.2}s both` }}>
              <div style={{ 
                width: '10px', 
                height: '10px', 
                borderRadius: '50%', 
                background: neonColors[i],
                boxShadow: neonGlows[i]
              }}></div>
              <span style={{ fontSize: '0.74rem', color: 'var(--text2)' }}>
                {a.name} ({a.ocupacion}%) · {productosPorAlmacen(a.id)} productos
              </span>
            </div>
          ))}
        </div>
      </div>
      
      {/* SALAS - TARJETAS CON GLOW */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '18px' }}>
        {almacenesData.map((a, i) => (
          <div 
            key={a.id} 
            className="card" 
            style={{ 
              margin: 0, 
              borderColor: `${neonColors[i]}44`,
              boxShadow: `var(--card-shadow), 0 0 15px ${neonColors[i]}22`,
              transition: 'all 0.5s ease',
              animation: `fadeUp 0.6s ${i * 0.15}s both`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = neonColors[i];
              e.currentTarget.style.boxShadow = `var(--card-shadow), 0 0 25px ${neonColors[i]}44`;
              e.currentTarget.style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = `${neonColors[i]}44`;
              e.currentTarget.style.boxShadow = `var(--card-shadow), 0 0 15px ${neonColors[i]}22`;
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div className="card-title" style={{ marginBottom: '10px' }}>
              <i className="fa-solid fa-warehouse" style={{ color: neonColors[i], textShadow: `0 0 8px ${neonColors[i]}` }}></i> 
              {a.name}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text2)' }}>Ocupación</span>
              <span style={{ 
                fontFamily: "'JetBrains Mono', monospace", 
                fontWeight: 700, 
                color: neonColors[i],
                textShadow: `0 0 6px ${neonColors[i]}`
              }}>
                {a.ocupacion}%
              </span>
            </div>
            <div style={{ height: '10px', background: 'var(--border)', borderRadius: '5px', overflow: 'hidden', marginBottom: '12px' }}>
              <div style={{ 
                width: `${a.ocupacion}%`, 
                height: '100%', 
                background: `linear-gradient(90deg, ${neonColors[i]}, ${neonColors[i]}88)`,
                borderRadius: '5px',
                boxShadow: neonGlows[i],
                transition: 'width 1s ease'
              }}></div>
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text2)', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <span><i className="fa-solid fa-box" style={{ color: neonColors[i] }}></i> {productosPorAlmacen(a.id)} productos</span>
              {a.temperatura && <span><i className="fa-solid fa-thermometer-half" style={{ color: neonColors[i] }}></i> {a.temperatura}°C</span>}
              {a.humedad && <span><i className="fa-solid fa-droplet" style={{ color: '#00d4ff' }}></i> {a.humedad}%</span>}
              {a.encargado && <span><i className="fa-solid fa-user-astronaut" style={{ color: 'var(--text2)' }}></i> {a.encargado}</span>}
            </div>
          </div>
        ))}
      </div>
      
      {/* KANBAN - CON ANIMACIONES */}
      <div className="card" style={{
        boxShadow: 'var(--card-shadow), 0 0 20px rgba(160, 140, 210, 0.15)',
        transition: 'all 0.5s'
      }}>
        <div className="card-hdr">
          <div className="card-title">
            <i className="fa-solid fa-table-columns" style={{ color: 'var(--accent)', textShadow: '0 0 8px var(--accent)' }}></i> 
            Tablero de Flujo de Almacén
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text2)' }}>
              <i className="fa-solid fa-hand-pointer" style={{ animation: 'pulse 1.5s infinite' }}></i> Arrastra entre columnas
            </div>
            <button 
              onClick={handleSyncKanban}
              className="btn"
              style={{ padding: '4px 10px', fontSize: '0.7rem', background: 'var(--entrada)', color: '#fff', border: 'none' }}
              title="Sincronizar con productos actuales"
            >
              <i className="fa-solid fa-rotate"></i> Sincronizar
            </button>
            <button 
              onClick={handleReset}
              className="btn"
              style={{ padding: '4px 10px', fontSize: '0.7rem' }}
              title="Reiniciar tablero"
            >
              <i className="fa-solid fa-trash"></i> Reset
            </button>
          </div>
        </div>
        <div className="kanban">
          {[
            { id: 'recepcion', title: 'Recepción', icon: 'fa-inbox', color: '#ff0040', glow: '0 0 12px rgba(255,0,64,0.4)' },
            { id: 'proceso', title: 'En Proceso', icon: 'fa-spinner', color: '#ffd700', glow: '0 0 12px rgba(255,215,0,0.4)' },
            { id: 'listo', title: 'Listo para Distribución', icon: 'fa-circle-check', color: '#00ff60', glow: '0 0 12px rgba(0,255,96,0.4)' }
          ].map(col => (
            <div 
              key={col.id} 
              className="kanban-col"
              onDragOver={(e) => handleDragOverCol(e, col.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.id)}
              style={{ 
                outline: dragOver === col.id ? `2px dashed ${col.color}` : 'none',
                outlineOffset: '2px',
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                background: dragOver === col.id ? `${col.color}11` : 'transparent'
              }}
            >
              <div className="kanban-col-title">
                <span style={{ color: col.color, textShadow: col.glow }}>
                  <i className={`fa-solid ${col.icon}`}></i> {col.title}
                </span>
                <span className="k-count" style={{
                  background: `${col.color}22`,
                  color: col.color,
                  border: `1px solid ${col.color}44`,
                  boxShadow: col.glow
                }}>
                  {currentCols[col.id]?.length || 0}
                </span>
              </div>
              {(currentCols[col.id] || []).map((card, idx) => (
                <div 
                  key={card.id} 
                  className="kc" 
                  draggable 
                  onDragStart={(e) => handleDragStart(e, card, col.id)}
                  style={{ 
                    opacity: draggedItem?.id === card.id ? 0.4 : 1, 
                    cursor: 'grab',
                    animation: `fadeUp 0.3s ${idx * 0.08}s both`,
                    borderLeft: `3px solid ${col.color}`,
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateX(4px) scale(1.01)';
                    e.currentTarget.style.boxShadow = `0 4px 16px ${col.color}22`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateX(0) scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div className="kc-name">{card.name}</div>
                  <div><span className={`kc-tag ${card.tagClass}`}>{card.tag}</span></div>
                  <div className="kc-meta">
                    <i className="fa-solid fa-box"></i> {card.qty} &nbsp;
                    <i className="fa-regular fa-calendar"></i> {card.vence}
                  </div>
                </div>
              ))}
              {(currentCols[col.id] || []).length === 0 && (
                <div style={{ 
                  border: `2px dashed ${col.color}33`, 
                  borderRadius: '10px', 
                  padding: '24px 18px', 
                  textAlign: 'center', 
                  color: 'var(--text2)', 
                  fontSize: '0.74rem',
                  transition: 'all 0.3s ease',
                  animation: 'pulse 2s infinite'
                }}>
                  <i className="fa-solid fa-arrow-down" style={{ display: 'block', marginBottom: '6px', color: col.color }}></i>
                  Arrastra productos aquí
                </div>
              )}
            </div>
          ))}
        </div>
        <div style={{ 
          marginTop: '14px', 
          fontSize: '0.74rem', 
          color: 'var(--text2)', 
          display: 'flex', 
          gap: '16px', 
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          <span>📥 Recepción: <strong>{currentCols.recepcion?.length || 0}</strong></span>
          <span>⚙️ Proceso: <strong>{currentCols.proceso?.length || 0}</strong></span>
          <span style={{ color: '#00ff60', fontWeight: 600 }}>
            ✅ Listos: <strong>{currentCols.listo?.length || 0}</strong>
          </span>
          <span style={{ fontSize: '0.68rem', opacity: 0.6 }}>
            Movimientos totales: {movimientos.length}
          </span>
        </div>
      </div>
    </div>
  );
}

export default AlmacenView;