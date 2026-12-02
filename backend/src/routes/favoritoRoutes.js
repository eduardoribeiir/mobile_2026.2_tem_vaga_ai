import express from 'express';
import autenticar from '../middleware/autenticar.js';
import serializarEscrita from '../middleware/serializarEscrita.js';
import AnuncioService from '../services/AnuncioService.js';

const router = express.Router();

function responderErro(res, erro) {
  const status = erro?.statusCode || 500;
  if (status === 500) console.error('Erro na operação de favoritos:', erro);
  res.status(status).json({ erro: status === 500 ? 'Erro interno do servidor.' : erro.message });
}

router.get('/', autenticar, async (req, res) => {
  try {
    res.json(await AnuncioService.listarFavoritos(req.usuario.id));
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.put('/:id', serializarEscrita(async (req, res) => {
  try {
    res.json(await AnuncioService.salvarFavorito(req.params.id, req.usuario.id));
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

router.delete('/:id', serializarEscrita(async (req, res) => {
  try {
    await AnuncioService.removerFavorito(req.params.id, req.usuario.id);
    res.status(204).send();
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

export default router;
