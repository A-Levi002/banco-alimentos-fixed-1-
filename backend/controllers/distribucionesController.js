const pool = require('../config/database');

const distribucionesController = {
  // Crear distribución + actualizar comunidad + actualizar stock + actualizar almacenes
  create: async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { comunidad_id, producto_id, cantidad, unidad, observaciones } = req.body;

      // 1. Insertar en distribuciones
      const distResult = await client.query(`
        INSERT INTO distribuciones (comunidad_id, producto_id, cantidad, unidad, observaciones, fecha_distribucion)
        VALUES ($1, $2, $3, $4, $5, NOW())
        RETURNING *
      `, [comunidad_id, producto_id, cantidad, unidad, observaciones]);

      // 2. Actualizar total_recibido_kg y ultima_entrega de la comunidad
      await client.query(`
        UPDATE comunidades 
        SET total_recibido_kg = COALESCE(total_recibido_kg, 0) + $1,
            ultima_entrega = NOW(),
            updated_at = NOW()
        WHERE id = $2
      `, [cantidad, comunidad_id]);

      // 3. Insertar movimiento de salida
      await client.query(`
        INSERT INTO movimientos (producto_id, tipo, cantidad, unidad, motivo, fecha_movimiento)
        VALUES ($1, 'salida', $2, $3, $4, NOW())
      `, [producto_id, cantidad, unidad, `Distribución a comunidad #${comunidad_id} - ${observaciones || ''}`]);

      // 4. Actualizar stock del producto
      await client.query(`
        UPDATE productos 
        SET cantidad = GREATEST(0, cantidad - $1), updated_at = NOW()
        WHERE id = $2
      `, [cantidad, producto_id]);

      // 5. Recalcular ocupación de almacenes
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
      res.status(201).json(distResult.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error al crear distribución:', err);
      res.status(500).json({ error: 'Error al crear distribución' });
    } finally {
      client.release();
    }
  },

  // Obtener todas las distribuciones
  getAll: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT d.*, c.nombre as comunidad_nombre, p.nombre as producto_nombre
        FROM distribuciones d
        JOIN comunidades c ON d.comunidad_id = c.id
        JOIN productos p ON d.producto_id = p.id
        ORDER BY d.fecha_distribucion DESC
        LIMIT 100
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener distribuciones' });
    }
  },

  // Obtener distribuciones por comunidad
  getByComunidad: async (req, res) => {
    try {
      const { comunidad_id } = req.params;
      const result = await pool.query(`
        SELECT d.*, p.nombre as producto_nombre
        FROM distribuciones d
        JOIN productos p ON d.producto_id = p.id
        WHERE d.comunidad_id = $1
        ORDER BY d.fecha_distribucion DESC
      `, [comunidad_id]);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener distribuciones' });
    }
  }
};

module.exports = distribucionesController;