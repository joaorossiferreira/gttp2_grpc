const express = require('express');
const spdy = require('spdy');
const fs = require('fs');
const path = require('path');

const app = express();

// Middleware - IMPORTANTE: servir arquivos estáticos da pasta public
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// "Banco" em memória
let books = [
  { id: '1', title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Literatura', year: 1899, available: true },
  { id: '2', title: '1984', author: 'George Orwell', category: 'Ficção', year: 1949, available: true },
  { id: '3', title: 'O Senhor dos Anéis', author: 'J.R.R. Tolkien', category: 'Fantasia', year: 1954, available: false }
];

// Rota raiz - redireciona para o index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Rotas HTTP/2 API
app.get('/api/books', (req, res) => {
  console.log('📖 Listando todos os livros');
  res.json(books);
});

app.get('/api/books/:id', (req, res) => {
  const book = books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: 'Livro não encontrado' });
  res.json(book);
});

app.post('/api/books', (req, res) => {
  const book = { 
    id: Date.now().toString(), 
    ...req.body
  };
  books.push(book);
  console.log('✅ Livro adicionado:', book.title);
  res.status(201).json(book);
});

// Configuração do HTTP/2
const certsPath = path.join(__dirname, '..'); // Volta uma pasta para backend/

try {
  const options = {
    key: fs.readFileSync(path.join(certsPath, 'localhost-privkey.pem')),
    cert: fs.readFileSync(path.join(certsPath, 'localhost-cert.pem'))
  };

  spdy.createServer(options, app).listen(3000, (err) => {
    if (err) {
      throw err;
    }
    console.log('🚀 Servidor HTTP/2 rodando em https://localhost:3000');
    console.log('📚 Endpoints:');
    console.log('   GET  /');
    console.log('   GET  /api/books');
    console.log('   GET  /api/books/:id');
    console.log('   POST /api/books');
  });

} catch (error) {
  console.log('❌ Erro ao carregar certificados:', error.message);
  console.log('📁 Certificados procurados em:', certsPath);
  
  // Fallback para HTTP simples se der erro
  app.listen(3000, () => {
    console.log('🌐 Servidor HTTP simples rodando em http://localhost:3000');
  });
}