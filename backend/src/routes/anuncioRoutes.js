import express from 'express';
import autenticar from '../middleware/autenticar.js';
import serializarEscrita from '../middleware/serializarEscrita.js';
import AnuncioService from '../services/AnuncioService.js';

const router = express.Router();

function responderErro(res, erro) {
  const statusCode = erro?.statusCode || 500;
  if (statusCode === 500) console.error('Erro na operação de anúncio:', erro);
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

router.get('/mine', autenticar, async (req, res) => {
  try {
    const anuncios = await AnuncioService.listarAnunciosDoUsuario(req.usuario.id);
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

router.post('/', serializarEscrita(async (req, res) => {
  try {
    const anuncio = await AnuncioService.cadastrarAnuncio(req.body, req.usuario.id);
    res.status(201).json(anuncio);
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

router.put('/:id', serializarEscrita(async (req, res) => {
  try {
    const anuncio = await AnuncioService.atualizarAnuncio(
      req.params.id,
      req.body,
      req.usuario.id,
    );
    res.status(200).json(anuncio);
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

router.patch('/:id/status', serializarEscrita(async (req, res) => {
  try {
    const anuncio = await AnuncioService.atualizarStatusAnuncio(
      req.params.id,
      req.body?.status,
      req.usuario.id,
    );
    res.status(200).json(anuncio);
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

router.delete('/:id', serializarEscrita(async (req, res) => {
  try {
    await AnuncioService.removerAnuncio(req.params.id, req.usuario.id);
    res.status(204).send();
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

export default router;
