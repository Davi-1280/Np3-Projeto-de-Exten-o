const express = require('express');
const parametroController = require('../controllers/parametroController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
router.get('/', asyncHandler(parametroController.listar));

module.exports = router;
