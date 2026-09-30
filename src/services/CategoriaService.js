import { lerDb, salvarDb } from '../data/database.js';
import { gerarProximoId } from '../utils/gerarId.js';

function criarErro(mensagem, statusCode) {
  const erro = new Error(mensagem);
  erro.statusCode = statusCode;
  return erro;
}

class CategoriaService {
  async listarCategorias() {
    const db = await lerDb();
    return db.categorias;
  }

  async buscarCategoriaPorId(id) {
    const categoriaId = Number(id);

    if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
      throw criarErro('ID da categoria inválido.', 400);
    }

    const db = await lerDb();
    const categoria = db.categorias.find((item) => item.id === categoriaId);

    if (!categoria) {
      throw criarErro('Categoria não encontrada.', 404);
    }

    return categoria;
  }

  async cadastrarCategoria(dados) {
    const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';

    if (!nome) {
      throw criarErro('Nome da categoria é obrigatório.', 400);
    }

    const db = await lerDb();
    const nomeDuplicado = db.categorias.some(
      (categoria) => categoria.nome.toLowerCase() === nome.toLowerCase()
    );

    if (nomeDuplicado) {
      throw criarErro('Já existe uma categoria com esse nome.', 409);
    }

    const novaCategoria = {
      id: gerarProximoId(db.categorias),
      nome,
    };

    db.categorias.push(novaCategoria);
    await salvarDb(db);

    return novaCategoria;
  }

  async atualizarCategoria(id, dados) {
    const categoriaId = Number(id);
    const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';

    if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
      throw criarErro('ID da categoria inválido.', 400);
    }

    if (!nome) {
      throw criarErro('Nome da categoria é obrigatório.', 400);
    }

    const db = await lerDb();
    const categoriaExistente = db.categorias.find((categoria) => categoria.id === categoriaId);

    if (!categoriaExistente) {
      throw criarErro('Categoria não encontrada.', 404);
    }

    const nomeDuplicado = db.categorias.some(
      (categoria) =>
        categoria.id !== categoriaId &&
        categoria.nome.toLowerCase() === nome.toLowerCase()
    );

    if (nomeDuplicado) {
      throw criarErro('Já existe uma categoria com esse nome.', 409);
    }

    categoriaExistente.nome = nome;
    await salvarDb(db);

    return categoriaExistente;
  }

  async removerCategoria(id) {
    const categoriaId = Number(id);

    if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
      throw criarErro('ID da categoria inválido.', 400);
    }

    const db = await lerDb();
    const categoriaIndex = db.categorias.findIndex((categoria) => categoria.id === categoriaId);

    if (categoriaIndex === -1) {
      throw criarErro('Categoria não encontrada.', 404);
    }

    const possuiAnuncios = db.anuncios.some((anuncio) => anuncio.categoriaId === categoriaId);

    if (possuiAnuncios) {
      throw criarErro(
        'Não é possível excluir a categoria porque existem anúncios associados a ela.',
        409
      );
    }

    db.categorias.splice(categoriaIndex, 1);
    await salvarDb(db);
  }
}

export default new CategoriaService();
