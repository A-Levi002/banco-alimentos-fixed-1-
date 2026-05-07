import React from 'react';
import '../styles/navbar.css';

const IconLogo = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
    <polygon points="12,2 22,7 22,17 12,22 2,17 2,7" strokeWidth="1.5" stroke="currentColor" fill="none"/>
    <polygon points="12,6 18,9 18,15 12,18 6,15 6,9" fill="currentColor" opacity="0.5"/>
  </svg>
);

// Ícono: estrella/destello — tema PASTEL (light)
const IconStar = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
    <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/>
  </svg>
);

// Ícono: calavera — tema DARK (rojo)
const IconSkull = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
    <path d="M12 2C7 2 3 6 3 11c0 2.4 1 4.6 2.5 6.2V20h13v-2.8C20 15.6 21 13.4 21 11c0-5-4-9-9-9zM9 15H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z"/>
  </svg>
);

// Ícono: terminal — tema GREEN (matrix/amarillo)
const IconTerminal = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
    <path d="M4 6h16v2H4zm0 5l4 4-4 4 1.4 1.4L11 15l-5.6-5.4L4 11zm8 5h8v2h-8z"/>
  </svg>
);

function Navbar({ theme, onThemeChange }) {
  return (
    <nav className="navbar">
      <div className="logo-wrap">
        <div className="logo-icon">
          <IconLogo />
        </div>
        <div>
          <div className="logo-name">Banco de Alimentos</div>
          <div className="logo-sub">◈ de Bolivia ◈</div>
        </div>
      </div>

      <div className="nav-right">
        <div className="status-badge">
          <div className="status-dot"></div>
          SYS_ONLINE
        </div>

        <div className="theme-toggle-wrap">
          <button
            className={`t-btn ${theme === 'light' ? 'active' : ''}`}
            onClick={() => onThemeChange('light')}
            title="Modo Pastel"
            aria-label="Tema pastel"
          >
            <IconStar />
          </button>
          <button
            className={`t-btn ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => onThemeChange('dark')}
            title="Modo Sys Failure"
            aria-label="Tema sistema crítico"
          >
            <IconSkull />
          </button>
          <button
            className={`t-btn ${theme === 'green' ? 'active' : ''}`}
            onClick={() => onThemeChange('green')}
            title="Modo Matrix"
            aria-label="Tema matrix"
          >
            <IconTerminal />
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;