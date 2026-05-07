const express = require('express');
const distribucionesController = require('../controllers/distribucionesController');

const router = express.Router();

router.get('/', distribucionesController.getAll);
router.post('/', distribucionesController.create);
router.get('/comunidad/:comunidad_id', distribucionesController.getByComunidad);

module.exports = router;