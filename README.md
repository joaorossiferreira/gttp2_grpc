# 📚 BIBLIOTECA DIGITAL PREMIUM

Sistema moderno de gerenciamento de biblioteca utilizando HTTP/2 e gRPC  
Interface dark premium com atualizações em tempo real

---

## 🌟 CARACTERÍSTICAS PRINCIPAIS

- HTTP/2 para API REST de gerenciamento  
- gRPC para serviços de busca rápida  
- Interface dark mode premium  
- Atualizações em tempo real (sem F5)  
- Filtros por status (Todos/Disponíveis/Indisponíveis)  
- Busca inteligente com debounce  
- Categorias livres personalizáveis  
- Status do livro com toggle instantâneo  

---

## 🏗️ ESTRUTURA DO PROJETO

```
biblioteca-digital/
├── backend/
│   ├── http2-server/          # Servidor HTTP/2
│   │   ├── server.js          # Servidor principal
│   │   ├── public/            # Frontend
│   │   │   ├── index.html     # Interface
│   │   │   └── app.js         # Lógica frontend
│   ├── grpc-server/           # Servidor gRPC
│   │   └── server.js          # Serviços gRPC
│   └── proto/
│       └── library.proto      # Definições gRPC
├── generate-certs.js          # Gerador certificados
├── localhost-privkey.pem      # Chave SSL
├── localhost-cert.pem         # Certificado SSL
└── README.txt                 # Este arquivo
```

---

## 🚀 COMO EXECUTAR

### 1. ✅ CERTIFICADOS SSL (Já gerados)

Os certificados já foram gerados via Node.js  
Arquivos: `localhost-privkey.pem` e `localhost-cert.pem`

### 2. 📦 INSTALAR DEPENDÊNCIAS

Abra **dois terminais** no PowerShell:

**Terminal 1 - HTTP/2:**  
```bash
cd backend/http2-server
npm install express spdy
```

**Terminal 2 - gRPC:**  
```bash
cd backend/grpc-server  
npm install @grpc/grpc-js @grpc/proto-loader
```

### 3. 🖥️ INICIAR SERVIDORES

**Terminal 1 - HTTP/2 (Porta 3000):**  
```bash
cd backend/http2-server
node server.js
```

**Terminal 2 - gRPC (Porta 50051):**  
```bash
cd backend/grpc-server
node server.js
```

### 4. 🌐 ACESSAR SISTEMA

Abra o navegador em: [https://localhost:3000](https://localhost:3000)

> ⚠️ **AVISO SSL:** Clique em "Avançado" → "Continuar para localhost"

---

## 🧪 TESTES E FUNCIONALIDADES

### 📡 TESTE HTTP/2 - GERENCIAMENTO

- Clique em "Novo Livro" para adicionar  
- Use os filtros: Todos/Disponíveis/Indisponíveis  
- Clique no botão verde/vermelho para alterar status  
- Observe a atualização automática sem F5  

### ⚡ TESTE gRPC - BUSCA INTELIGENTE

- Digite na barra de busca (busca em tempo real)  
- Resultados aparecem automaticamente  
- Badge “gRPC” nos resultados da busca  

### 🎯 OBSERVE NOS CONSOLES

- **HTTP/2 Server:** Logs de livros carregados/adicionados  
- **gRPC Server:** Logs de buscas realizadas  

---

## 🛠️ ENDPOINTS E SERVIÇOS

### HTTP/2 (Porta 3000)

| Método | Endpoint         | Descrição                   |
|---------|------------------|------------------------------|
| GET     | /api/books       | Lista todos os livros        |
| GET     | /api/books/:id   | Busca livro específico       |
| POST    | /api/books       | Adiciona novo livro          |

### gRPC (Porta 50051)

| Serviço        | Descrição                                |
|----------------|------------------------------------------|
| SearchBooks    | Busca por título, autor ou categoria     |
| GetBookDetails | Detalhes específicos de um livro         |
