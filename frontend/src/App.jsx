import React, { useState, useCallback } from 'react';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Tabs from './components/Tabs';
import MatrixCanvas from './components/MatrixCanvas';
import ResumenView from './pages/ResumenView';
import InventarioView from './pages/InventarioView';
import AlmacenView from './pages/AlmacenView';
import AlertasView from './pages/AlertasView';
import MovimientosView from './pages/MovimientosView';
import AnaliticaView from './pages/AnaliticaView';
import DistribucionView from './pages/DistribucionView';
import './styles/index.css';

function App() {
  const [currentView, setCurrentView] = useState('resumen');
  const [theme, setTheme] = useState('light');

  const handleThemeChange = useCallback((newTheme) => {
    setTheme(newTheme);
    document.body.classList.remove('theme-dark', 'theme-green');
    if (newTheme === 'dark') document.body.classList.add('theme-dark');
    if (newTheme === 'green') document.body.classList.add('theme-green');
  }, []);

  const navigateTo = useCallback((view) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  React.useEffect(() => {
    const handleNavigate = (e) => navigateTo(e.detail);
    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, [navigateTo]);

  const views = {
    resumen: <ResumenView />,
    inventario: <InventarioView />,
    almacen: <AlmacenView />,
    alertas: <AlertasView />,
    movimientos: <MovimientosView />,
    analitica: <AnaliticaView />,
    distribucion: <DistribucionView />
  };

  return (
    <AppProvider>
      <MatrixCanvas theme={theme} />
      <Navbar theme={theme} onThemeChange={handleThemeChange} />
      <Tabs currentView={currentView} onViewChange={navigateTo} />
      <div id="wrap">
        {views[currentView] || <ResumenView />}
      </div>
      <footer>
        Banco de Alimentos de Bolivia · Dashboard de Gestión · {new Date().getFullYear()}
      </footer>
    </AppProvider>
  );
}

export default App;
