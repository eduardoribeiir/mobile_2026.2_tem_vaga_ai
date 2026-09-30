import express from 'express';
import AnuncioService from '../services/AnuncioService.js';

const router = express.Router();

function responderErro(res, erro) {
  const statusCode = erro?.statusCode || 500;
  const mensagem = statusCode === 500 ? 'Erro interno do servidor.' : erro.message;
  res.status(statusCode).json({ erro: mensagem });
}

router.get('/', async (req, res) => {
  try {
    const anuncios = await AnuncioService.listarAnuncios(req.query.categoriaId);
    res.status(200).json(anuncios);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const anuncio = await AnuncioService.buscarAnuncioPorId(req.params.id);
    res.status(200).json(anuncio);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.post('/', async (req, res) => {
  try {
    const anuncio = await AnuncioService.cadastrarAnuncio(req.body);
    res.status(201).json(anuncio);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.put('/:id', async (req, res) => {
  try {
    const anuncio = await AnuncioService.atualizarAnuncio(req.params.id, req.body);
    res.status(200).json(anuncio);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const anuncio = await AnuncioService.atualizarStatusAnuncio(req.params.id, req.body?.status);
    res.status(200).json(anuncio);
  } catch (erro) {
    responderErro(res, erro);
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await AnuncioService.removerAnuncio(req.params.id);
    res.status(204).send();
  } catch (erro) {
    responderErro(res, erro);
  }
});

export default router;
