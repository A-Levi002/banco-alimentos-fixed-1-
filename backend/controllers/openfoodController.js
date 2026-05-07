const https = require('https');

function formatNutrients(n) {
  const parts = [];
  if (n['energy-kcal_100g']) parts.push(`Energía: ${n['energy-kcal_100g']}kcal`);
  if (n.proteins_100g) parts.push(`Proteínas: ${n.proteins_100g}g`);
  if (n.fat_100g) parts.push(`Grasas: ${n.fat_100g}g`);
  if (n.carbohydrates_100g) parts.push(`Carbohidratos: ${n.carbohydrates_100g}g`);
  if (n.fiber_100g) parts.push(`Fibra: ${n.fiber_100g}g`);
  return parts.join(', ');
}

const openfoodController = {
  search: async (req, res) => {
    try {
      const { query } = req.query;
      if (!query || query.length < 2) {
        return res.status(400).json({ error: 'Query muy corta' });
      }

      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&json=true&page_size=5&countries_tags=bolivia&lc=es`;

      https.get(url, (response) => {
        let data = '';
        response.on('data', chunk => data += chunk);
        response.on('end', () => {
          try {
            const json = JSON.parse(data);
            
            if (!json.products || json.products.length === 0) {
              const url2 = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&json=true&page_size=5&lc=es`;
              https.get(url2, (response2) => {
                let data2 = '';
                response2.on('data', chunk => data2 += chunk);
                response2.on('end', () => {
                  try {
                    const json2 = JSON.parse(data2);
                    const products = (json2.products || []).slice(0, 5).map(p => ({
                      nombre: p.product_name || 'Sin nombre',
                      marca: p.brands || 'Sin marca',
                      descripcion: p.generic_name || p.product_name || '',
                      imagen_url: p.image_url || p.image_front_url || p.image_small_url || '',
                      categoria: (p.categories_tags || []).join(', '),
                      origen: p.origins || p.countries || '',
                      conservacion: p.storage || '',
                      cantidad: p.quantity || '',
                      nutrientes: p.nutriments ? formatNutrients(p.nutriments) : ''
                    }));
                    res.json({ products });
                  } catch (e) {
                    res.status(500).json({ error: 'Error parseando respuesta' });
                  }
                });
              }).on('error', () => res.status(500).json({ error: 'Error de conexión' }));
              return;
            }

            const products = (json.products || []).slice(0, 5).map(p => ({
              nombre: p.product_name || 'Sin nombre',
              marca: p.brands || 'Sin marca',
              descripcion: p.generic_name || p.product_name || '',
              imagen_url: p.image_url || p.image_front_url || p.image_small_url || '',
              categoria: (p.categories_tags || []).join(', '),
              origen: p.origins || p.countries || '',
              conservacion: p.storage || '',
              cantidad: p.quantity || '',
              nutrientes: p.nutriments ? formatNutrients(p.nutriments) : ''
            }));
            res.json({ products });
          } catch (e) {
            res.status(500).json({ error: 'Error parseando respuesta' });
          }
        });
      }).on('error', (err) => {
        res.status(500).json({ error: 'Error conectando con Open Food Facts' });
      });
    } catch (err) {
      res.status(500).json({ error: 'Error interno' });
    }
  },

  barcode: async (req, res) => {
    try {
      const { code } = req.params;
      if (!code || code.length < 8) {
        return res.status(400).json({ error: 'Código de barras inválido' });
      }

      const url = `https://world.openfoodfacts.org/api/v2/product/${code}.json`;

      https.get(url, (response) => {
        let data = '';
        response.on('data', chunk => data += chunk);
        response.on('end', () => {
          try {
            const json = JSON.parse(data);
            
            if (json.status === 1 && json.product) {
              const p = json.product;
              res.json({
                encontrado: true,
                nombre: p.product_name || '',
                marca: p.brands || '',
                descripcion: p.generic_name || '',
                imagen_url: p.image_url || p.image_front_url || '',
                categoria: (p.categories_tags || []).join(', '),
                origen: p.origins || p.countries || '',
                conservacion: p.storage || '',
                cantidad: p.quantity || '',
                nutrientes: p.nutriments ? formatNutrients(p.nutriments) : ''
              });
            } else {
              res.json({ encontrado: false });
            }
          } catch (e) {
            res.status(500).json({ error: 'Error parseando respuesta' });
          }
        });
      }).on('error', () => {
        res.status(500).json({ error: 'Error conectando con Open Food Facts' });
      });
    } catch (err) {
      res.status(500).json({ error: 'Error interno' });
    }
  }
};

module.exports = openfoodController;