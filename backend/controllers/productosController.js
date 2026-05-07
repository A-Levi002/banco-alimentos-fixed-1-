const pool = require('../config/database');

// Función para generar alerta según fecha de vencimiento
function generarAlertaPorVencimiento(client, productoId, fechaVencimiento) {
  if (!fechaVencimiento) return;

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const vence = new Date(fechaVencimiento);
  vence.setHours(0, 0, 0, 0);
  
  const diffDias = Math.ceil((vence - hoy) / (1000 * 60 * 60 * 24));

  let tipo = null;
  let descripcion = null;

  if (diffDias < 0) {
    tipo = 'vencimiento';
    descripcion = `Producto vencido hace ${Math.abs(diffDias)} días. Requiere acción inmediata.`;
  } else if (diffDias <= 3) {
    tipo = 'vencimiento';
    descripcion = `Producto vence en ${diffDias} días. ¡Priorizar distribución urgente!`;
  } else if (diffDias <= 7) {
    tipo = 'vencimiento';
    descripcion = `Producto vence en ${diffDias} días. Planificar distribución esta semana.`;
  } else if (diffDias <= 30) {
    tipo = 'vencimiento';
    descripcion = `Producto vence en ${diffDias} días. Monitorear stock.`;
  }

  if (tipo && descripcion) {
    return client.query(
      `INSERT INTO alertas (producto_id, tipo, descripcion, estado, fecha_creacion)
       VALUES ($1, $2, $3, 'sin_resolver', NOW())`,
      [productoId, tipo, descripcion]
    );
  }
}

const productosController = {
  getAll: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT id, categoria, nombre, cantidad, unidad, 
               fecha_vencimiento, estado, precio_unitario, 
               proveedor, descripcion,
               imagen_url, informacion_nutricional, vida_util_dias,
               origen, temperatura_conservacion, humedad_conservacion,
               ultima_auditoria, proxima_auditoria, color_hex,
               almacen_id, created_at
        FROM productos
        ORDER BY nombre ASC
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener productos' });
    }
  },

  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        'SELECT * FROM productos WHERE id = $1',
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Producto no encontrado' });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener producto' });
    }
  },

  create: async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const { 
        categoria, nombre, cantidad, unidad, fecha_vencimiento, 
        proveedor, descripcion, precio_unitario,
        imagen_url, informacion_nutricional, vida_util_dias,
        origen, temperatura_conservacion, humedad_conservacion,
        ultima_auditoria, proxima_auditoria, color_hex
      } = req.body;

      // Asignar almacén según categoría
      const almacenMap = {
        'Lácteos': 1,
        'Conservas': 2,
        'Aceites': 2,
        'Cereales': 3,
        'Legumbres': 3,
        'Endulzantes': 3,
        'Condimentos': 3,
        'Granos': 3
      };
      const almacen_id = almacenMap[categoria] || 3;

      // Determinar estado según fecha de vencimiento
      let estado = 'disponible';
      if (fecha_vencimiento) {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const vence = new Date(fecha_vencimiento);
        vence.setHours(0, 0, 0, 0);
        const diffDias = Math.ceil((vence - hoy) / (1000 * 60 * 60 * 24));
        
        if (diffDias < 0) estado = 'vencido';
        else if (diffDias <= 7) estado = 'por_vencer';
        else estado = 'disponible';
      }

      const resultado = await client.query(`
        INSERT INTO productos (
          categoria, nombre, cantidad, unidad, fecha_vencimiento, estado,
          proveedor, descripcion, precio_unitario,
          imagen_url, informacion_nutricional, vida_util_dias,
          origen, temperatura_conservacion, humedad_conservacion,
          ultima_auditoria, proxima_auditoria, color_hex, almacen_id
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
        RETURNING *
      `, [categoria, nombre, cantidad, unidad, fecha_vencimiento, estado,
          proveedor, descripcion, precio_unitario,
          imagen_url, informacion_nutricional, vida_util_dias,
          origen, temperatura_conservacion, humedad_conservacion,
          ultima_auditoria, proxima_auditoria, color_hex || '#c0392b', almacen_id]);

      const nuevoProducto = resultado.rows[0];

      // Generar alerta automática según fecha de vencimiento
      await generarAlertaPorVencimiento(client, nuevoProducto.id, fecha_vencimiento);

      // Recalcular ocupación de almacenes
      const prodResult = await client.query('SELECT cantidad FROM productos');
      const totalStock = prodResult.rows.reduce((sum, p) => sum + (parseFloat(p.cantidad) || 0), 0);
      const almResult = await client.query('SELECT id, capacidad_m3 FROM almacenes ORDER BY id');
      const capacidadTotal = almResult.rows.reduce((sum, a) => sum + (parseFloat(a.capacidad_m3) || 0), 0);

      for (const alm of almResult.rows) {
        const cap = parseFloat(alm.capacidad_m3) || 1;
        const prop = capacidadTotal > 0 ? cap / capacidadTotal : 1 / almResult.rows.length;
        const ocup = Math.min(95, Math.max(5, Math.round((totalStock * prop / cap) * 100)));
        await client.query(
          `UPDATE almacenes SET ocupacion_porcentaje = $1, ultima_actualizacion = NOW(), updated_at = NOW() WHERE id = $2`,
          [ocup, alm.id]
        );
      }

      await client.query('COMMIT');
      res.status(201).json(resultado.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(err);
      res.status(500).json({ error: 'Error al crear producto' });
    } finally {
      client.release();
    }
  },

  update: async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const { id } = req.params;
      const campos = req.body;
      
      if (Object.keys(campos).length === 0) {
        return res.status(400).json({ error: 'No hay campos para actualizar' });
      }

      // Si cambia la categoría, actualizar almacen_id
      if (campos.categoria) {
        const almacenMap = {
          'Lácteos': 1,
          'Conservas': 2,
          'Aceites': 2,
          'Cereales': 3,
          'Legumbres': 3,
          'Endulzantes': 3,
          'Condimentos': 3,
          'Granos': 3
        };
        campos.almacen_id = almacenMap[campos.categoria] || 3;
      }

      // Si cambia fecha_vencimiento, actualizar estado automáticamente
      if (campos.fecha_vencimiento) {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const vence = new Date(campos.fecha_vencimiento);
        vence.setHours(0, 0, 0, 0);
        const diffDias = Math.ceil((vence - hoy) / (1000 * 60 * 60 * 24));
        
        if (diffDias < 0) campos.estado = 'vencido';
        else if (diffDias <= 7) campos.estado = 'por_vencer';
        else campos.estado = 'disponible';

        // Eliminar alertas anteriores de este producto
        await client.query(
          `DELETE FROM alertas WHERE producto_id = $1 AND estado = 'sin_resolver'`,
          [id]
        );

        // Generar nueva alerta según fecha
        await generarAlertaPorVencimiento(client, id, campos.fecha_vencimiento);
      }

      const setClauses = [];
      const values = [];
      let paramIndex = 1;

      const camposPermitidos = [
        'categoria', 'nombre', 'cantidad', 'unidad', 'fecha_vencimiento',
        'estado', 'precio_unitario', 'proveedor', 'descripcion',
        'imagen_url', 'informacion_nutricional', 'vida_util_dias',
        'origen', 'temperatura_conservacion', 'humedad_conservacion',
        'ultima_auditoria', 'proxima_auditoria', 'color_hex', 'almacen_id'
      ];

      camposPermitidos.forEach(campo => {
        if (campos[campo] !== undefined) {
          setClauses.push(`${campo} = $${paramIndex}`);
          values.push(campos[campo]);
          paramIndex++;
        }
      });

      setClauses.push(`updated_at = NOW()`);
      values.push(id);

      const query = `
        UPDATE productos 
        SET ${setClauses.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `;

      const resultado = await client.query(query, values);
      
      if (resultado.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Producto no encontrado' });
      }

      // Recalcular ocupación
      const prodResult = await client.query('SELECT cantidad FROM productos');
      const totalStock = prodResult.rows.reduce((sum, p) => sum + (parseFloat(p.cantidad) || 0), 0);
      const almResult = await client.query('SELECT id, capacidad_m3 FROM almacenes ORDER BY id');
      const capacidadTotal = almResult.rows.reduce((sum, a) => sum + (parseFloat(a.capacidad_m3) || 0), 0);

      for (const alm of almResult.rows) {
        const cap = parseFloat(alm.capacidad_m3) || 1;
        const prop = capacidadTotal > 0 ? cap / capacidadTotal : 1 / almResult.rows.length;
        const ocup = Math.min(95, Math.max(5, Math.round((totalStock * prop / cap) * 100)));
        await client.query(
          `UPDATE almacenes SET ocupacion_porcentaje = $1, ultima_actualizacion = NOW(), updated_at = NOW() WHERE id = $2`,
          [ocup, alm.id]
        );
      }

      await client.query('COMMIT');
      res.json(resultado.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error al actualizar:', err);
      res.status(500).json({ error: 'Error al actualizar producto' });
    } finally {
      client.release();
    }
  },

  delete: async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const { id } = req.params;

      // Eliminar alertas asociadas
      await client.query('DELETE FROM alertas WHERE producto_id = $1', [id]);

      const resultado = await client.query('DELETE FROM productos WHERE id = $1 RETURNING *', [id]);
      
      if (resultado.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Producto no encontrado' });
      }

      // Recalcular ocupación
      const prodResult = await client.query('SELECT cantidad FROM productos');
      const totalStock = prodResult.rows.reduce((sum, p) => sum + (parseFloat(p.cantidad) || 0), 0);
      const almResult = await client.query('SELECT id, capacidad_m3 FROM almacenes ORDER BY id');
      const capacidadTotal = almResult.rows.reduce((sum, a) => sum + (parseFloat(a.capacidad_m3) || 0), 0);

      for (const alm of almResult.rows) {
        const cap = parseFloat(alm.capacidad_m3) || 1;
        const prop = capacidadTotal > 0 ? cap / capacidadTotal : 1 / almResult.rows.length;
        const ocup = Math.min(95, Math.max(5, Math.round((totalStock * prop / cap) * 100)));
        await client.query(
          `UPDATE almacenes SET ocupacion_porcentaje = $1, ultima_actualizacion = NOW(), updated_at = NOW() WHERE id = $2`,
          [ocup, alm.id]
        );
      }

      await client.query('COMMIT');
      res.json({ message: 'Producto eliminado' });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(err);
      res.status(500).json({ error: 'Error al eliminar producto' });
    } finally {
      client.release();
    }
  },
};

module.exports = productosController;