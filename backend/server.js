require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { authMiddleware } = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });
}

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Banco de Alimentos API activa',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

app.use('/api/productos', require('./routes/productos'));
app.use('/api/movimientos', require('./routes/movimientos'));
app.use('/api/alertas', require('./routes/alertas'));
app.use('/api/comunidades', require('./routes/comunidades'));
app.use('/api/almacenes', require('./routes/almacenes'));
app.use('/api/distribuciones', require('./routes/distribuciones'));
app.use('/api/openfood', require('./routes/openfood'));
app.use('/api/vision', require('./routes/vision'));

app.use(notFound);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   🏦 BANCO DE ALIMENTOS DE BOLIVIA      ║');
  console.log('║   📊 API REST - Gestión de Almacenes    ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║   🟢 Servidor: http://localhost:${PORT}    ║`);
  console.log(`║   📅 ${new Date().toLocaleString()}         ║`);
  console.log('╚══════════════════════════════════════════╝');
});