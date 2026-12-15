const express = require('express');
const profissaoController = require('../controllers/profissaoController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
router.get('/', asyncHandler(profissaoController.listar));

module.exports = router;
