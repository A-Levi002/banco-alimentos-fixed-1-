import React from 'react';
import '../styles/pages.css';
import StatCard from '../components/StatCard';
import ActivityList from '../components/ActivityList';
import { useAppContext } from '../context/AppContext';

function ResumenView() {
  const { productos, movimientos, alertas, almacenes, loading, error, alertasCount } = useAppContext();

  if (loading) {
    return (
      <div className="view">
        <div className="hero">
          <h1>Gestión de Almacenamiento</h1>
          <p>Cargando datos del sistema...</p>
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
          <h1>Gestión de Almacenamiento</h1>
          <p style={{ color: 'var(--salida)' }}>Error: {error}</p>
        </div>
      </div>
    );
  }

  const productosDisponibles = productos.filter(p => p.status !== 'Vencido' && p.estado !== 'vencido').length;

  const capacidadTotal = almacenes.reduce((sum, a) => sum + (parseFloat(a.capacidad) || 0), 0);
  const ocupacionProm = almacenes.length > 0
    ? Math.round(almacenes.reduce((sum, a) => sum + (parseFloat(a.ocupacion) || 0), 0) / almacenes.length)
    : 0;
  const capacidadLabel = capacidadTotal > 0
    ? `${Math.round(capacidadTotal * ocupacionProm / 100)} de ${capacidadTotal} m³`
    : 'Sin datos de almacén';

  // Movimientos: entradas vs salidas del mes real
  const entradas = movimientos.filter(m => m.type === 'entrada' || m.tipo === 'entrada').length;
  const salidas = movimientos.filter(m => m.type === 'salida' || m.tipo === 'salida').length;

  const recentMovements = movimientos.slice(0, 5);

  const stats = [
    { 
      label: 'Productos en Stock', 
      icon: 'fa-boxes-stacked', 
      value: productosDisponibles, 
      sub: `${productos.length} tipos en total` 
    },
    { 
      label: 'Capacidad Usada', 
      icon: 'fa-chart-simple', 
      value: `${ocupacionProm}%`, 
      sub: capacidadLabel
    },
    { 
      label: 'Alertas Críticas', 
      icon: 'fa-triangle-exclamation', 
      value: alertasCount, 
      sub: 'requieren atención', 
      color: 'var(--salida)' 
    },
    { 
      label: 'Movimientos Recientes', 
      icon: 'fa-rotate', 
      value: movimientos.length, 
      sub: `${entradas} entradas · ${salidas} salidas` 
    },
  ];

  return (
    <div className="view">
      <div className="hero">
        <h1>Gestión de Almacenamiento</h1>
        <p>Controla inventario, monitorea vencimientos y optimiza la distribución de alimentos en tiempo real</p>
        <div className="hero-line">
          <span></span>
          <div className="hero-dot"></div>
          <span></span>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="card">
        <div className="card-hdr">
          <div className="card-title">
            <i className="fa-solid fa-clock-rotate-left"></i> 
            Actividad Reciente 
            <span className="card-subtitle">Últimos {recentMovements.length} movimientos</span>
          </div>
          <button 
            className="card-action"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'movimientos' }))}
          >
            <i className="fa-solid fa-arrow-right"></i> Ver todo
          </button>
        </div>
        <ActivityList activities={recentMovements} />
      </div>
    </div>
  );
}

export default ResumenView;
