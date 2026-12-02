import { lerDb, salvarDb } from '../data/database.js';
import { gerarProximoId, preservarSequencia } from '../utils/gerarId.js';

const STATUS_PERMITIDOS = ['published', 'reserved', 'completed', 'cancelled'];
const COMODIDADES_PERMITIDAS = ['Mobiliado', 'Wi-Fi', 'Lavanderia', 'Garagem'];
const REGRAS_PERMITIDAS = [
  'Não fumar',
  'Proibido som após as 21h',
  'Proibido festas',
  'Não são permitidos animais',
  'Manter áreas comuns limpas',
  'Respeitar os horários de silêncio',
  'Não receber visitas sem autorização',
  'Outras regras',
];

function criarErro(mensagem, statusCode) {
  const erro = new Error(mensagem);
  erro.statusCode = statusCode;
  return erro;
}

function numeroInformado(valor) {
  if (typeof valor === 'number' || (typeof valor === 'string' && valor.trim() !== '')) {
    return Number(valor);
  }
  return NaN;
}

function favoritosDoUsuario(db, usuarioId) {
  const usuario = db.usuarios.find((item) => item.id === usuarioId);
  if (!usuario) throw criarErro('Sessão inválida ou expirada.', 401);
  const favoritos = usuario.favoritos === undefined ? [] : usuario.favoritos;
  if (!Array.isArray(favoritos) || !favoritos.every((id) => Number.isSafeInteger(id) && id > 0) ||
      new Set(favoritos).size !== favoritos.length) {
    throw new Error('Lista de favoritos inválida no arquivo de dados.');
  }
  return { usuario, favoritos };
}

function validarIdAnuncio(id) {
  const anuncioId = Number(id);
  if (!Number.isSafeInteger(anuncioId) || anuncioId <= 0) {
    throw criarErro('ID do anúncio inválido.', 400);
  }
  return anuncioId;
}

function anuncioPublico(anuncio, db) {
  const { ownerId, ...dadosPublicos } = anuncio;
  const telefone = db.usuarios.find((usuario) => usuario.id === ownerId)?.telefone;
  return {
    ...dadosPublicos,
    fotos: anuncio.fotos ?? [],
    regras: anuncio.regras ?? [],
    outrasRegras: anuncio.outrasRegras ?? '',
    comodidades: anuncio.comodidades ?? [],
    moradores: anuncio.moradores ?? null,
    ...(telefone ? { telefone } : {}),
  };
}

function validarComodidades(comodidades) {
  if (!Array.isArray(comodidades) ||
      comodidades.some((comodidade) => !COMODIDADES_PERMITIDAS.includes(comodidade)) ||
      new Set(comodidades).size !== comodidades.length) {
    throw criarErro('Selecione comodidades válidas, sem duplicatas.', 400);
  }
  return comodidades;
}

function validarMoradores(valor) {
  if (valor === null) return null;
  const moradores = numeroInformado(valor);
  if (!Number.isSafeInteger(moradores) || moradores < 0) {
    throw criarErro('A quantidade de moradores deve ser um número inteiro maior ou igual a zero.', 400);
  }
  return moradores;
}

function validarRegras(regras) {
  if (!Array.isArray(regras) || regras.some((regra) => !REGRAS_PERMITIDAS.includes(regra)) ||
      new Set(regras).size !== regras.length) {
    throw criarErro('Selecione regras da casa válidas, sem duplicatas.', 400);
  }
  return regras;
}

function validarOutrasRegras(texto) {
  if (typeof texto !== 'string' || texto.length > 1000) {
    throw criarErro('Outras regras devem ter no máximo 1000 caracteres.', 400);
  }
  return texto.trim();
}

function validarFotos(fotos) {
  if (!Array.isArray(fotos) || fotos.length > 3) {
    throw criarErro('Envie até 3 fotos.', 400);
  }
  for (const foto of fotos) {
    const match = typeof foto === 'string' && /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(foto);
    if (!match || match[2].length > 1398104) {
      throw criarErro('Cada foto deve ser JPEG, PNG ou WebP e ter no máximo 1 MB.', 400);
    }
    const bytes = Buffer.from(match[2], 'base64');
    const formatoValido = match[1] === 'jpeg' ? bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
      : match[1] === 'png' ? bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
        : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
    if (bytes.length > 1024 * 1024 || !formatoValido || bytes.toString('base64') !== match[2]) {
      throw criarErro('Foto inválida ou maior que 1 MB.', 400);
    }
  }
  return fotos;
}

class AnuncioService {
  async listarFavoritos(usuarioId) {
    const db = await lerDb();
    const { favoritos } = favoritosDoUsuario(db, usuarioId);
    const ids = new Set(favoritos);
    return db.anuncios.filter((anuncio) => ids.has(anuncio.id)).map((anuncio) => anuncioPublico(anuncio, db));
  }

  async salvarFavorito(id, usuarioId) {
    const anuncioId = validarIdAnuncio(id);
    const db = await lerDb();
    const { usuario, favoritos } = favoritosDoUsuario(db, usuarioId);
    const anuncio = db.anuncios.find((item) => item.id === anuncioId);
    if (!anuncio) throw criarErro('Anúncio não encontrado.', 404);
    if (!favoritos.includes(anuncioId)) {
      usuario.favoritos = [...favoritos, anuncioId];
      await salvarDb(db);
    }
    return anuncioPublico(anuncio, db);
  }

  async removerFavorito(id, usuarioId) {
    const anuncioId = validarIdAnuncio(id);
    const db = await lerDb();
    const { usuario, favoritos } = favoritosDoUsuario(db, usuarioId);
    if (favoritos.includes(anuncioId)) {
      usuario.favoritos = favoritos.filter((item) => item !== anuncioId);
      await salvarDb(db);
    }
  }

  async listarAnuncios(categoriaId) {
    const db = await lerDb();

    if (categoriaId === undefined || categoriaId === null || categoriaId === '') {
      return db.anuncios.map((anuncio) => anuncioPublico(anuncio, db));
    }

    const categoriaFiltro = Number(categoriaId);

    if (!Number.isInteger(categoriaFiltro) || categoriaFiltro <= 0) {
      throw criarErro('categoriaId inválido.', 400);
    }

    return db.anuncios
      .filter((anuncio) => anuncio.categoriaId === categoriaFiltro)
      .map((anuncio) => anuncioPublico(anuncio, db));
  }

  async listarAnunciosDoUsuario(usuarioId) {
    const db = await lerDb();
    return db.anuncios
      .filter((anuncio) => anuncio.ownerId === usuarioId)
      .map((anuncio) => anuncioPublico(anuncio, db));
  }

  async buscarAnuncioPorId(id) {
    const anuncioId = Number(id);

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
      throw criarErro('ID do anúncio inválido.', 400);
    }

    const db = await lerDb();
    const anuncio = db.anuncios.find((item) => item.id === anuncioId);

    if (!anuncio) {
      throw criarErro('Anúncio não encontrado.', 404);
    }

    return anuncioPublico(anuncio, db);
  }

  validarDadosDoAnuncio(dados) {
    const titulo = typeof dados?.titulo === 'string' ? dados.titulo.trim() : '';
    const descricao = typeof dados?.descricao === 'string' ? dados.descricao.trim() : '';
    const localizacao = typeof dados?.localizacao === 'string' ? dados.localizacao.trim() : '';
    const preco = numeroInformado(dados?.preco);
    const quartos = numeroInformado(dados?.quartos);
    const banheiros = numeroInformado(dados?.banheiros);
    const categoriaId = numeroInformado(dados?.categoriaId);
    const status = typeof dados?.status === 'string' ? dados.status.trim() : dados?.status;

    if (!titulo) {
      throw criarErro('Título do anúncio é obrigatório.', 400);
    }

    if (!descricao) {
      throw criarErro('Descrição do anúncio é obrigatória.', 400);
    }

    if (!Number.isFinite(preco) || preco <= 0) {
      throw criarErro('Preço do anúncio deve ser um número maior que zero.', 400);
    }

    if (!localizacao) {
      throw criarErro('Localização do anúncio é obrigatória.', 400);
    }

    if (!Number.isInteger(quartos) || quartos < 0) {
      throw criarErro('Quantidade de quartos deve ser um número inteiro maior ou igual a zero.', 400);
    }

    if (!Number.isInteger(banheiros) || banheiros < 0) {
      throw criarErro('Quantidade de banheiros deve ser um número inteiro maior ou igual a zero.', 400);
    }

    if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
      throw criarErro('categoriaId é obrigatório e deve ser válido.', 400);
    }

    if (status !== undefined && !STATUS_PERMITIDOS.includes(status)) {
      throw criarErro(
        'Status inválido. Valores permitidos: published, reserved, completed, cancelled.',
        400
      );
    }

    return {
      titulo,
      descricao,
      preco,
      localizacao,
      quartos,
      banheiros,
      categoriaId,
      ...(status !== undefined ? { status } : {}),
      ...(dados?.fotos !== undefined ? { fotos: validarFotos(dados.fotos) } : {}),
      ...(dados?.regras !== undefined ? { regras: validarRegras(dados.regras) } : {}),
      ...(dados?.outrasRegras !== undefined ? { outrasRegras: validarOutrasRegras(dados.outrasRegras) } : {}),
      ...(dados?.comodidades !== undefined ? { comodidades: validarComodidades(dados.comodidades) } : {}),
      ...(dados?.moradores !== undefined ? { moradores: validarMoradores(dados.moradores) } : {}),
    };
  }

  async cadastrarAnuncio(dados, usuarioId) {
    const anuncioValido = this.validarDadosDoAnuncio(dados);
    const db = await lerDb();

    const categoriaExiste = db.categorias.some(
      (categoria) => categoria.id === anuncioValido.categoriaId
    );

    if (!categoriaExiste) {
      throw criarErro('Categoria inexistente.', 400);
    }

    const novoAnuncio = {
      id: gerarProximoId(db, 'anuncios'),
      ...anuncioValido,
      status: anuncioValido.status ?? 'published',
      ownerId: usuarioId,
    };

    db.anuncios.push(novoAnuncio);
    await salvarDb(db);

    return anuncioPublico(novoAnuncio, db);
  }

  async atualizarAnuncio(id, dados, usuarioId) {
    const anuncioId = Number(id);

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
      throw criarErro('ID do anúncio inválido.', 400);
    }

    const anuncioAtualizado = this.validarDadosDoAnuncio(dados);
    const db = await lerDb();
    const anuncioIndex = db.anuncios.findIndex((anuncio) => anuncio.id === anuncioId);

    if (anuncioIndex === -1 || db.anuncios[anuncioIndex].ownerId !== usuarioId) {
      throw criarErro('Anúncio não encontrado.', 404);
    }

    const categoriaExiste = db.categorias.some(
      (categoria) => categoria.id === anuncioAtualizado.categoriaId
    );

    if (!categoriaExiste) {
      throw criarErro('Categoria inexistente.', 400);
    }

    db.anuncios[anuncioIndex] = {
      ...db.anuncios[anuncioIndex],
      ...anuncioAtualizado,
      id: anuncioId,
    };

    await salvarDb(db);

    return anuncioPublico(db.anuncios[anuncioIndex], db);
  }

  async atualizarStatusAnuncio(id, statusRecebido, usuarioId) {
    const anuncioId = Number(id);
    const status = typeof statusRecebido === 'string' ? statusRecebido.trim() : '';

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
      throw criarErro('ID do anúncio inválido.', 400);
    }

    if (!STATUS_PERMITIDOS.includes(status)) {
      throw criarErro(
        'Status inválido. Valores permitidos: published, reserved, completed, cancelled.',
        400
      );
    }

    const db = await lerDb();
    const anuncio = db.anuncios.find(
      (item) => item.id === anuncioId && item.ownerId === usuarioId,
    );

    if (!anuncio) {
      throw criarErro('Anúncio não encontrado.', 404);
    }

    anuncio.status = status;
    await salvarDb(db);

    return anuncioPublico(anuncio, db);
  }

  async removerAnuncio(id, usuarioId) {
    const anuncioId = Number(id);

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
      throw criarErro('ID do anúncio inválido.', 400);
    }

    const db = await lerDb();
    const anuncioIndex = db.anuncios.findIndex(
      (anuncio) => anuncio.id === anuncioId && anuncio.ownerId === usuarioId,
    );

    if (anuncioIndex === -1) {
      throw criarErro('Anúncio não encontrado.', 404);
    }

    preservarSequencia(db, 'anuncios');
    for (const usuario of db.usuarios) {
      const { favoritos } = favoritosDoUsuario(db, usuario.id);
      if (favoritos.includes(anuncioId)) {
        usuario.favoritos = favoritos.filter((item) => item !== anuncioId);
      }
    }
    db.anuncios.splice(anuncioIndex, 1);
    await salvarDb(db);
  }
}

export default new AnuncioService();
