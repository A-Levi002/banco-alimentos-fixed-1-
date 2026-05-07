const pool = require('../config/database');

const comunidadesController = {
  getAll: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT id, nombre, departamento, region, beneficiarios, 
               frecuencia_distribucion, contacto, estado,
               latitud, longitud, ultima_entrega, total_recibido_kg,
               descripcion, created_at
        FROM comunidades
        ORDER BY nombre ASC
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener comunidades' });
    }
  },

  create: async (req, res) => {
    try {
      const { nombre, departamento, region, beneficiarios, frecuencia_distribucion, contacto, descripcion, latitud, longitud } = req.body;
      const resultado = await pool.query(`
        INSERT INTO comunidades (nombre, departamento, region, beneficiarios, frecuencia_distribucion, contacto, descripcion, latitud, longitud, estado)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'activa')
        RETURNING *
      `, [nombre, departamento, region, beneficiarios, frecuencia_distribucion, contacto, descripcion, latitud, longitud]);
      res.status(201).json(resultado.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al crear comunidad' });
    }
  },

  getByStatus: async (req, res) => {
    try {
      const { estado } = req.params;
      const result = await pool.query(`
        SELECT * FROM comunidades 
        WHERE estado = $1
        ORDER BY nombre ASC
      `, [estado]);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener comunidades por estado' });
    }
  },

  getDistributionStats: async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT 
          region,
          COUNT(*) as cantidad_comunidades,
          SUM(beneficiarios) as total_beneficiarios
        FROM comunidades
        WHERE estado = 'activa'
        GROUP BY region
        ORDER BY total_beneficiarios DESC
      `);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
  },
};

module.exports = comunidadesController;
