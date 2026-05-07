const express = require('express');
const alertasController = require('../controllers/alertasController');

const router = express.Router();

router.get('/', alertasController.getAll);
router.get('/unresolved', alertasController.getUnresolved);
router.post('/', alertasController.create);
router.put('/:id/resolver', alertasController.resolve);
router.get('/tipo/:tipo', alertasController.getByType);
router.post('/verificar-vencidos', alertasController.verificarVencidos);

module.exports = router;
