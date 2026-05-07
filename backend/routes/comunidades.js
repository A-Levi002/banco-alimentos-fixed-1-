const express = require('express');
const comunidadesController = require('../controllers/comunidadesController');

const router = express.Router();

router.get('/', comunidadesController.getAll);
router.post('/', comunidadesController.create);
router.get('/estado/:estado', comunidadesController.getByStatus);
router.get('/stats/distribucion', comunidadesController.getDistributionStats);

module.exports = router;
