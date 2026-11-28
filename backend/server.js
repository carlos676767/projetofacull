import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inicializarBanco } from './model/database.js';
import apiRoutes from './routes/apiRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Inicializa banco de dados SQLite com tabelas em Português
inicializarBanco();

// Middlewares
app.use(cors());
app.use(express.json());

// Rotas da API RESTful
app.use('/api', apiRoutes);

// Servir frontend compilado se existir em dist
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

// Fallback para SPA
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ erro: 'Rota não encontrada na API.' });
  }
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }
  res.json({
    status: 'online',
    mensagem: 'MaqControl Backend MVC rodando com SQLite em Português!'
  });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` MaqControl Backend MVC ativo com SQLite (PT-BR)`);
  console.log(` Servidor: http://localhost:${PORT}`);
  console.log(` API Base: http://localhost:${PORT}/api`);
  console.log(`====================================================`);
});
