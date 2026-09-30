import express from 'express';
import CategoriaService from '../services/CategoriaService.js';

const router = express.Router();

function responderErro(res, erro) {
  const statusCode = erro?.statusCode || 500;
  const mensagem = statusCode === 500 ? 'Erro interno do servidor.' : erro.message;
  res.status(statusCode).json({ erro: mensagem });
}

router.get('/', async (req, res) => {
  try {
    const categorias = await CategoriaService.listarCategorias();
    res.status(200).json(categorias);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const categoria = await CategoriaService.buscarCategoriaPorId(req.params.id);
    res.status(200).json(categoria);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.post('/', async (req, res) => {
  try {
    const categoria = await CategoriaService.cadastrarCategoria(req.body);
    res.status(201).json(categoria);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.put('/:id', async (req, res) => {
  try {
    const categoria = await CategoriaService.atualizarCategoria(req.params.id, req.body);
    res.status(200).json(categoria);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await CategoriaService.removerCategoria(req.params.id);
    res.status(204).send();
  } catch (erro) {
    responderErro(res, erro);
  }
});

export default router;
