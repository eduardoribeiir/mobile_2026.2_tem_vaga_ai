import { lerDb, salvarDb } from '../data/database.js';
import { gerarProximoId } from '../utils/gerarId.js';

const STATUS_PERMITIDOS = ['published', 'reserved', 'completed', 'cancelled'];

function criarErro(mensagem, statusCode) {
  const erro = new Error(mensagem);
  erro.statusCode = statusCode;
  return erro;
}

class AnuncioService {
  async listarAnuncios(categoriaId) {
    const db = await lerDb();

    if (categoriaId === undefined || categoriaId === null || categoriaId === '') {
      return db.anuncios;
    }

    const categoriaFiltro = Number(categoriaId);

    if (!Number.isInteger(categoriaFiltro) || categoriaFiltro <= 0) {
      throw criarErro('categoriaId inválido.', 400);
    }

    return db.anuncios.filter((anuncio) => anuncio.categoriaId === categoriaFiltro);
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

    return anuncio;
  }

  validarDadosDoAnuncio(dados, { permitirStatusOpcional = true } = {}) {
    const titulo = typeof dados?.titulo === 'string' ? dados.titulo.trim() : '';
    const descricao = typeof dados?.descricao === 'string' ? dados.descricao.trim() : '';
    const localizacao = typeof dados?.localizacao === 'string' ? dados.localizacao.trim() : '';
    const preco = Number(dados?.preco);
    const quartos = Number(dados?.quartos);
    const banheiros = Number(dados?.banheiros);
    const categoriaId = Number(dados?.categoriaId);
    let status = typeof dados?.status === 'string' ? dados.status.trim() : 'published';

    if (!titulo) {
      throw criarErro('Título do anúncio é obrigatório.', 400);
    }

    if (!descricao) {
      throw criarErro('Descrição do anúncio é obrigatória.', 400);
    }

    if (Number.isNaN(preco) || preco <= 0) {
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

    if (!permitirStatusOpcional && dados?.status === undefined) {
      status = 'published';
    }

    if (!STATUS_PERMITIDOS.includes(status)) {
      throw criarErro('Status inválido. Valores permitidos: published, reserved, completed, cancelled.', 400);
    }

    return {
      titulo,
      descricao,
      preco,
      localizacao,
      quartos,
      banheiros,
      categoriaId,
      status,
    };
  }

  async cadastrarAnuncio(dados) {
    const db = await lerDb();
    const categoriaExiste = db.categorias.some((categoria) => categoria.id === Number(dados?.categoriaId));

    if (!categoriaExiste) {
      throw criarErro('Categoria inexistente.', 400);
    }

    const anuncioValido = this.validarDadosDoAnuncio(dados, { permitirStatusOpcional: true });
    const novoAnuncio = {
      id: gerarProximoId(db.anuncios),
      ...anuncioValido,
    };

    db.anuncios.push(novoAnuncio);
    await salvarDb(db);

    return novoAnuncio;
  }

  async atualizarAnuncio(id, dados) {
    const anuncioId = Number(id);

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
      throw criarErro('ID do anúncio inválido.', 400);
    }

    const db = await lerDb();
    const anuncioIndex = db.anuncios.findIndex((anuncio) => anuncio.id === anuncioId);

    if (anuncioIndex === -1) {
      throw criarErro('Anúncio não encontrado.', 404);
    }

    const categoriaExiste = db.categorias.some(
      (categoria) => categoria.id === Number(dados?.categoriaId)
    );

    if (!categoriaExiste) {
      throw criarErro('Categoria inexistente.', 400);
    }

    const anuncioAtualizado = this.validarDadosDoAnuncio(dados, { permitirStatusOpcional: false });

    db.anuncios[anuncioIndex] = {
      ...db.anuncios[anuncioIndex],
      ...anuncioAtualizado,
      id: anuncioId,
    };

    await salvarDb(db);

    return db.anuncios[anuncioIndex];
  }

  async atualizarStatusAnuncio(id, statusRecebido) {
    const anuncioId = Number(id);
    const status = typeof statusRecebido === 'string' ? statusRecebido.trim() : '';

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
      throw criarErro('ID do anúncio inválido.', 400);
    }

    if (!STATUS_PERMITIDOS.includes(status)) {
      throw criarErro('Status inválido. Valores permitidos: published, reserved, completed, cancelled.', 400);
    }

    const db = await lerDb();
    const anuncio = db.anuncios.find((item) => item.id === anuncioId);

    if (!anuncio) {
      throw criarErro('Anúncio não encontrado.', 404);
    }

    anuncio.status = status;
    await salvarDb(db);

    return anuncio;
  }

  async removerAnuncio(id) {
    const anuncioId = Number(id);

    if (!Number.isInteger(anuncioId) || anuncioId <= 0) {
      throw criarErro('ID do anúncio inválido.', 400);
    }

    const db = await lerDb();
    const anuncioIndex = db.anuncios.findIndex((anuncio) => anuncio.id === anuncioId);

    if (anuncioIndex === -1) {
      throw criarErro('Anúncio não encontrado.', 404);
    }

    db.anuncios.splice(anuncioIndex, 1);
    await salvarDb(db);
  }
}

export default new AnuncioService();
