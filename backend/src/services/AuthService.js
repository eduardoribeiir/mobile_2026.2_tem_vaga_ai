import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import { lerDb, salvarDb } from '../data/database.js';
import { gerarProximoId } from '../utils/gerarId.js';

const scrypt = promisify(scryptCallback);
const SESSAO_DURACAO_MS = 30 * 24 * 60 * 60 * 1000;

function criarErro(mensagem, statusCode) {
  const erro = new Error(mensagem);
  erro.statusCode = statusCode;
  return erro;
}

function usuarioPublico(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    ...(usuario.telefone ? { telefone: usuario.telefone } : {}),
  };
}

function validarSenha(senha) {
  if (typeof senha !== 'string' || senha.length < 8 || !/[A-Z]/.test(senha) || !/\d/.test(senha)) {
    throw criarErro('A senha deve ter ao menos 8 caracteres, uma letra maiúscula e um número.', 400);
  }
}

async function criarHashSenha(senha) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(senha, salt, 64);
  return `scrypt$${salt}$${hash.toString('hex')}`;
}

async function verificarSenha(senha, passwordHash) {
  if (typeof senha !== 'string' || typeof passwordHash !== 'string') return false;
  const [algoritmo, salt, hashHex, extra] = passwordHash.split('$');
  if (algoritmo !== 'scrypt' || !/^[a-f0-9]{32}$/i.test(salt ?? '') ||
      !/^[a-f0-9]{128}$/i.test(hashHex ?? '') || extra !== undefined) return false;

  const hashArmazenado = Buffer.from(hashHex, 'hex');
  const hashRecebido = await scrypt(senha, salt, hashArmazenado.length);
  return hashArmazenado.length === hashRecebido.length && timingSafeEqual(hashArmazenado, hashRecebido);
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function criarSessao(db, usuario) {
  const token = randomBytes(32).toString('hex');
  db.sessoes.push({
    id: randomUUID(),
    usuarioId: usuario.id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + SESSAO_DURACAO_MS).toISOString(),
  });
  return token;
}

function validarEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validarTelefone(telefone) {
  const numero = typeof telefone === 'string' ? telefone.replace(/\D/g, '') : '';
  if (!/^\d{10,11}$/.test(numero)) {
    throw criarErro('Informe um telefone com DDD e 10 ou 11 dígitos.', 400);
  }
  return numero;
}

class AuthService {
  async cadastrar(dados) {
    const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';
    const email = typeof dados?.email === 'string' ? dados.email.trim().toLowerCase() : '';
    const senha = dados?.senha;

    if (nome.length < 3) throw criarErro('Informe seu nome completo.', 400);
    if (!validarEmail(email)) throw criarErro('Informe um e-mail válido.', 400);
    validarSenha(senha);
    const telefone = validarTelefone(dados?.telefone);

    const db = await lerDb();
    if (db.usuarios.some((usuario) => usuario.email === email)) {
      throw criarErro('Já existe uma conta com este e-mail.', 409);
    }

    const usuario = {
      id: gerarProximoId(db, 'usuarios'),
      nome,
      email,
      telefone,
      passwordHash: await criarHashSenha(senha),
    };
    db.usuarios.push(usuario);
    const token = criarSessao(db, usuario);
    await salvarDb(db);

    return { usuario: usuarioPublico(usuario), token };
  }

  async entrar(dados) {
    const email = typeof dados?.email === 'string' ? dados.email.trim().toLowerCase() : '';
    const senha = dados?.senha;
    if (!validarEmail(email) || typeof senha !== 'string' || !senha) {
      throw criarErro('E-mail ou senha inválidos.', 401);
    }

    const db = await lerDb();
    const usuario = db.usuarios.find((item) => item.email === email);
    if (!usuario || !(await verificarSenha(senha, usuario.passwordHash))) {
      throw criarErro('E-mail ou senha inválidos.', 401);
    }

    db.sessoes = db.sessoes.filter((sessao) => Date.parse(sessao.expiresAt) > Date.now());
    const token = criarSessao(db, usuario);
    await salvarDb(db);

    return { usuario: usuarioPublico(usuario), token };
  }

  async buscarUsuarioPorToken(token) {
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/i.test(token)) return null;

    const db = await lerDb();
    const tokenHash = hashToken(token);
    const sessao = db.sessoes.find(
      (item) => item.tokenHash === tokenHash && Date.parse(item.expiresAt) > Date.now(),
    );
    if (!sessao) return null;

    const usuario = db.usuarios.find((item) => item.id === sessao.usuarioId);
    return usuario ? usuarioPublico(usuario) : null;
  }

  async atualizarPerfil(usuarioId, dados) {
    const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';
    const email = typeof dados?.email === 'string' ? dados.email.trim().toLowerCase() : '';
    const telefone = validarTelefone(dados?.telefone);

    if (nome.length < 3) throw criarErro('Informe seu nome completo.', 400);
    if (!validarEmail(email)) throw criarErro('Informe um e-mail válido.', 400);

    const db = await lerDb();
    const usuario = db.usuarios.find((item) => item.id === usuarioId);
    if (!usuario) throw criarErro('Conta não encontrada.', 404);
    if (db.usuarios.some((item) => item.id !== usuarioId && item.email === email)) {
      throw criarErro('Já existe uma conta com este e-mail.', 409);
    }

    usuario.nome = nome;
    usuario.email = email;
    usuario.telefone = telefone;
    await salvarDb(db);
    return usuarioPublico(usuario);
  }

  async alterarSenha(usuarioId, senhaAtual, novaSenha, tokenAtual) {
    validarSenha(novaSenha);
    if (typeof senhaAtual !== 'string' || !senhaAtual) {
      throw criarErro('A senha atual está incorreta.', 401);
    }
    const db = await lerDb();
    const usuario = db.usuarios.find((item) => item.id === usuarioId);
    if (!usuario || !(await verificarSenha(senhaAtual, usuario.passwordHash))) {
      throw criarErro('A senha atual está incorreta.', 401);
    }

    usuario.passwordHash = await criarHashSenha(novaSenha);
    const tokenHashAtual = hashToken(tokenAtual);
    db.sessoes = db.sessoes.filter(
      (sessao) => sessao.usuarioId !== usuarioId || sessao.tokenHash === tokenHashAtual,
    );
    await salvarDb(db);
  }

  async sair(token) {
    const tokenHash = hashToken(token);
    const db = await lerDb();
    db.sessoes = db.sessoes.filter((sessao) => sessao.tokenHash !== tokenHash);
    await salvarDb(db);
  }
}

export default new AuthService();
