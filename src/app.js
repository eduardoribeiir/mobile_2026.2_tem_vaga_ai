import express from 'express';
import { pathToFileURL } from 'node:url';
import categoriaRoutes from './routes/categoriaRoutes.js';
import anuncioRoutes from './routes/anuncioRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    mensagem: 'API Tem Vaga Aí está funcionando.',
  });
});

app.use('/categorias', categoriaRoutes);
app.use('/anuncios', anuncioRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

app.use((erro, req, res, next) => {
  if (erro instanceof SyntaxError && erro.status === 400 && erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }

  console.error(erro);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

const ehArquivoPrincipal = process.argv[1]
  ? import.meta.url === pathToFileURL(process.argv[1]).href
  : false;

if (ehArquivoPrincipal) {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}

export default app;
