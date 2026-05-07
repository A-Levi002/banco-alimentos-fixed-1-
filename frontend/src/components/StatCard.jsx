import React from 'react';
import '../styles/components.css';

// Mapa de iconos FA → SVG cyberpunk
const iconMap = {
  'fa-box-open':             ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <path d="M2 7l10-5 10 5-10 5L2 7z" opacity="0.9"/>
      <path d="M2 7v7l10 5V12L2 7z" opacity="0.6"/>
      <path d="M22 7v7l-10 5V12l10-5z" opacity="0.75"/>
    </svg>
  ),
  'fa-triangle-exclamation': ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <path d="M12 2L1 21h22L12 2zm0 4l7.5 13h-15L12 6z" opacity="0.4"/>
      <rect x="11" y="10" width="2" height="5"/>
      <rect x="11" y="16" width="2" height="2"/>
    </svg>
  ),
  'fa-arrow-down':           ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <path d="M4 9l8 8 8-8H4z"/>
      <rect x="11" y="3" width="2" height="9"/>
    </svg>
  ),
  'fa-arrow-up':             ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <path d="M4 15l8-8 8 8H4z"/>
      <rect x="11" y="12" width="2" height="9"/>
    </svg>
  ),
  'fa-warehouse':            ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <path d="M1 10L12 3l11 7v1H1v-1z" opacity="0.9"/>
      <rect x="3" y="11" width="18" height="10" opacity="0.6"/>
      <rect x="9" y="15" width="6" height="6" fill="none" stroke={color || 'currentColor'} strokeWidth="1.5"/>
    </svg>
  ),
  'fa-chart-line':           ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke={color || 'currentColor'} strokeWidth="2">
      <polyline points="3,17 8,10 13,14 18,5 21,8" strokeLinejoin="miter"/>
      <line x1="3" y1="20" x2="21" y2="20"/>
    </svg>
  ),
  'fa-location-dot':         ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <polygon points="12,2 14.5,9 22,9 16,14 18.5,21 12,17 5.5,21 8,14 2,9 9.5,9"/>
    </svg>
  ),
  'fa-bell':                 ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <path d="M12 2L1 21h22L12 2zm0 4l7.5 13h-15L12 6z" opacity="0.4"/>
      <rect x="11" y="10" width="2" height="5"/>
      <rect x="11" y="16" width="2" height="2"/>
    </svg>
  ),
  // Fallback genérico
  default:                   ({ color }) => (
    <svg viewBox="0 0 24 24" width="14" height="14" fill={color || 'currentColor'}>
      <polygon points="12,2 22,7 22,17 12,22 2,17 2,7" strokeWidth="1.5" stroke={color || 'currentColor'} fill="none"/>
      <polygon points="12,7 17,10 17,14 12,17 7,14 7,10" opacity="0.6" fill={color || 'currentColor'}/>
    </svg>
  ),
};

function StatCard({ label, icon, value, sub, color, trend, trendValue }) {
  const IconComp = icon && iconMap[icon] ? iconMap[icon] : iconMap.default;

  return (
    <div className="stat-card">
      <div className="stat-label">
        <IconComp color={color} />
        {label}
      </div>
      <div className="stat-value" style={color ? { color } : {}}>
        {value}
        {trend && (
          <span className={`stat-trend ${trend}`}>
            {trend === 'up'
              ? <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor"><path d="M4 15l8-8 8 8H4z"/></svg>
              : <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor"><path d="M4 9l8 8 8-8H4z"/></svg>
            }
            {trendValue}
          </span>
        )}
      </div>
      <div className="stat-sub">{sub}</div>
    </div>
  );
}

export default StatCard;