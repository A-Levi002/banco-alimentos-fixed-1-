const express = require('express');
const openfoodController = require('../controllers/openfoodController');
const router = express.Router();
router.get('/search', openfoodController.search);
router.get('/barcode/:code', openfoodController.barcode);
module.exports = router;