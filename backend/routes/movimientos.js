const express = require('express');
const movimientosController = require('../controllers/movimientosController');

const router = express.Router();

router.get('/', movimientosController.getAll);
router.post('/', movimientosController.create);
router.get('/producto/:producto_id', movimientosController.getByProduct);
router.get('/stats/resumen', movimientosController.getStats);

module.exports = router;
