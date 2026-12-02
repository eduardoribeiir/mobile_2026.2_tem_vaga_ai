import AuthService from '../services/AuthService.js';

export default async function autenticar(req, res, next) {
  const autorizacao = req.get('authorization') ?? '';
  const correspondencia = autorizacao.match(/^Bearer ([a-f0-9]{64})$/i);
  if (!correspondencia) {
    return res.status(401).json({ erro: 'Autenticação necessária.' });
  }

  try {
    const usuario = await AuthService.buscarUsuarioPorToken(correspondencia[1]);
    if (!usuario) return res.status(401).json({ erro: 'Sessão inválida ou expirada.' });
    req.usuario = usuario;
    req.token = correspondencia[1];
    return next();
  } catch (erro) {
    return next(erro);
  }
}
