/**
 * ----------------------------------------------------------------------------
 * IndexedDB Manager para Lista de Compras da PWA
 * Gerencia todas as operações CRUD com IndexedDB
 * ----------------------------------------------------------------------------
 */

// DEV NOTE: Na definiçao do `item` o campo referente ao item comprado é `completed`. Foi preferível usar este termo do que `purchased`, uma vez que a lista de compras é uma lista de tarefas a serem completadas (comprar itens), e não apenas uma lista de itens a serem comprados. Assim, o termo `completed` reflete melhor o estado do item na lista de tarefas. Além de se tratar de um termo de grafia mais simples e comum.

class ShoppingListDB {
    constructor() {
        this.dbName = 'ShoppingListDB';
        this.dbVersion = 1;
        this.storeName = 'items';
        this.db = null;
        this.isReady = false;
    }

    /**
     * Inicializar conexão com o banco de dados
     */
    async init() {
        return new Promise((resolve, reject) => {
            // Verificar suporte ao IndexedDB
            if (!window.indexedDB) {
                reject(new Error('❌ IndexedDB não é suportado neste navegador'));
                return;
            }

            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => {
                console.error('❌ Erro ao abrir IndexedDB:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                this.isReady = true;
                console.log('✅ IndexedDB conectado com sucesso');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                console.log('🔄 Atualizando estrutura do IndexedDB');
                const db = event.target.result;
                
                // Criar object store se não existir
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const store = db.createObjectStore(this.storeName, {
                        keyPath: 'id',
                        autoIncrement: true
                    });

                    // Criar índices para pesquisas eficientes
                    store.createIndex('name', 'name', { unique: false });
                    store.createIndex('completed', 'completed', { unique: false });
                    
                    console.log('✅ Object Store "items" criado com sucesso');
                }
            };
        });
    }

    /**
     * Verificar se o DB está pronto
     */
    checkReady() {
        if (!this.isReady || !this.db) {
            throw new Error('❌ Database não está inicializado. Chame init() primeiro.');
        }
    }

    /**
     * Adicionar novo item à lista
     */
    async addItem(name, quantity = 1) {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);

            const item = {
                name: name.trim(),
                quantity: parseInt(quantity) || 1,
                completed: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                completedAt: null
            };

            const request = store.add(item);

            request.onsuccess = () => {
                item.id = request.result;
                console.log('✅ Item adicionado:', item);
                resolve(item);
            };

            request.onerror = () => {
                console.error('❌ Erro ao adicionar item:', request.error);
                reject(request.error);
            };

            transaction.onerror = () => {
                console.error('❌ Erro na transação:', transaction.error);
                reject(transaction.error);
            };
        });
    }

    /**
     * Obter todos os itens da lista
     */
    async getAllItems() {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                const items = request.result || [];
                resolve(items);
            };

            request.onerror = () => {
                console.error('❌ Erro ao recuperar itens:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Atualizar item existente
     */
    async updateItem(id, updates) {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            
            // Primeiro buscar o item atual
            const getRequest = store.get(id);
            
            getRequest.onsuccess = () => {
                const item = getRequest.result;
                
                if (!item) {
                    reject(new Error('❌ Item não encontrado'));
                    return;
                }

                // Aplicar atualizações
                Object.assign(item, updates);
                item.updatedAt = new Date().toISOString();
                
                // Se foi marcado como completado, adicionar timestamp
                if (updates.completed === true && !item.completedAt) {
                    item.completedAt = new Date().toISOString();
                } else if (updates.completed === false) {
                    item.completedAt = null;
                }

                const putRequest = store.put(item);
                
                putRequest.onsuccess = () => {
                    console.log('✅ Item atualizado:', item);
                    resolve(item);
                };
                
                putRequest.onerror = () => {
                    console.error('❌ Erro ao atualizar item:', putRequest.error);
                    reject(putRequest.error);
                };
            };
            
            getRequest.onerror = () => {
                console.error('❌ Erro ao buscar item para atualização:', getRequest.error);
                reject(getRequest.error);
            };
        });
    }

    /**
     * Deletar item por ID
     */
    async deleteItem(id) {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.delete(id);

            request.onsuccess = () => {
                resolve();
            };

            request.onerror = () => {
                console.error('❌ Erro ao deletar item:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Limpar todos os itens completados
     */
    async clearCompleted() {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                const allItems = request.result;
                const completedItems = allItems.filter(item => item.completed === true);
                
                if (completedItems.length === 0) {
                    resolve([]);
                    return;
                }

                let deletedCount = 0;
                const deletedIds = [];
                const deleteTransaction = this.db.transaction([this.storeName], 'readwrite');
                const deleteStore = deleteTransaction.objectStore(this.storeName);

                completedItems.forEach(item => {
                    const deleteRequest = deleteStore.delete(item.id);
                    
                    deleteRequest.onsuccess = () => {
                        deletedIds.push(item.id);
                        deletedCount++;
                        
                        if (deletedCount === completedItems.length) {
                            resolve(deletedIds);
                        }
                    };

                    deleteRequest.onerror = () => {
                        console.error('❌ Erro ao deletar item:', item.id, deleteRequest.error);
                        reject(deleteRequest.error);
                    };
                });
            };

            request.onerror = () => {
                console.error('❌ Erro ao buscar itens completados:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Limpar todos os itens da lista
     */
    async clearAll() {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.clear();

            request.onsuccess = () => {
                resolve();
            };

            request.onerror = () => {
                console.error('❌ Erro ao limpar todos os itens:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Obter estatísticas dos itens
     */
    async getStats() {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            
            const stats = {
                total: 0,
                completed: 0,
                pending: 0
            };

            const request = store.openCursor();

            request.onsuccess = (event) => {
                const cursor = event.target.result;
                
                if (cursor) {
                    const item = cursor.value;
                    stats.total++;
                    
                    if (item.completed) {
                        stats.completed++;
                    } else {
                        stats.pending++;
                    }
                    
                    cursor.continue();
                } else {
                    resolve(stats);
                }
            };

            request.onerror = () => {
                console.error('❌ Erro ao calcular estatísticas:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Buscar itens por nome
     */
    async searchItems(searchTerm) {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                const items = request.result || [];
                const filtered = items.filter(item =>
                    item.name.toLowerCase().includes(searchTerm.toLowerCase())
                );
                
                // Ordenar por relevância (exata primeiro, depois parcial)
                filtered.sort((a, b) => {
                    const aExact = a.name.toLowerCase() === searchTerm.toLowerCase();
                    const bExact = b.name.toLowerCase() === searchTerm.toLowerCase();
                    
                    if (aExact && !bExact) return -1;
                    if (!aExact && bExact) return 1;
                    
                    return new Date(b.createdAt) - new Date(a.createdAt);
                });
                
                resolve(filtered);
            };

            request.onerror = () => {
                console.error('❌ Erro ao buscar itens:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Obter item por ID
     */
    async getItemById(id) {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.get(id);

            request.onsuccess = () => {
                resolve(request.result || null);
            };

            request.onerror = () => {
                console.error('❌ Erro ao buscar item:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Deletar múltiplos itens por IDs
     */
    async deleteItems(ids) {
        this.checkReady();

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            
            let deletedCount = 0;
            const errors = [];

            ids.forEach(id => {
                const request = store.delete(id);
                
                request.onsuccess = () => {
                    deletedCount++;
                    if (deletedCount === ids.length) {
                        resolve(deletedCount);
                    }
                };

                request.onerror = () => {
                    errors.push(request.error);
                    deletedCount++; // Contar mesmo com erro para finalizar
                    if (deletedCount === ids.length) {
                        if (errors.length > 0) {
                            reject(errors);
                        } else {
                            resolve(deletedCount);
                        }
                    }
                };
            });

            transaction.onerror = () => {
                console.error('❌ Erro na transação:', transaction.error);
                reject(transaction.error);
            };
        });
    }

    /**
     * Fechar conexão com o banco
     */
    close() {
        if (this.db) {
            this.db.close();
            this.db = null;
            this.isReady = false;
        }
    }

    /**
     * Deletar banco de dados
     */
    static async deleteDatabase(dbName = 'ShoppingListDB') {
        return new Promise((resolve, reject) => {
            const deleteRequest = indexedDB.deleteDatabase(dbName);

            deleteRequest.onsuccess = () => {
                console.log('🗑️ Banco de dados deletado');
                resolve();
            };

            deleteRequest.onerror = () => {
                console.error('❌ Erro ao deletar banco:', deleteRequest.error);
                reject(deleteRequest.error);
            };

            deleteRequest.onblocked = () => {
                console.warn('⚠️ Operação de deletar bloqueada - feche outras abas');
                reject(new Error('⚠️ Operação de deletar bloqueada'));
            };
        });
    }
}


/**
 * ----------------------------------------------------------------------------
 * Exportação global
 * ----------------------------------------------------------------------------
 */

// Instância global do DB
let shoppingDB = null;

/**
 * Inicializar banco de dados
 */
async function initializeDB() {
    try {
        shoppingDB = new ShoppingListDB();
        await shoppingDB.init();
        console.log('✅ Database inicializado com sucesso 🚀');
        return shoppingDB;
    } catch (error) {
        console.error('❌ Erro ao inicializar database:', error);
        throw error;
    }
}

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.ShoppingListDB = ShoppingListDB;
    window.initializeDB = initializeDB;
}
