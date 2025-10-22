// Biblioteca Digital Premium - JavaScript
class BibliotecaPremium {
    constructor() {
        this.books = [];
        this.filteredBooks = [];
        this.currentFilter = 'all';
        this.searchTimeout = null;
        this.init();
    }

    init() {
        console.log('📚 Biblioteca Digital Premium inicializada');
        this.loadBooks();
        this.setupEventListeners();
        this.setupFilters();
    }

    setupEventListeners() {
        // Enter na busca
        document.getElementById('searchQuery').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchBooks();
        });
    }

    setupFilters() {
        // Ativa o filtro padrão
        this.updateFilterButtons();
    }

    updateFilterButtons() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active', 'ring-2', 'ring-opacity-50');
            if (btn.textContent.includes('Todos') && this.currentFilter === 'all') {
                btn.classList.add('active', 'ring-2', 'ring-blue-500', 'ring-opacity-50');
            } else if (btn.textContent.includes('Disponíveis') && this.currentFilter === 'available') {
                btn.classList.add('active', 'ring-2', 'ring-emerald-500', 'ring-opacity-50');
            } else if (btn.textContent.includes('Indisponíveis') && this.currentFilter === 'unavailable') {
                btn.classList.add('active', 'ring-2', 'ring-red-500', 'ring-opacity-50');
            }
        });
    }

    // Modal functions
    showAddBookModal() {
        document.getElementById('addBookModal').classList.remove('hidden');
    }

    hideAddBookModal() {
        document.getElementById('addBookModal').classList.add('hidden');
        this.clearModalFields();
    }

    clearModalFields() {
        document.getElementById('modalTitle').value = '';
        document.getElementById('modalAuthor').value = '';
        document.getElementById('modalCategory').value = '';
        document.getElementById('modalYear').value = '';
    }

    // Filtros
    filterBooks(filterType) {
        this.currentFilter = filterType;
        this.updateFilterButtons();
        this.applyFilters();
    }

    applyFilters() {
        switch(this.currentFilter) {
            case 'available':
                this.filteredBooks = this.books.filter(book => book.available);
                break;
            case 'unavailable':
                this.filteredBooks = this.books.filter(book => !book.available);
                break;
            default:
                this.filteredBooks = [...this.books];
        }
        this.displayBooks(this.filteredBooks);
    }

    // HTTP/2 Functions
    async loadBooks() {
        try {
            this.showLoading('booksList');
            const response = await fetch('/api/books');
            
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            this.books = await response.json();
            this.applyFilters();
            this.updateBooksCount();
            
        } catch (error) {
            console.error('❌ Erro ao carregar livros:', error);
            this.showError('booksList', 'Erro ao carregar livros. Verifique o servidor.');
        }
    }

    async addBook() {
        const book = {
            title: document.getElementById('modalTitle').value,
            author: document.getElementById('modalAuthor').value,
            category: document.getElementById('modalCategory').value,
            year: parseInt(document.getElementById('modalYear').value) || new Date().getFullYear(),
            available: true
        };

        // Validação
        if (!book.title || !book.author) {
            this.showNotification('Preencha título e autor!', 'error');
            return;
        }

        try {
            const response = await fetch('/api/books', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(book)
            });
            
            if (response.ok) {
                const newBook = await response.json();
                this.showNotification(`✅ "${newBook.title}" adicionado com sucesso!`, 'success');
                this.hideAddBookModal();
                
                // Atualiza a lista automaticamente sem F5
                this.books.push(newBook);
                this.applyFilters();
                this.updateBooksCount();
                
            } else {
                throw new Error('Erro na resposta do servidor');
            }
        } catch (error) {
            console.error('❌ Erro ao adicionar livro:', error);
            this.showNotification('Erro ao adicionar livro', 'error');
        }
    }

    async toggleBookAvailability(bookId) {
        try {
            const book = this.books.find(b => b.id === bookId);
            if (!book) return;

            // Atualiza localmente primeiro para resposta imediata
            book.available = !book.available;
            this.applyFilters();
            this.updateBooksCount();

            // Em um sistema real, aqui faria uma requisição PATCH para o servidor
            this.showNotification(
                `📚 "${book.title}" marcado como ${book.available ? 'disponível' : 'indisponível'}`, 
                'success'
            );

        } catch (error) {
            console.error('❌ Erro ao alterar status:', error);
            this.showNotification('Erro ao alterar status do livro', 'error');
        }
    }

    displayBooks(books) {
        const container = document.getElementById('booksList');
        
        if (!books || books.length === 0) {
            let message = '';
            switch(this.currentFilter) {
                case 'available':
                    message = 'Nenhum livro disponível no momento';
                    break;
                case 'unavailable':
                    message = 'Todos os livros estão disponíveis';
                    break;
                default:
                    message = 'Nenhum livro cadastrado no acervo';
            }
            
            container.innerHTML = `
                <div class="text-center text-premium-silver py-8">
                    <i class="fas fa-book-open text-4xl mb-3 opacity-50"></i>
                    <p>${message}</p>
                    ${this.currentFilter === 'all' ? `
                        <button onclick="biblioteca.showAddBookModal()" 
                                class="mt-4 bg-emerald-900 hover:bg-emerald-800 text-emerald-300 px-4 py-2 rounded-lg font-medium transition-all duration-300">
                            <i class="fas fa-plus mr-2"></i>Adicionar Primeiro Livro
                        </button>
                    ` : ''}
                </div>
            `;
            return;
        }
        
        container.innerHTML = books.map(book => `
            <div class="bg-premium-dark border border-premium-border rounded-xl p-4 hover:border-emerald-500 transition-all duration-300 group">
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <h4 class="font-bold text-lg text-premium-text group-hover:text-emerald-300 transition-colors">${book.title}</h4>
                        <p class="text-premium-silver mt-1"><i class="fas fa-user-edit mr-2"></i>${book.author}</p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs bg-premium-accent text-premium-silver px-2 py-1 rounded">
                                <i class="fas fa-tag mr-1"></i>${book.category || 'Geral'}
                            </span>
                            <span class="text-xs bg-premium-accent text-premium-silver px-2 py-1 rounded">
                                <i class="fas fa-calendar mr-1"></i>${book.year}
                            </span>
                        </div>
                    </div>
                    <div class="text-right space-y-2">
                        <button onclick="biblioteca.toggleBookAvailability('${book.id}')" 
                                class="block w-full ${book.available ? 'bg-emerald-900 hover:bg-emerald-800 text-emerald-300' : 'bg-red-900 hover:bg-red-800 text-red-300'} px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300">
                            <i class="fas ${book.available ? 'fa-check' : 'fa-times'} mr-1"></i>
                            ${book.available ? 'Disponível' : 'Indisponível'}
                        </button>
                        <span class="text-xs bg-premium-dark text-premium-silver px-2 py-1 rounded block">
                            <i class="fas fa-hashtag mr-1"></i>${book.id}
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    updateBooksCount() {
        const total = this.books.length;
        const available = this.books.filter(b => b.available).length;
        const unavailable = total - available;
        
        document.getElementById('booksCount').textContent = `${total} livros (${available} disp. | ${unavailable} ind.)`;
        document.getElementById('totalBooks').textContent = `${total} livros no acervo`;
    }

    // gRPC Simulation Functions
    debouncedSearch() {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.searchBooks();
        }, 500);
    }

    async searchBooks() {
        const query = document.getElementById('searchQuery').value.trim();
        
        if (!query) {
            this.showNotification('Digite algum termo para buscar', 'warning');
            return;
        }

        try {
            this.showLoading('searchResults');
            
            // Simulação de busca gRPC via HTTP
            const response = await fetch('/api/books');
            const allBooks = await response.json();
            
            const results = allBooks.filter(book => 
                book.title.toLowerCase().includes(query.toLowerCase()) ||
                book.author.toLowerCase().includes(query.toLowerCase()) ||
                (book.category && book.category.toLowerCase().includes(query.toLowerCase()))
            );
            
            this.displaySearchResults(results, query);
            
        } catch (error) {
            console.error('❌ Erro na busca:', error);
            this.showError('searchResults', 'Erro na busca. Tente novamente.');
        }
    }

    displaySearchResults(books, query) {
        const container = document.getElementById('searchResults');
        const countElement = document.getElementById('resultsCount');
        
        if (!books || books.length === 0) {
            container.innerHTML = `
                <div class="text-center text-premium-silver py-8">
                    <i class="fas fa-search-minus text-4xl mb-3 opacity-50"></i>
                    <p>Nenhum livro encontrado</p>
                    <p class="text-sm mt-2">Termo: "${query}"</p>
                </div>
            `;
            countElement.textContent = '0 resultados';
            return;
        }
        
        countElement.textContent = `${books.length} resultado(s)`;
        
        container.innerHTML = books.map(book => `
            <div class="bg-premium-dark border border-purple-500 rounded-xl p-4 hover:border-purple-300 transition-all duration-300 group">
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <h4 class="font-bold text-lg text-purple-300 group-hover:text-purple-200 transition-colors">
                            ${book.title}
                        </h4>
                        <p class="text-premium-silver mt-1">
                            <i class="fas fa-user-edit mr-2"></i>${book.author}
                        </p>
                        <div class="flex items-center mt-2 space-x-4">
                            <span class="text-xs bg-purple-900 text-purple-300 px-2 py-1 rounded">
                                <i class="fas fa-tag mr-1"></i>${book.category || 'Geral'}
                            </span>
                            <span class="text-xs bg-purple-900 text-purple-300 px-2 py-1 rounded">
                                <i class="fas fa-calendar mr-1"></i>${book.year}
                            </span>
                            <span class="text-xs ${book.available ? 'bg-emerald-900 text-emerald-300' : 'bg-red-900 text-red-300'} px-2 py-1 rounded">
                                <i class="fas ${book.available ? 'fa-check' : 'fa-times'} mr-1"></i>
                                ${book.available ? 'Disponível' : 'Indisponível'}
                            </span>
                        </div>
                    </div>
                    <div class="text-right">
                        <span class="text-xs bg-gradient-to-r from-purple-600 to-purple-400 text-white px-2 py-1 rounded">
                            <i class="fas fa-bolt mr-1"></i>gRPC
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Utility Functions
    showLoading(containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = `
            <div class="text-center text-premium-silver py-8">
                <i class="fas fa-spinner fa-spin text-2xl mb-3"></i>
                <p>Carregando...</p>
            </div>
        `;
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        container.innerHTML = `
            <div class="text-center text-red-400 py-8">
                <i class="fas fa-exclamation-triangle text-2xl mb-3"></i>
                <p>${message}</p>
            </div>
        `;
    }

    showNotification(message, type = 'info') {
        const colors = {
            success: 'bg-emerald-900 border-emerald-500 text-emerald-300',
            error: 'bg-red-900 border-red-500 text-red-300',
            warning: 'bg-amber-900 border-amber-500 text-amber-300',
            info: 'bg-blue-900 border-blue-500 text-blue-300'
        };

        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 border-l-4 ${colors[type]} p-4 rounded-r-xl shadow-2xl max-w-sm z-50 animate-slide-in`;
        notification.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}-circle mr-3"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 4000);
    }
}

// Inicializar a aplicação
const biblioteca = new BibliotecaPremium();

// CSS para animação
const style = document.createElement('style');
style.textContent = `
    @keyframes slide-in {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    .animate-slide-in {
        animation: slide-in 0.3s ease-out;
    }
    
    .filter-btn.active {
        transform: scale(1.05);
    }
    
    #booksList, #searchResults {
        scrollbar-width: thin;
        scrollbar-color: #475569 #1e293b;
    }
    
    #booksList::-webkit-scrollbar, #searchResults::-webkit-scrollbar {
        width: 6px;
    }
    
    #booksList::-webkit-scrollbar-track, #searchResults::-webkit-scrollbar-track {
        background: #1e293b;
        border-radius: 3px;
    }
    
    #booksList::-webkit-scrollbar-thumb, #searchResults::-webkit-scrollbar-thumb {
        background: #475569;
        border-radius: 3px;
    }
`;
document.head.appendChild(style);