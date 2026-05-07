import React from 'react';
import '../styles/tabs.css';

// Íconos SVG estilo Cyberpunk 2077
const icons = {
  resumen: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <rect x="3" y="3" width="8" height="8" opacity="0.9"/>
      <rect x="13" y="3" width="8" height="5" opacity="0.9"/>
      <rect x="13" y="11" width="8" height="10" opacity="0.9"/>
      <rect x="3" y="13" width="8" height="8" opacity="0.5"/>
    </svg>
  ),
  inventario: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <path d="M2 7l10-5 10 5v2L12 14 2 9V7z" opacity="0.9"/>
      <path d="M2 12l10 5 10-5v2l-10 5L2 14v-2z" opacity="0.6"/>
    </svg>
  ),
  almacen: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <path d="M1 10L12 3l11 7v1H1v-1z" opacity="0.9"/>
      <rect x="3" y="11" width="18" height="10" opacity="0.7"/>
      <rect x="9" y="15" width="6" height="6" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  ),
  alertas: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <path d="M12 2L1 21h22L12 2zm0 4l7.5 13h-15L12 6z" opacity="0.4"/>
      <rect x="11" y="10" width="2" height="5" opacity="0.9"/>
      <rect x="11" y="16" width="2" height="2" opacity="0.9"/>
    </svg>
  ),
  movimientos: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <path d="M4 6h12l-4-4 1.4-1.4L20 7l-6.6 6.4L12 12l4-4H4V6z" opacity="0.9"/>
      <path d="M20 18H8l4 4-1.4 1.4L4 17l6.6-6.4L12 12l-4 4h12v2z" opacity="0.6"/>
    </svg>
  ),
  analitica: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <polyline points="3,17 8,10 13,14 18,5 21,8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter"/>
      <line x1="3" y1="20" x2="21" y2="20" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  ),
  distribucion: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <polygon points="12,2 14.5,9 22,9 16,14 18.5,21 12,17 5.5,21 8,14 2,9 9.5,9"/>
    </svg>
  ),
};

function Tabs({ currentView, onViewChange, alertCount = 5 }) {
  const tabs = [
    { id: 'resumen',      label: 'Resumen'     },
    { id: 'inventario',   label: 'Inventario'  },
    { id: 'almacen',      label: 'Almacén'     },
    { id: 'alertas',      label: 'Alertas',    badge: alertCount },
    { id: 'movimientos',  label: 'Movimientos' },
    { id: 'analitica',    label: 'Analítica'   },
    { id: 'distribucion', label: 'Distribución'},
  ];

  return (
    <div className="tabs-container">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`tab ${currentView === tab.id ? 'active' : ''}`}
          onClick={() => onViewChange(tab.id)}
          aria-selected={currentView === tab.id}
          role="tab"
        >
          {icons[tab.id]}
          <span>{tab.label}</span>
          {tab.badge !== undefined && tab.badge !== null && (
            <span className="tab-badge">{tab.badge}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export default Tabs;