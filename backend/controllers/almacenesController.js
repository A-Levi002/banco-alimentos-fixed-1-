const pool = require('../config/database');

const almacenesController = {
  getAll: async (req, res) => {
    try {
      // JOIN con productos para traer conteo y stock real por almacén
      const result = await pool.query(`
        SELECT 
          a.id,
          a.nombre,
          a.tipo,
          a.capacidad_m3,
          a.ocupacion_porcentaje,
          a.temperatura,
          a.humedad,
          a.encargado,
          a.estado,
          a.created_at,
          COUNT(p.id)              AS total_productos,
          COALESCE(SUM(p.cantidad), 0) AS total_stock_kg
        FROM almacenes a
        LEFT JOIN productos p ON p.almacen_id = a.id
        GROUP BY a.id, a.nombre, a.tipo, a.capacidad_m3, a.ocupacion_porcentaje,
                 a.temperatura, a.humedad, a.encargado, a.estado, a.created_at
        ORDER BY a.nombre ASC
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener almacenes' });
    }
  },

  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const result = await pool.query(`
        SELECT 
          a.*,
          COUNT(p.id)              AS total_productos,
          COALESCE(SUM(p.cantidad), 0) AS total_stock_kg
        FROM almacenes a
        LEFT JOIN productos p ON p.almacen_id = a.id
        WHERE a.id = $1
        GROUP BY a.id
      `, [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Almacén no encontrado' });
      }
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener almacén' });
    }
  },

  updateOccupancy: async (req, res) => {
    try {
      const { id } = req.params;
      const { ocupacion_porcentaje, temperatura, humedad } = req.body;
      const resultado = await pool.query(`
        UPDATE almacenes 
        SET ocupacion_porcentaje = $1,
            temperatura          = $2,
            humedad              = $3,
            ultima_actualizacion = NOW()
        WHERE id = $4
        RETURNING *
      `, [ocupacion_porcentaje, temperatura, humedad, id]);
      if (resultado.rows.length === 0) {
        return res.status(404).json({ error: 'Almacén no encontrado' });
      }
      res.json(resultado.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al actualizar almacén' });
    }
  },

  getStats: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT 
          COUNT(*)                    AS total_almacenes,
          AVG(ocupacion_porcentaje)   AS ocupacion_promedio,
          SUM(capacidad_m3)           AS capacidad_total
        FROM almacenes
      `);
      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
  },
};

module.exports = almacenesController;