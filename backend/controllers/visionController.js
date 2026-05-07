const https = require('https');

const visionController = {
  scan: async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ error: 'Imagen requerida' });
      }

      const apiKey = process.env.GOOGLE_VISION_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'API key no configurada' });
      }

      const body = JSON.stringify({
        requests: [{
          image: { content: imageBase64.replace(/^data:image\/\w+;base64,/, '') },
          features: [
            { type: 'LABEL_DETECTION', maxResults: 8 },
            { type: 'TEXT_DETECTION', maxResults: 5 },
            { type: 'LOGO_DETECTION', maxResults: 3 }
          ]
        }]
      });

      const options = {
        hostname: 'vision.googleapis.com',
        path: `/v1/images:annotate?key=${apiKey}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body)
        }
      };

      const request = https.request(options, (response) => {
        let data = '';
        response.on('data', chunk => data += chunk);
        response.on('end', () => {
          try {
            const result = JSON.parse(data);
            
            if (result.error) {
              return res.status(500).json({ error: result.error.message });
            }

            const labels = result.responses?.[0]?.labelAnnotations || [];
            const texts = result.responses?.[0]?.textAnnotations || [];
            const logos = result.responses?.[0]?.logoAnnotations || [];

            const detected = [
              ...labels.map(l => l.description),
              ...texts.map(t => t.description?.replace(/\n/g, ' ')),
              ...logos.map(l => l.description)
            ];
            const uniqueDetected = [...new Set(detected.filter(Boolean))].slice(0, 10);

            res.json({
              success: true,
              detected: uniqueDetected,
              bestGuess: uniqueDetected[0] || ''
            });
          } catch (e) {
            res.status(500).json({ error: 'Error procesando respuesta' });
          }
        });
      });

      request.on('error', () => {
        res.status(500).json({ error: 'Error conectando con Google Vision' });
      });

      request.write(body);
      request.end();
    } catch (err) {
      res.status(500).json({ error: 'Error interno' });
    }
  }
};

module.exports = visionController;