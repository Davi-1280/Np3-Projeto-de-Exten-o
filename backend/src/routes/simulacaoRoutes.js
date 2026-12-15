const express = require('express');
const simulacaoController = require('../controllers/simulacaoController');
const authMiddleware = require('../middlewares/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authMiddleware);

router.post('/', asyncHandler(simulacaoController.criar));
router.get('/', asyncHandler(simulacaoController.listar));
router.get('/:id', asyncHandler(simulacaoController.buscarPorId));
router.delete('/:id', asyncHandler(simulacaoController.remover));

module.exports = router;
