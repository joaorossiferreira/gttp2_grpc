const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../proto/library.proto');

// Carregar o proto file
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const libraryProto = grpc.loadPackageDefinition(packageDefinition).library;

// "Banco" em memória
const books = [
  { id: '1', title: 'Dom Casmurro', author: 'Machado de Assis', category: 'Literatura', year: 1899, available: true },
  { id: '2', title: '1984', author: 'George Orwell', category: 'Ficção', year: 1949, available: true },
  { id: '3', title: 'O Senhor dos Anéis', author: 'J.R.R. Tolkien', category: 'Fantasia', year: 1954, available: false },
  { id: '4', title: 'Harry Potter', author: 'J.K. Rowling', category: 'Fantasia', year: 1997, available: true },
  { id: '5', title: 'O Pequeno Príncipe', author: 'Antoine de Saint-Exupéry', category: 'Literatura', year: 1943, available: true }
];

// Implementação dos serviços gRPC
function searchBooks(call, callback) {
  const { query, category } = call.request;
  
  console.log('🔍 Busca gRPC:', { query, category });
  
  let results = books;
  
  if (query) {
    results = results.filter(book => 
      book.title.toLowerCase().includes(query.toLowerCase()) ||
      book.author.toLowerCase().includes(query.toLowerCase())
    );
  }
  
  if (category && category !== '') {
    results = results.filter(book => 
      book.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  callback(null, {
    books: results,
    total_count: results.length
  });
}

function getBookDetails(call, callback) {
  const book = books.find(b => b.id === call.request.id);
  if (!book) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: 'Livro não encontrado'
    });
  }
  callback(null, book);
}

// Criar servidor gRPC
const server = new grpc.Server();
server.addService(libraryProto.BookService.service, {
  SearchBooks: searchBooks,
  GetBookDetails: getBookDetails
});

// Iniciar servidor
server.bindAsync(
  '0.0.0.0:50051',
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error('❌ Erro ao iniciar servidor gRPC:', err);
      return;
    }
    console.log('🔍 Servidor gRPC rodando na porta 50051');
    console.log('📚 Serviços disponíveis:');
    console.log('   SearchBooks');
    console.log('   GetBookDetails');
  }
);