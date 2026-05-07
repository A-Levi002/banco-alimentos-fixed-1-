const express = require('express');
const router = express.Router();
const alertasController = require('../controllers/alertasController');
const { validateAlerta, validateResolucion } = require('../middleware/validators');

router.get('/', alertasController.getAll);

router.get('/unresolved', alertasController.getUnresolved);

router.get('/type/:tipo', alertasController.getByType);

router.post('/', validateAlerta, alertasController.create);

router.put('/:id/resolve', validateResolucion, alertasController.resolve);

module.exports = router;