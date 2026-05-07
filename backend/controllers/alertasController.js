const pool = require('../config/database');

const alertasController = {
  getAll: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT a.id, a.producto_id, a.tipo, a.descripcion, 
               a.estado, a.resolucion, a.fecha_creacion, a.fecha_resolucion,
               p.nombre as producto_nombre, p.cantidad, p.unidad,
               p.fecha_vencimiento, p.estado as producto_estado,
               p.proveedor
        FROM alertas a
        JOIN productos p ON a.producto_id = p.id
        ORDER BY a.estado ASC, a.fecha_creacion DESC
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener alertas' });
    }
  },

  getUnresolved: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT a.id, a.producto_id, a.tipo, a.descripcion, 
               a.estado, a.resolucion, a.fecha_creacion,
               p.nombre as producto_nombre, p.cantidad, p.unidad,
               p.fecha_vencimiento, p.estado as producto_estado,
               p.proveedor
        FROM alertas a
        JOIN productos p ON a.producto_id = p.id
        WHERE a.estado = 'sin_resolver'
        ORDER BY a.fecha_creacion DESC
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener alertas no resueltas' });
    }
  },

  create: async (req, res) => {
    try {
      const { producto_id, tipo, descripcion } = req.body;
      if (!producto_id || !tipo || !descripcion) {
        return res.status(400).json({ error: 'Faltan campos requeridos' });
      }
      const resultado = await pool.query(`
        INSERT INTO alertas (producto_id, tipo, descripcion, estado)
        VALUES ($1, $2, $3, 'sin_resolver')
        RETURNING *
      `, [producto_id, tipo, descripcion]);
      res.status(201).json(resultado.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al crear alerta' });
    }
  },

  resolve: async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const { id } = req.params;
      const { resolucion, accion } = req.body;

      if (!resolucion || resolucion.trim().length < 10) {
        return res.status(400).json({ 
          error: 'La resolución debe tener al menos 10 caracteres describiendo la acción tomada' 
        });
      }

      const alertaResult = await client.query(
        `SELECT a.*, p.nombre, p.cantidad, p.unidad, p.estado as producto_estado, p.fecha_vencimiento
         FROM alertas a JOIN productos p ON a.producto_id = p.id WHERE a.id = $1`,
        [id]
      );

      if (alertaResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Alerta no encontrada' });
      }

      const alerta = alertaResult.rows[0];

      const resultado = await client.query(`
        UPDATE alertas 
        SET estado = 'resuelta', resolucion = $1, fecha_resolucion = NOW()
        WHERE id = $2
        RETURNING *
      `, [resolucion.trim(), id]);

      if (accion === 'distribuir' && alerta.cantidad > 0) {
        await client.query(`
          INSERT INTO movimientos (producto_id, tipo, cantidad, unidad, motivo, fecha_movimiento)
          VALUES ($1, 'salida', $2, $3, $4, NOW())
        `, [alerta.producto_id, alerta.cantidad, alerta.unidad, 
            `Alerta resuelta: distribución urgente - ${resolucion.trim()}`]);

        await client.query(
          `UPDATE productos SET cantidad = 0, updated_at = NOW() WHERE id = $1`,
          [alerta.producto_id]
        );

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
      }

      if (accion === 'desechar') {
        await client.query(
          `UPDATE productos SET estado = 'vencido', updated_at = NOW() WHERE id = $1`,
          [alerta.producto_id]
        );
      }

      await client.query('COMMIT');
      res.json(resultado.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(err);
      res.status(500).json({ error: 'Error al resolver alerta' });
    } finally {
      client.release();
    }
  },

  getByType: async (req, res) => {
    try {
      const { tipo } = req.params;
      const result = await pool.query(`
        SELECT a.id, a.producto_id, a.tipo, a.descripcion, 
               a.estado, a.resolucion, a.fecha_creacion,
               p.nombre as producto_nombre, p.cantidad, p.unidad,
               p.proveedor
        FROM alertas a
        JOIN productos p ON a.producto_id = p.id
        WHERE a.tipo = $1
        ORDER BY a.fecha_creacion DESC
      `, [tipo]);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener alertas por tipo' });
    }
  },

  verificarVencidos: async (req, res) => {
    try {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);

      await pool.query(`
        UPDATE productos SET estado = 'vencido', updated_at = NOW()
        WHERE fecha_vencimiento < $1 AND estado != 'vencido'
      `, [hoy]);

      await pool.query(`
        UPDATE productos SET estado = 'por_vencer', updated_at = NOW()
        WHERE fecha_vencimiento >= $1 AND fecha_vencimiento <= $2 AND estado = 'disponible'
      `, [hoy, new Date(hoy.getTime() + 7 * 24 * 60 * 60 * 1000)]);

      const vencidos = await pool.query(`
        SELECT id, nombre, fecha_vencimiento FROM productos 
        WHERE estado = 'vencido' 
        AND id NOT IN (SELECT producto_id FROM alertas WHERE estado = 'sin_resolver' AND tipo = 'vencimiento')
      `);

      for (const p of vencidos.rows) {
        const diffDias = Math.ceil((hoy - new Date(p.fecha_vencimiento)) / (1000 * 60 * 60 * 24));
        await pool.query(`
          INSERT INTO alertas (producto_id, tipo, descripcion, estado)
          VALUES ($1, 'vencimiento', $2, 'sin_resolver')
        `, [p.id, `Producto vencido hace ${diffDias} días. Requiere acción inmediata.`]);
      }

      res.json({ 
        message: 'Verificación completada',
        productosActualizados: vencidos.rows.length 
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al verificar vencidos' });
    }
  }
};

module.exports = alertasController;