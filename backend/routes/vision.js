const express = require('express');
const visionController = require('../controllers/visionController');
const router = express.Router();
router.post('/scan', visionController.scan);
module.exports = router;