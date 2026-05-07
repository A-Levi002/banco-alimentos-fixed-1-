import React, { useMemo } from 'react';
import '../styles/pages.css';
import { useAppContext } from '../context/AppContext';

function exportarCSV(productos, movimientos, alertas, comunidades, almacenes) {
  const now = new Date().toLocaleDateString('es-BO').replace(/\//g, '-');
  let csv = 'BANCO DE ALIMENTOS DE BOLIVIA - Reporte Completo\n';
  csv += `Generado: ${new Date().toLocaleString('es-BO')}\n\n`;

  csv += '═══ PRODUCTOS ═══\n';
  csv += 'ID,Categoría,Nombre,Cantidad,Unidad,Fecha Vencimiento,Estado,Precio Unit,Proveedor,Descripción,Imagen,Info Nutricional,Vida Útil (días),Origen,Temp Conservación,Humedad Conservación,Última Auditoría,Próx Auditoría,Almacén ID\n';
  productos.forEach(p => {
    csv += `${p.id},"${p.cat || p.categoria}","${p.name || p.nombre}",${p.cantidad || ''},"${p.unidad || ''}","${p.vence || p.fecha_vencimiento || ''}","${p.status || p.estado}","${p.precio_unitario || ''}","${p.prov || p.proveedor || ''}","${(p.desc || p.descripcion || '').replace(/"/g, '""')}","${p.img || p.imagen_url || ''}","${(p.nutri || p.informacion_nutricional || '').replace(/"/g, '""')}",${p.vida_util_dias || ''},"${p.origen || ''}","${p.temp || p.temperatura_conservacion || ''}","${p.hum || p.humedad_conservacion || ''}","${p.aud1 || p.ultima_auditoria || ''}","${p.aud2 || p.proxima_auditoria || ''}",${p.almacen_id || ''}\n`;
  });

  csv += '\n═══ MOVIMIENTOS ═══\n';
  csv += 'ID,Producto,Tipo,Cantidad,Unidad,Motivo,Fecha\n';
  movimientos.forEach(m => {
    csv += `${m.id},"${m.title || m.producto_nombre || ''}","${m.type || m.tipo}",${m.cantidad || ''},"${m.unidad || ''}","${m.motivo || ''}","${m.fecha || ''}"\n`;
  });

  csv += '\n═══ ALERTAS ═══\n';
  csv += 'ID,Producto,Tipo,Descripción,Estado,Fecha Creación,Resolución,Fecha Resolución\n';
  alertas.forEach(a => {
    csv += `${a.id},"${a.title || ''}","${a.tipo || ''}","${(a.meta || a.descripcion || '').replace(/"/g, '""')}","${a.estado || ''}","${a.fecha || ''}","${(a.resolucion || '').replace(/"/g, '""')}","${a.fecha_resolucion || ''}"\n`;
  });

  csv += '\n═══ COMUNIDADES ═══\n';
  csv += 'Nombre,Departamento,Región,Beneficiarios,Frecuencia,Contacto,Estado,Latitud,Longitud,Kg Recibidos,Última Entrega,Descripción\n';
  comunidades.forEach(c => {
    csv += `"${c.name || c.nombre}","${c.depto || c.departamento}","${c.region}","${c.ben || c.beneficiarios || 0}","${c.freq || c.frecuencia_distribucion || ''}","${c.contacto || ''}","${c.status || c.estado}","${c.lat || c.latitud || ''}","${c.lng || c.longitud || ''}","${c.entregas || c.total_recibido_kg || 0}","${c.lastDelivery || c.ultima_entrega || ''}","${(c.desc || c.descripcion || '').replace(/"/g, '""')}"\n`;
  });

  csv += '\n═══ ALMACENES ═══\n';
  csv += 'Nombre,Tipo,Capacidad (m3),Ocupación (%),Temperatura,Humedad,Encargado,Estado\n';
  almacenes.forEach(a => {
    csv += `"${a.nombre || a.name}","${a.tipo || ''}",${a.capacidad_m3 || a.capacidad || ''},${a.ocupacion_porcentaje || a.ocupacion || ''},"${a.temperatura || a.temp || ''}","${a.humedad || ''}","${a.encargado || ''}","${a.estado || ''}"\n`;
  });

  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `banco-alimentos-reporte-completo-${now}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportarPDF(productos, movimientos, alertas, comunidades, almacenes) {
  const now = new Date().toLocaleDateString('es-BO');
  let html = `
    <html><head><meta charset="utf-8"><title>Reporte Banco de Alimentos</title>
    <style>
      body{font-family:Arial,sans-serif;font-size:11px;color:#333;padding:20px}
      h1{color:#c0392b;font-size:18px;text-align:center}
      h2{color:#2980b9;font-size:14px;border-bottom:2px solid #2980b9;padding-bottom:4px;margin-top:20px}
      table{width:100%;border-collapse:collapse;margin:10px 0;font-size:10px}
      th{background:#2980b9;color:#fff;padding:6px 8px;text-align:left}
      td{border:1px solid #ddd;padding:4px 8px}
      tr:nth-child(even){background:#f9f9f9}
      .footer{text-align:center;margin-top:20px;font-size:9px;color:#999}
    </style></head><body>
    <h1>BANCO DE ALIMENTOS DE BOLIVIA</h1>
    <p style="text-align:center">Reporte generado: ${new Date().toLocaleString('es-BO')}</p>
    <h2>Productos (${productos.length})</h2>
    <table><tr><th>ID</th><th>Categoría</th><th>Nombre</th><th>Cantidad</th><th>Unidad</th><th>Vencimiento</th><th>Estado</th><th>Proveedor</th></tr>
    ${productos.map(p => `<tr><td>${p.id}</td><td>${p.cat||''}</td><td>${p.name||''}</td><td>${p.cantidad||''}</td><td>${p.unidad||''}</td><td>${p.vence||''}</td><td>${p.status||''}</td><td>${p.prov||''}</td></tr>`).join('')}
    </table>
    <h2>Movimientos (${movimientos.length})</h2>
    <table><tr><th>ID</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Unidad</th><th>Motivo</th><th>Fecha</th></tr>
    ${movimientos.map(m => `<tr><td>${m.id}</td><td>${m.title||''}</td><td>${m.type||''}</td><td>${m.cantidad||''}</td><td>${m.unidad||''}</td><td>${m.motivo||''}</td><td>${m.fecha||''}</td></tr>`).join('')}
    </table>
    <h2>Alertas (${alertas.length})</h2>
    <table><tr><th>ID</th><th>Producto</th><th>Tipo</th><th>Estado</th><th>Fecha</th></tr>
    ${alertas.map(a => `<tr><td>${a.id}</td><td>${a.title||''}</td><td>${a.tipo||''}</td><td>${a.estado||''}</td><td>${a.fecha||''}</td></tr>`).join('')}
    </table>
    <h2>Comunidades (${comunidades.length})</h2>
    <table><tr><th>Nombre</th><th>Depto</th><th>Región</th><th>Beneficiarios</th><th>Kg Recibidos</th></tr>
    ${comunidades.map(c => `<tr><td>${c.name||''}</td><td>${c.depto||''}</td><td>${c.region||''}</td><td>${c.ben||0}</td><td>${c.entregas||0}</td></tr>`).join('')}
    </table>
    <div class="footer">Banco de Alimentos de Bolivia · ${now}</div>
    </body></html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const w = window.open(url, '_blank');
  if (w) setTimeout(() => w.print(), 500);
}

const CAT_COLORS = ['#2980b9','#27ae60','#f39c12','#9b59b6','#e74c3c','#1abc9c','#e67e22','#c0392b'];

function DonutChart({ segments, size = 120 }) {
  const r = 35, cx = 50, cy = 50;
  const circ = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  let offset = 0;
  const arcs = segments.map((seg, i) => {
    const pct = seg.value / total;
    const dash = pct * circ;
    const arc = { ...seg, dash, gap: circ - dash, offset: -offset * circ, pct: Math.round(pct * 100) };
    offset += pct;
    return arc;
  });
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      {arcs.map((arc, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={arc.color} strokeWidth={18}
          strokeDasharray={`${arc.dash} ${arc.gap}`}
          strokeDashoffset={arc.offset}
        />
      ))}
      <circle cx={cx} cy={cy} r={26} fill="var(--bg, #faf8f3)" />
    </svg>
  );
}

function GlowCard({ children, style = {} }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '14px',
      padding: '18px',
      position: 'relative',
      overflow: 'hidden',
      ...style
    }}>
      {children}
    </div>
  );
}

function KpiBlock({ icon, label, value, sub, color = 'var(--accent)' }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '16px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: '80px', height: '80px',
        background: `radial-gradient(circle, ${color}18 0%, transparent 70%)`,
        borderRadius: '50%'
      }}/>
      <div style={{ fontSize: '0.72rem', color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: '5px' }}>
        <i className={`fa-solid ${icon}`} style={{ color }}></i> {label}
      </div>
      <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '1.7rem', fontWeight: 700, color, lineHeight: 1.1 }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>{sub}</div>}
    </div>
  );
}

function AnaliticaView() {
  const { productos, movimientos, alertas, comunidades, almacenes, loading, error } = useAppContext();

  const stats = useMemo(() => {
    const disponibles = productos.filter(p => p.estado === 'disponible' || p.status === 'Disponible').length;
    const porVencer = productos.filter(p => p.estado === 'por_vencer' || p.status === 'Por vencer').length;
    const vencidos = productos.filter(p => p.estado === 'vencido' || p.status === 'Vencido').length;

    const entradas = movimientos.filter(m => m.type === 'entrada' || m.tipo === 'entrada').length;
    const salidas = movimientos.filter(m => m.type === 'salida' || m.tipo === 'salida').length;

    const catMap = {};
    productos.forEach(p => {
      const cat = p.cat || p.categoria || 'Sin categoría';
      catMap[cat] = (catMap[cat] || 0) + 1;
    });
    const categorias = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count], i) => ({ name, value: count, color: CAT_COLORS[i % CAT_COLORS.length] }));

    const topProductos = [...productos]
      .sort((a, b) => (parseFloat(b.cantidad) || 0) - (parseFloat(a.cantidad) || 0))
      .slice(0, 5);
    const maxCantidad = parseFloat(topProductos[0]?.cantidad) || 1;

    const diasMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit' });
      diasMap[key] = { label: key, entrada: 0, salida: 0 };
    }
    movimientos.forEach(m => {
      const fecha = m.fecha || (m.fecha_movimiento ? new Date(m.fecha_movimiento).toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit' }) : null);
      if (fecha && diasMap[fecha]) {
        const tipo = m.type || m.tipo;
        if (tipo === 'entrada') diasMap[fecha].entrada++;
        else if (tipo === 'salida') diasMap[fecha].salida++;
      }
    });
    const ultimosDias = Object.values(diasMap);

    const alertasActivas = alertas.filter(a => a.estado === 'sin_resolver' || a.severity === 'critical').length;
    const comunidadesActivas = comunidades.filter(c => c.status === 'activo' || c.estado === 'activa').length;
    const totalBeneficiarios = comunidades
      .filter(c => c.status === 'activo' || c.estado === 'activa')
      .reduce((s, c) => s + (parseInt(String(c.ben || c.beneficiarios || '0').replace(/,/g, '')) || 0), 0);

    return { disponibles, porVencer, vencidos, entradas, salidas, categorias, topProductos, maxCantidad, ultimosDias, alertasActivas, comunidadesActivas, totalBeneficiarios };
  }, [productos, movimientos, alertas, comunidades]);

  if (loading) {
    return (
      <div className="view">
        <div className="hero"><h1>Panel de Analítica</h1><p>Cargando métricas...</p></div>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: 'var(--accent)' }}></i>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="view">
        <div className="hero"><h1>Panel de Analítica</h1>
          <p style={{ color: 'var(--salida)' }}>Error: {error}</p>
        </div>
      </div>
    );
  }

  const maxBar = Math.max(...stats.ultimosDias.map(d => Math.max(d.entrada, d.salida)), 1);

  return (
    <div className="view">
      <div className="hero">
        <h1>Panel de Analítica</h1>
        <p>Métricas e indicadores en tiempo real basados en la base de datos</p>
        <div className="hero-line"><span></span><div className="hero-dot"></div><span></span></div>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-hdr">
          <div className="card-title">
            <i className="fa-solid fa-chart-bar"></i> Panel de Analítica
            <span className="card-subtitle">datos en tiempo real · {new Date().toLocaleDateString('es-BO')}</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="card-action" onClick={() => exportarPDF(productos, movimientos, alertas, comunidades, almacenes)} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <i className="fa-solid fa-file-pdf"></i> PDF
            </button>
            <button className="card-action" onClick={() => exportarCSV(productos, movimientos, alertas, comunidades, almacenes)} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <i className="fa-solid fa-file-csv"></i> CSV
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
          <KpiBlock icon="fa-boxes-stacked" label="Productos totales" value={productos.length} sub={`${stats.disponibles} disponibles`} color="#2980b9"/>
          <KpiBlock icon="fa-triangle-exclamation" label="Alertas activas" value={stats.alertasActivas} sub="sin resolver" color="#e74c3c"/>
          <KpiBlock icon="fa-rotate" label="Movimientos" value={movimientos.length} sub={`${stats.entradas}↑ ${stats.salidas}↓`} color="#27ae60"/>
          <KpiBlock icon="fa-users" label="Beneficiarios" value={stats.totalBeneficiarios.toLocaleString()} sub={`${stats.comunidadesActivas} comunidades`} color="#9b59b6"/>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <GlowCard>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-chart-column" style={{ color: 'var(--accent)' }}></i> Movimientos — últimos 7 días
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '120px', paddingBottom: '4px' }}>
              {stats.ultimosDias.map((dia, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', flex: 1 }}>
                  <div style={{ display: 'flex', gap: '2px', alignItems: 'flex-end' }}>
                    <div style={{ 
                      width: '13px', borderRadius: '3px 3px 0 0', background: 'var(--entrada)',
                      height: `${Math.max(4, (dia.entrada / maxBar) * 100)}px`,
                      transition: 'height 0.4s ease',
                      boxShadow: dia.entrada > 0 ? '0 0 8px var(--entrada)44' : 'none'
                    }}/>
                    <div style={{ 
                      width: '13px', borderRadius: '3px 3px 0 0', background: 'var(--salida)',
                      height: `${Math.max(4, (dia.salida / maxBar) * 100)}px`,
                      transition: 'height 0.4s ease',
                      boxShadow: dia.salida > 0 ? '0 0 8px var(--salida)44' : 'none'
                    }}/>
                  </div>
                  <div style={{ fontSize: '0.58rem', color: 'var(--text2)', whiteSpace: 'nowrap' }}>{dia.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '14px', marginTop: '6px' }}>
              {[['var(--entrada)','Entradas'],['var(--salida)','Salidas']].map(([c,l]) => (
                <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: c, boxShadow: `0 0 6px ${c}` }}/>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>{l}</span>
                </div>
              ))}
            </div>
          </GlowCard>

          <GlowCard>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-circle-half-stroke" style={{ color: 'var(--accent)' }}></i> Estado del Inventario
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <DonutChart segments={[
                { value: stats.disponibles, color: '#27ae60' },
                { value: stats.porVencer, color: '#f39c12' },
                { value: stats.vencidos, color: '#e74c3c' },
              ]} size={110} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  ['#27ae60', 'Disponible', stats.disponibles],
                  ['#f39c12', 'Por vencer', stats.porVencer],
                  ['#e74c3c', 'Vencido', stats.vencidos],
                ].map(([color, label, count]) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}88`, flexShrink: 0 }}/>
                    <span style={{ fontSize: '0.73rem', color: 'var(--text2)' }}>{label}</span>
                    <span style={{ fontSize: '0.73rem', fontWeight: 700, color, marginLeft: 'auto', paddingLeft: '8px' }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </GlowCard>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
          <GlowCard>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-ranking-star" style={{ color: '#f39c12' }}></i> Top Productos por Cantidad
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {stats.topProductos.map((p, i) => {
                const pct = Math.round((parseFloat(p.cantidad) / stats.maxCantidad) * 100);
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text2)', width: '85px', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.name || p.nombre}
                    </div>
                    <div style={{ flex: 1, height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ 
                        width: `${pct}%`, height: '100%', borderRadius: '4px',
                        background: `linear-gradient(90deg, ${CAT_COLORS[i % CAT_COLORS.length]}, ${CAT_COLORS[(i+1) % CAT_COLORS.length]})`,
                        boxShadow: `0 0 8px ${CAT_COLORS[i % CAT_COLORS.length]}66`,
                        transition: 'width 0.5s ease'
                      }}/>
                    </div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text2)', width: '55px', whiteSpace: 'nowrap' }}>
                      {p.qty || `${p.cantidad} ${p.unidad}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </GlowCard>

          <GlowCard>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-layer-group" style={{ color: '#9b59b6' }}></i> Distribución por Categoría
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <DonutChart segments={stats.categorias} size={110} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', overflow: 'hidden' }}>
                {stats.categorias.slice(0, 5).map((cat, i) => {
                  const pct = Math.round((cat.value / productos.length) * 100);
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: cat.color, flexShrink: 0, boxShadow: `0 0 5px ${cat.color}88` }}/>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {cat.name}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: cat.color, marginLeft: 'auto', paddingLeft: '6px', fontWeight: 700 }}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </GlowCard>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <GlowCard>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-triangle-exclamation" style={{ color: '#e74c3c' }}></i> Alertas Activas
            </div>
            {alertas.filter(a => a.estado === 'sin_resolver' || a.severity === 'critical').length === 0 ? (
              <div style={{ color: '#27ae60', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <i className="fa-solid fa-circle-check"></i> Sin alertas activas
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                {alertas.filter(a => a.estado === 'sin_resolver' || a.severity === 'critical').slice(0, 5).map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', borderRadius: '8px', background: '#e74c3c11', border: '1px solid #e74c3c22' }}>
                    <i className="fa-solid fa-circle-exclamation" style={{ color: '#e74c3c', fontSize: '0.7rem', flexShrink: 0 }}/>
                    <span style={{ fontSize: '0.73rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {a.title || a.producto_nombre}
                    </span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text2)', marginLeft: 'auto', flexShrink: 0 }}>{a.fecha}</span>
                  </div>
                ))}
              </div>
            )}
          </GlowCard>

          <GlowCard>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <i className="fa-solid fa-users" style={{ color: '#9b59b6' }}></i> Top Comunidades por Beneficiarios
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[...comunidades]
                .filter(c => c.status === 'activo' || c.estado === 'activa')
                .sort((a, b) => {
                  const ba = parseInt(String(a.ben || a.beneficiarios || '0').replace(/,/g,'')) || 0;
                  const bb = parseInt(String(b.ben || b.beneficiarios || '0').replace(/,/g,'')) || 0;
                  return bb - ba;
                })
                .slice(0, 5)
                .map((c, i) => {
                  const benNum = parseInt(String(c.ben || c.beneficiarios || '0').replace(/,/g,'')) || 0;
                  const maxBen = parseInt(String(comunidades[0]?.ben || '5600').replace(/,/g,'')) || 5600;
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text2)', width: '80px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.name || c.nombre}
                      </div>
                      <div style={{ flex: 1, height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${Math.round((benNum / maxBen) * 100)}%`, height: '100%', borderRadius: '4px',
                          background: `linear-gradient(90deg, #9b59b6, #6c3483)`,
                          boxShadow: '0 0 8px #9b59b666'
                        }}/>
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text2)', width: '45px', textAlign: 'right' }}>
                        {benNum.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
            </div>
          </GlowCard>
        </div>
      </div>
    </div>
  );
}

export default AnaliticaView;