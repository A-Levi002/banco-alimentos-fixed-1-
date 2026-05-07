const pool = require('../config/database');

const movimientosController = {
  getAll: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT m.id, m.producto_id, m.tipo, m.cantidad, m.unidad, m.motivo, 
               m.fecha_movimiento, m.created_at, m.almacen_id,
               p.nombre AS producto_nombre,
               p.almacen_id AS producto_almacen_id
        FROM movimientos m
        JOIN productos p ON m.producto_id = p.id
        ORDER BY m.fecha_movimiento DESC
        LIMIT 100
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener movimientos' });
    }
  },

  create: async (req, res) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { producto_id, tipo, cantidad, unidad, motivo } = req.body;

      // Obtener el almacen_id del producto para asociarlo al movimiento
      const prodResult = await client.query(
        'SELECT almacen_id FROM productos WHERE id = $1',
        [producto_id]
      );
      const almacen_id = prodResult.rows[0]?.almacen_id || null;

      // Insertar movimiento con almacen_id
      const movResult = await client.query(`
        INSERT INTO movimientos (producto_id, tipo, cantidad, unidad, motivo, fecha_movimiento, almacen_id)
        VALUES ($1, $2, $3, $4, $5, NOW(), $6)
        RETURNING *
      `, [producto_id, tipo, cantidad, unidad, motivo, almacen_id]);

      // Actualizar cantidad del producto
      const delta = tipo === 'entrada' ? cantidad : -cantidad;
      await client.query(`
        UPDATE productos 
        SET cantidad = GREATEST(0, cantidad + $1), updated_at = NOW()
        WHERE id = $2
      `, [delta, producto_id]);

      // ── Recalcular ocupacion_porcentaje POR ALMACÉN usando almacen_id real ──
      const almacenesResult = await client.query(
        'SELECT id, capacidad_m3 FROM almacenes ORDER BY id'
      );

      for (const almacen of almacenesResult.rows) {
        // Suma de cantidad de productos que pertenecen a este almacén
        const stockResult = await client.query(`
          SELECT COALESCE(SUM(cantidad), 0) AS total_stock,
                 COUNT(*) AS total_productos
          FROM productos
          WHERE almacen_id = $1
        `, [almacen.id]);

        const totalStock    = parseFloat(stockResult.rows[0].total_stock) || 0;
        const totalProductos = parseInt(stockResult.rows[0].total_productos) || 0;
        const capacidad_m3  = parseFloat(almacen.capacidad_m3) || 100;

        // Ocupación = (stock_kg / capacidad_kg_referencia) * 100
        // Usamos capacidad_m3 * 200 como referencia de kg máximos por m³
        const capacidadRefKg  = capacidad_m3 * 200;
        const ocupacionCalc   = Math.min(98, Math.max(2,
          Math.round((totalStock / capacidadRefKg) * 100)
        ));

        // Si no hay productos asignados a este almacén, dejar en 0
        const ocupacionFinal = totalProductos === 0 ? 0 : ocupacionCalc;

        await client.query(`
          UPDATE almacenes 
          SET ocupacion_porcentaje = $1,
              ultima_actualizacion = NOW(),
              updated_at = NOW()
          WHERE id = $2
        `, [ocupacionFinal, almacen.id]);
      }

      await client.query('COMMIT');
      res.status(201).json(movResult.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(err);
      res.status(500).json({ error: 'Error al crear movimiento' });
    } finally {
      client.release();
    }
  },

  getByProduct: async (req, res) => {
    try {
      const { producto_id } = req.params;
      const result = await pool.query(`
        SELECT m.*, p.nombre AS producto_nombre
        FROM movimientos m
        JOIN productos p ON m.producto_id = p.id
        WHERE m.producto_id = $1 
        ORDER BY m.fecha_movimiento DESC
      `, [producto_id]);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener movimientos del producto' });
    }
  },

  getStats: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT 
          tipo,
          COUNT(*) as cantidad,
          SUM(CAST(cantidad AS FLOAT)) as total
        FROM movimientos
        WHERE fecha_movimiento >= NOW() - INTERVAL '30 days'
        GROUP BY tipo
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
  },
};

module.exports = movimientosController;