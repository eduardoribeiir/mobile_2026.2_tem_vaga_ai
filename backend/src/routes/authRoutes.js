import express from 'express';
import autenticar from '../middleware/autenticar.js';
import serializarEscrita from '../middleware/serializarEscrita.js';
import AuthService from '../services/AuthService.js';

const router = express.Router();

function responderErro(res, erro) {
  const statusCode = erro?.statusCode || 500;
  if (statusCode === 500) console.error('Erro na operação de autenticação:', erro);
  const mensagem = statusCode === 500 ? 'Erro interno do servidor.' : erro.message;
  res.status(statusCode).json({ erro: mensagem });
}

router.post('/register', serializarEscrita(async (req, res) => {
  try {
    res.status(201).json(await AuthService.cadastrar(req.body));
  } catch (erro) {
    responderErro(res, erro);
  }
}));

router.post('/login', serializarEscrita(async (req, res) => {
  try {
    res.status(200).json(await AuthService.entrar(req.body));
  } catch (erro) {
    responderErro(res, erro);
  }
}));

router.get('/me', autenticar, (req, res) => {
  res.status(200).json({ usuario: req.usuario });
});

router.patch('/me', serializarEscrita(async (req, res) => {
  try {
    const usuario = await AuthService.atualizarPerfil(req.usuario.id, req.body);
    res.status(200).json({ usuario });
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

router.patch('/password', serializarEscrita(async (req, res) => {
  try {
    await AuthService.alterarSenha(
      req.usuario.id,
      req.body?.senhaAtual,
      req.body?.novaSenha,
      req.token,
    );
    res.status(204).send();
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

router.post('/logout', serializarEscrita(async (req, res) => {
  try {
    await AuthService.sair(req.token);
    res.status(204).send();
  } catch (erro) {
    responderErro(res, erro);
  }
}, autenticar));

export default router;
