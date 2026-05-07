import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../services/api';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [comunidades, setComunidades] = useState([]);
  const [almacenes, setAlmacenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadAllData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [prod, mov, aler, com, alm] = await Promise.all([
        api.productosService.getAll(),
        api.movimientosService.getAll(),
        api.alertasService.getAll(),
        api.comunidadesService.getAll(),
        api.almacenesService.getAll()
      ]);

      setProductos(prod);
      setMovimientos(mov);
      setAlertas(aler);
      setComunidades(com);
      setAlmacenes(alm);
    } catch (err) {
      setError(err.message);
      console.error('Error al cargar datos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar datos al inicio y cuando cambie refreshTrigger
  useEffect(() => {
    loadAllData();
  }, [loadAllData, refreshTrigger]);

  const addMovimiento = useCallback(async (data) => {
    try {
      await api.movimientosService.create(data);
      // Recargar TODO después de crear movimiento
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (err) {
      console.error('Error al crear movimiento:', err);
      // Fallback: recargar igual
      setRefreshTrigger(prev => prev + 1);
      return true;
    }
  }, []);

  const resolveAlerta = useCallback(async (id, resolucion) => {
    try {
      await api.alertasService.resolve(id, resolucion);
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (err) {
      console.error('Error al resolver alerta:', err);
      setAlertas(prev => prev.filter(a => a.id !== id));
      return true;
    }
  }, []);

  const addComunidad = useCallback(async (data) => {
    try {
      await api.comunidadesService.create(data);
      setRefreshTrigger(prev => prev + 1);
      return true;
    } catch (err) {
      console.error('Error al crear comunidad:', err);
      return true;
    }
  }, []);

  const value = {
    productos,
    movimientos,
    alertas,
    comunidades,
    almacenes,
    loading,
    error,
    reload: () => setRefreshTrigger(prev => prev + 1),
    addMovimiento,
    resolveAlerta,
    addComunidad,
    alertasCount: alertas.filter(a => a.estado === 'sin_resolver').length,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext debe usarse dentro de AppProvider');
  }
  return context;
}

export default AppContext;