/**
 * ----------------------------------------------------------------------------
 * Lista de Compras PWA - Aplicação Principal
 * Gerencia toda a lógica da interface e integração com IndexedDB
 * ----------------------------------------------------------------------------
 */
class ShoppingListApp {
    constructor() {
        // Elementos DOM
        this.form = null;
        this.itemInput = null;
        this.quantityInput = null;
        this.shoppingList = null;
        this.emptyState = null;
        this.filterButtons = null;
        this.clearCompletedBtn = null;
        this.clearAllBtn = null;
        this.installPrompt = null;
        this.installBtn = null;
        this.installDismiss = null;
        this.loading = null;
        this.toast = null;
        this.toastMessage = null;
        
        // Estado da aplicação
        this.items = [];
        this.currentFilter = 'all';
        this.deferredPrompt = null;
        this.isOnline = navigator.onLine;
        this.swRegistration = null;
        this.editingItem = null; // Item sendo editado
        
        // Inicializar aplicação
        this.init();
    }

    /**
     * Inicializar a aplicação
     */
    async init() {
        try {
            this.showLoading('⌛ Carregando aplicação...');
            
            // Inicializar elementos DOM
            this.initializeDOM();
            
            // Registrar Service Worker
            await this.registerServiceWorker();
            
            // Inicializar banco de dados
            await initializeDB();
            
            // Configurar eventos
            this.setupEventListeners();
            
            // Carregar dados
            await this.loadItems();
            
            // Configurar PWA
            this.setupPWA();
            
            // Verificar conectividade
            this.setupNetworkHandlers();
            
            this.hideLoading();
            this.showToast('Aplicação carregada! 🚀', 'success');
            
            console.log('✅ Shopping List App inicializada com sucesso. 🚀');
            
        } catch (error) {
            console.error('❌ Erro ao inicializar aplicação:', error);
            this.hideLoading();
            this.showToast('😱 Erro ao carregar aplicação', 'error');
        }
    }

    /**
     * Inicializar referências dos elementos DOM
     */
    initializeDOM() {
        // Formulário
        this.form = document.getElementById('add-item-form');
        this.itemInput = document.getElementById('item-input');
        this.quantityInput = document.getElementById('quantity-input');
        this.submitBtn = this.form.querySelector('button[type="submit"]');
        this.submitBtnText = this.submitBtn.querySelector('span:last-child');
        this.submitBtnIcon = this.submitBtn.querySelector('span:first-child');
        this.cancelBtn = document.getElementById('cancel-edit');
        
        // Lista
        this.shoppingList = document.getElementById('shopping-list');
        this.emptyState = document.getElementById('empty-state');
        
        // Filtros
        this.filterButtons = document.querySelectorAll('.filter-btn');
        
        // Ações
        this.clearCompletedBtn = document.getElementById('clear-completed');
        this.clearAllBtn = document.getElementById('clear-all');
        
        // PWA
        this.installPrompt = document.getElementById('install-prompt');
        this.installBtn = document.getElementById('install-btn');
        this.installDismiss = document.getElementById('install-dismiss');
        
        // UI
        this.loading = document.getElementById('loading');
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toast-message');
        
        // Elementos de estatísticas
        this.totalItemsEl = document.getElementById('total-items');
        this.completedItemsEl = document.getElementById('completed-items');
        this.pendingItemsEl = document.getElementById('pending-items');
    }

    /**
     * Configurar todos os event listeners
     */
    setupEventListeners() {
        // Formulário de adicionar item
        this.form.addEventListener('submit', (e) => this.handleAddItem(e));
        
        // Botão cancelar edição
        if (this.cancelBtn) {
            this.cancelBtn.addEventListener('click', () => {
                this.cancelEdit();
                this.showToast('❌ Edição cancelada', 'info');
            });
        }
        
        // Filtros
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterChange(e));
        });
        
        // Botões de ação
        this.clearCompletedBtn.addEventListener('click', () => this.handleClearCompleted());
        this.clearAllBtn.addEventListener('click', () => this.handleClearAll());
        
        // PWA Install
        this.installBtn.addEventListener('click', () => this.handleInstall());
        this.installDismiss.addEventListener('click', () => this.hideInstallPrompt());
        
        // Fechar dialog ao clicar no backdrop
        if (this.installPrompt) {
            this.installPrompt.addEventListener('click', (e) => {
                const rect = this.installPrompt.getBoundingClientRect();
                const isInDialog = (
                    rect.top <= e.clientY &&
                    e.clientY <= rect.top + rect.height &&
                    rect.left <= e.clientX &&
                    e.clientX <= rect.left + rect.width
                );
                if (!isInDialog) {
                    this.hideInstallPrompt();
                }
            });
        }
        
        // Atalhos de teclado
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
        // Auto-focus no input quando a página carregar
        if (this.itemInput) {
            this.itemInput.focus();
        }
    }

    /**
     * Registrar Service Worker
     */
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                this.swRegistration = await navigator.serviceWorker.register('/sw.js');
                console.log('✅ Service Worker registrado:', this.swRegistration);
                
                // Atualizar quando houver novo SW
                this.swRegistration.addEventListener('updatefound', () => {
                    console.log('🔄 Nova versão do Service Worker disponível');
                    this.showToast('🔄 Nova versão disponível!', 'info');
                });
                
            } catch (error) {
                console.error('❌ Erro ao registrar Service Worker:', error);
            }
        }
    }

    /**
     * Configurar funcionalidades PWA
     */
    setupPWA() {
        // BeforeInstallPrompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallPrompt();
        });
        
        // App installed
        window.addEventListener('appinstalled', () => {
            this.hideInstallPrompt();
            this.showToast('App instalado com sucesso! 🚀', 'success');
        });
    }

    /**
     * Configurar handlers de rede
     */
    setupNetworkHandlers() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.showToast('Conexão restaurada 🔌', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.showToast('Modo offline ativado 🔒', 'warning');
        });
    }

    /**
     * Carregar todos os itens do banco
     */
    async loadItems() {
        try {
            this.items = await shoppingDB.getAllItems();
            this.renderItems();
            this.updateStats();
        } catch (error) {
            console.error('❌ Erro ao carregar itens:', error);
            this.showToast('❌ Erro ao carregar lista', 'error');
        }
    }

    /**
     * Adicionar novo item ou salvar edição
     */
    async handleAddItem(e) {
        e.preventDefault();
        
        const name = this.itemInput.value.trim();
        const quantity = parseInt(this.quantityInput.value) || 1;
        
        if (!name) {
            this.showToast('⚠️ Digite o nome do item', 'warning');
            this.itemInput.focus();
            return;
        }
        
        try {
            if (this.editingItem) {
                // Modo edição
                this.showLoading('⌛ Salvando alterações...');
                
                const updatedItem = await shoppingDB.updateItem(this.editingItem.id, {
                    name: name,
                    quantity: quantity
                });
                
                // Atualizar no array local
                const index = this.items.findIndex(item => item.id === this.editingItem.id);
                this.items[index] = updatedItem;
                
                this.cancelEdit();
                this.renderItems();
                this.updateStats();
                this.hideLoading();
                this.showToast('✅ Item atualizado!', 'success');
                
            } else {
                // Modo adicionar
                this.showLoading('🆕 Adicionando item...');
                
                const newItem = await shoppingDB.addItem(name, quantity);
                this.items.push(newItem); // Adicionar ao array
                
                this.renderItems();
                this.updateStats();
                
                // Limpar formulário
                this.form.reset();
                this.quantityInput.value = '1';
                this.itemInput.focus();
                
                this.hideLoading();
                this.showToast('✅ Item adicionado!', 'success');
            }
            
        } catch (error) {
            console.error('❌ Erro ao processar item:', error);
            this.hideLoading();
            this.showToast('❌ Erro ao processar item', 'error');
        }
    }

    /**
     * Toggle status do item (completado/pendente)
     */
    async handleToggleItem(id) {
        try {
            const item = this.items.find(item => item.id === id);
            if (!item) return;
            
            const updatedItem = await shoppingDB.updateItem(id, {
                completed: !item.completed
            });
            
            // Atualizar no array local
            const index = this.items.findIndex(item => item.id === id);
            this.items[index] = updatedItem;
            
            this.renderItems();
            this.updateStats();
            
            const status = updatedItem.completed ? '✅ marcado como comprado' : '⬜ desmarcado';
            this.showToast(`Item ${status}`, 'success');
            
        } catch (error) {
            console.error('❌ Erro ao toggle item:', error);
            this.showToast('❌ Erro ao atualizar item', 'error');
        }
    }

    /**
     * Editar item - preencher formulário
     */
    handleEditItem(id) {
        const item = this.items.find(item => item.id === id);
        if (!item) return;
        
        // Entrar em modo de edição
        this.editingItem = item;
        
        // Preencher formulário
        this.itemInput.value = item.name;
        this.quantityInput.value = item.quantity;
        
        // Alterar botão para "Salvar"
        this.submitBtnIcon.textContent = '💾';
        this.submitBtnText.textContent = 'Salvar';
        this.submitBtn.classList.remove('bg-primary', 'hover:bg-primary-dark');
        this.submitBtn.classList.add('bg-blue-500', 'hover:bg-blue-600');
        
        // Mostrar botão cancelar
        if (this.cancelBtn) {
            this.cancelBtn.classList.remove('hidden');
        }
        
        // Focar no input
        this.itemInput.focus();
        this.itemInput.select();
        
        // Scroll para o formulário
        this.form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        this.showToast('✏️ Editando item - modifique e clique em Salvar ou pressione ESC para cancelar', 'info');
    }

    /**
     * Cancelar edição
     */
    cancelEdit() {
        this.editingItem = null;
        
        // Restaurar botão para "Adicionar"
        this.submitBtnIcon.textContent = '+';
        this.submitBtnText.textContent = 'Adicionar';
        this.submitBtn.classList.remove('bg-blue-500', 'hover:bg-blue-600');
        this.submitBtn.classList.add('bg-primary', 'hover:bg-primary-dark');
        
        // Esconder botão cancelar
        if (this.cancelBtn) {
            this.cancelBtn.classList.add('hidden');
        }
        
        // Limpar formulário
        this.form.reset();
        this.quantityInput.value = '1';
        this.itemInput.focus();
    }

    /**
     * Deletar item
     */
    async handleDeleteItem(id) {
        const item = this.items.find(item => item.id === id);
        if (!item) return;
        
        if (!confirm(`Deletar "${item.name}"?`)) return;
        
        try {
            await shoppingDB.deleteItem(id);
            
            // Remover do array local
            this.items = this.items.filter(item => item.id !== id);
            
            this.renderItems();
            this.updateStats();
            this.showToast('🗑️ Item removido!', 'success');
            
        } catch (error) {
            console.error('❌ Erro ao deletar item:', error);
            this.showToast('❌ Erro ao remover item', 'error');
        }
    }

    /**
     * Mudar filtro
     */
    handleFilterChange(e) {
        const filter = e.target.dataset.filter;
        if (filter === this.currentFilter) return;
        
        this.currentFilter = filter;
        
        // Atualizar UI dos botões
        this.filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        this.renderItems();
    }

    /**
     * Limpar itens completados (comprados)
     */
    async handleClearCompleted() {
        const completedCount = this.items.filter(item => item.completed).length;
        
        if (completedCount === 0) {
            this.showToast('ℹ️ Não há itens comprados para remover', 'info');
            return;
        }
        
        if (!confirm(`⚠️ Remover ${completedCount} item(s) comprado(s)?`)) return;
        
        try {
            this.showLoading('Removendo itens...🧹');
            
            await shoppingDB.clearCompleted();
            
            // Atualizar array local
            this.items = this.items.filter(item => !item.completed);
            
            this.renderItems();
            this.updateStats();
            this.hideLoading();
            this.showToast(`✅ ${completedCount} item(s) removido(s)`, 'success');
            
        } catch (error) {
            console.error('❌ Erro ao limpar completados:', error);
            this.hideLoading();
            this.showToast('❌ Erro ao remover itens', 'error');
        }
    }

    /**
     * Limpar todos os itens
     */
    async handleClearAll() {
        if (this.items.length === 0) {
            this.showToast('ℹ️ Lista já está vazia', 'info');
            return;
        }
        
        if (!confirm('⚠️ Remover TODOS os itens da lista?')) return;
        
        try {
            this.showLoading('Limpando lista...🧹');
            
            await shoppingDB.clearAll();
            
            this.items = [];
            this.renderItems();
            this.updateStats();
            this.hideLoading();
            this.showToast('✅ Lista limpa!', 'success');
            
        } catch (error) {
            console.error('❌ Erro ao limpar lista:', error);
            this.hideLoading();
            this.showToast('❌ Erro ao limpar lista', 'error');
        }
    }

    /**
     * Instalar PWA
     */
    async handleInstall() {
        if (!this.deferredPrompt) return;
        
        try {
            this.deferredPrompt.prompt();
            const { outcome } = await this.deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                this.showToast('📥 Instalando app...', 'info');
            }
            
            this.deferredPrompt = null;
            this.hideInstallPrompt();
            
        } catch (error) {
            console.error('❌ Erro ao instalar:', error);
            this.showToast('❌ Erro na instalação', 'error');
        }
    }

    /**
     * Atalhos de teclado
     */
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + Enter: Adicionar item ou salvar edição
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            this.form.dispatchEvent(new Event('submit'));
        }
        
        // ESC: Cancelar edição ou limpar input
        if (e.key === 'Escape') {
            if (this.editingItem) {
                // Cancelar edição
                this.cancelEdit();
                this.showToast('❌ Edição cancelada', 'info');
            } else if (document.activeElement === this.itemInput) {
                // Limpar input
                this.itemInput.value = '';
                this.quantityInput.value = '1';
            }
        }
        
        // Ctrl/Cmd + /: Focus no input
        if ((e.ctrlKey || e.metaKey) && e.key === '/') {
            e.preventDefault();
            this.itemInput.focus();
        }
    }

    /**
     * Renderizar lista de itens
     */
    renderItems() {
        const filteredItems = this.getFilteredItems();
        
        if (filteredItems.length === 0) {
            this.showEmptyState();
            return;
        }
        
        this.hideEmptyState();
        
        this.shoppingList.innerHTML = filteredItems.map(item => this.createItemHTML(item)).join('');
        
        // Adicionar eventos aos novos elementos
        this.attachItemEvents();
    }

    /**
     * Obter itens filtrados e ordenados alfabeticamente
     */
    getFilteredItems() {
        let filteredItems;
        
        switch (this.currentFilter) {
            case 'completed':
                filteredItems = this.items.filter(item => item.completed);
                break;
            case 'pending':
                filteredItems = this.items.filter(item => !item.completed);
                break;
            default:
                filteredItems = this.items;
        }
        
        // Ordenar alfabeticamente pelo nome (case-insensitive)
        return filteredItems.sort((a, b) => 
            a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        );
    }

    /**
     * Criar HTML do item
     */
    createItemHTML(item) {
        const checkedState = item.completed ? 'checked' : '';
        const completedClass = item.completed ? 'completed' : '';
        
        return `
            <li class="list-item ${completedClass}" data-id="${item.id}">
                <input 
                    type="checkbox" 
                    class="item-checkbox" 
                    ${checkedState}
                    aria-label="Marcar ${item.name} como ${item.completed ? 'pendente' : 'comprado'}"
                >
                <div class="item-content">
                    <span class="item-text">${this.escapeHtml(item.name)}</span>
                    <span class="item-quantity">${item.quantity}x</span>
                </div>
                <div class="item-actions">
                    <button class="edit-btn" aria-label="Editar ${item.name}">
                        ✏️
                    </button>
                    <button class="delete-btn" aria-label="Remover ${item.name}">
                        🗑️
                    </button>
                </div>
            </li>
        `;
    }

    /**
     * Adicionar eventos aos itens
     */
    attachItemEvents() {
        // Checkboxes
        document.querySelectorAll('.item-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const id = parseInt(e.target.closest('.list-item').dataset.id);
                this.handleToggleItem(id);
            });
        });
        
        // Botões de editar
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.list-item').dataset.id);
                this.handleEditItem(id);
            });
        });
        
        // Botões de deletar
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.closest('.list-item').dataset.id);
                this.handleDeleteItem(id);
            });
        });
    }

    /**
     * Atualizar estatísticas
     */
    updateStats() {
        const total = this.items.length;
        const completed = this.items.filter(item => item.completed).length;
        const pending = total - completed;
        
        if (this.totalItemsEl) this.totalItemsEl.textContent = total;
        if (this.completedItemsEl) this.completedItemsEl.textContent = completed;
        if (this.pendingItemsEl) this.pendingItemsEl.textContent = pending;
    }

    /**
     * Mostrar estado vazio
     */
    showEmptyState() {
        if (this.emptyState) this.emptyState.classList.remove('hidden');
        if (this.shoppingList) this.shoppingList.innerHTML = '';
    }

    /**
     * Esconder estado vazio
     */
    hideEmptyState() {
        if (this.emptyState) this.emptyState.classList.add('hidden');
    }

    /**
     * Mostrar prompt de instalação
     */
    showInstallPrompt() {
        if (this.installPrompt && typeof this.installPrompt.showModal === 'function') {
            this.installPrompt.showModal();
        }
    }

    /**
     * Esconder prompt de instalação
     */
    hideInstallPrompt() {
        if (this.installPrompt && typeof this.installPrompt.close === 'function') {
            this.installPrompt.close();
        }
    }

    /**
     * Mostrar loading
     */
    showLoading(message = 'Carregando...') {
        if (this.loading) {
            this.loading.classList.remove('hidden');
        }
    }

    /**
     * Esconder loading
     */
    hideLoading() {
        if (this.loading) {
            this.loading.classList.add('hidden');
        }
    }

    /**
     * Mostrar toast
     */
    showToast(message, type = 'info') {
        if (!this.toast || !this.toastMessage) return;
        
        this.toastMessage.textContent = message;
        
        // Remover classes anteriores
        this.toast.className = 'toast';
        
        // Adicionar classe do tipo
        if (type !== 'info') {
            this.toast.classList.add(type);
        }
        
        this.toast.classList.remove('hidden');
        
        // Auto-hide após 3 segundos
        setTimeout(() => {
            this.hideToast();
        }, 3000);
    }

    /**
     * Esconder toast
     */
    hideToast() {
        if (this.toast) {
            this.toast.classList.add('hidden');
        }
    }

    /**
     * Escape HTML para segurança
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Inicializar aplicação quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ShoppingListApp();
});

// Exportar para debug
if (typeof window !== 'undefined') {
    window.ShoppingListApp = ShoppingListApp;
}