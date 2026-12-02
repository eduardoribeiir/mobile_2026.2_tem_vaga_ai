import express from 'express';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import authRoutes from './routes/authRoutes.js';
import categoriaRoutes from './routes/categoriaRoutes.js';
import anuncioRoutes from './routes/anuncioRoutes.js';
import favoritoRoutes from './routes/favoritoRoutes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '5mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    mensagem: 'API Tem Vaga Aí está funcionando.',
  });
});

app.use('/auth', authRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/anuncios', anuncioRoutes);
app.use('/favoritos', favoritoRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

app.use((erro, req, res, next) => {
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'As fotos excedem o tamanho permitido.' });
  }
  if (erro instanceof SyntaxError && erro.status === 400 && erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }

  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
});

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}

export default app;
