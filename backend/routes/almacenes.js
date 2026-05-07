const express = require('express');
const almacenesController = require('../controllers/almacenesController');

const router = express.Router();

router.get('/', almacenesController.getAll);
router.get('/:id', almacenesController.getById);
router.put('/:id', almacenesController.updateOccupancy);
router.get('/stats/resumen', almacenesController.getStats);

module.exports = router;
