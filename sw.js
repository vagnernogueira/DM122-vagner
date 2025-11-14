/**
 * ----------------------------------------------------------------------------
 * Service Worker para Lista de Compras PWA
 * ----------------------------------------------------------------------------
 */

const CACHE_NAME = 'shopping-list-v5';
const STATIC_CACHE = 'shopping-list-static-v5';
const DYNAMIC_CACHE = 'shopping-list-dynamic-v5';

/**
 * Arquivos estáticos para cache
 */
const STATIC_FILES = [
    './',
    './index.html',
    './tailwind.min.css',
    './js/app.js',
    './js/db.js',
    './manifest.json',
    './icons/icon-16x16.png',
    './icons/icon-32x32.png',
    './icons/icon-72x72.png',
    './icons/icon-96x96.png',
    './icons/icon-128x128.png',
    './icons/icon-144x144.png',
    './icons/icon-152x152.png',
    './icons/icon-192x192.png',
    './icons/icon-384x384.png',
    './icons/icon-512x512.png'
];

/**
 * Recursos dinâmicos que podem ser cacheados
 */
const CACHEABLE_PATHS = [
    '/api/',
    '/images/',
    '/icons/'
];

/**
 * Evento de instalação do Service Worker
 */
self.addEventListener('install', event => {
    console.log('🔧 Service Worker: Instalando...');
    
    event.waitUntil(
        Promise.all([
            // Cache estático
            caches.open(STATIC_CACHE)
                .then(cache => {
                    console.log('📦 Service Worker: Cacheando arquivos estáticos');
                    return cache.addAll(STATIC_FILES);
                })
                .catch(error => {
                    console.error('❌ Service Worker: Erro ao cachear arquivos estáticos:', error);
                    // Cache individual files to handle failures gracefully
                    return caches.open(STATIC_CACHE).then(cache => {
                        return Promise.allSettled(
                            STATIC_FILES.map(url => 
                                cache.add(url).catch(err => 
                                    console.warn(`⚠️ Falha ao cachear ${url}:`, err)
                                )
                            )
                        );
                    });
                }),
            
            // Força a ativação imediata
            self.skipWaiting()
        ])
    );
});

/**
 * Evento de ativação do Service Worker
 */
self.addEventListener('activate', event => {
    console.log('✅ Service Worker: Ativando...');
    
    event.waitUntil(
        Promise.all([
            // Limpar caches antigos
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== STATIC_CACHE && 
                            cacheName !== DYNAMIC_CACHE && 
                            cacheName !== CACHE_NAME) {
                            console.log('🗑️ Service Worker: Deletando cache antigo:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            
            // Assumir controle de todas as páginas
            self.clients.claim()
        ])
    );
});

/**
 * Evento de interceptação de requisições (fetch)
 * Incluído funcionalidades de cache avançadas e tratamento de erros
 * Estratégias de cache:
 * - Cache First para recursos estáticos
 * - Network First para APIs (para FUTURAS FUNCIONALIDADES)
 * - Stale While Revalidate para outros recursos
 */
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Só interceptar requisições HTTP/HTTPS
    if (!url.protocol.startsWith('http')) {
        return;
    }
    
    // Estratégia de cache baseada no tipo de recurso
    if (isStaticAsset(request)) {
        // Cache First para recursos estáticos
        event.respondWith(handleStaticAsset(request));
    } else if (isApiRequest(request)) {
        // Network First para APIs
        event.respondWith(handleApiRequest(request));
    } else {
        // Stale While Revalidate para outros recursos
        event.respondWith(handleOtherRequests(request));
    }
});

// Verificar se é um recurso estático
function isStaticAsset(request) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    
    return STATIC_FILES.some(file => pathname.endsWith(file)) ||
           pathname.includes('/icons/') ||
           pathname.includes('/images/') ||
           pathname.endsWith('.css') ||
           pathname.endsWith('.js') ||
           pathname.endsWith('.png') ||
           pathname.endsWith('.jpg') ||
           pathname.endsWith('.jpeg') ||
           pathname.endsWith('.gif') ||
           pathname.endsWith('.svg') ||
           pathname.endsWith('.webp');
}

// Verificar se é uma requisição de API
function isApiRequest(request) {
    const url = new URL(request.url);
    return url.pathname.startsWith('/api/');
}

// Cache First - Recursos Estáticos
async function handleStaticAsset(request) {
    try {
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            console.log('💾 Service Worker: Servindo do cache:', request.url);
            return cachedResponse;
        }
        
        // Se não estiver no cache, buscar na rede e cachear
        const networkResponse = await fetch(request);
        
        if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
            console.log('📥 Service Worker: Novo recurso estático cacheado:', request.url);
        }
        
        return networkResponse;
        
    } catch (error) {
        console.error('❌ Service Worker: Falha ao buscar recurso estático:', error);
        
        // Se for a página principal, retornar página offline
        if (request.mode === 'navigate') {
            return caches.match('./index.html');
        }
        
        // Para outros recursos, retornar resposta vazia
        return new Response('', {
            status: 408,
            statusText: 'Request Timeout'
        });
    }
}

// Network First - APIs
async function handleApiRequest(request) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse && networkResponse.status === 200) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
            console.log('📡 Service Worker: Resposta da API cacheada:', request.url);
        }
        
        return networkResponse;
        
    } catch (error) {
        console.error('❌ Service Worker: Falha na requisição da API:', error);
        
        // Tentar servir do cache se a rede falhar
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            console.log('💾 Service Worker: Servindo API do cache:', request.url);
            return cachedResponse;
        }
        
        // Retornar resposta de erro se não houver cache
        return new Response(JSON.stringify({
            error: 'Rede indisponível',
            message: '📡 Este recurso requer conexão com a internet.'
        }), {
            status: 503,
            statusText: 'Service Unavailable',
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }
}

// Stale While Revalidate - Outros recursos
async function handleOtherRequests(request) {
    try {
        const cachedResponse = await caches.match(request);
        
        // Buscar na rede em paralelo
        const networkResponsePromise = fetch(request).then(response => {
            if (response && response.status === 200) {
                const cache = caches.open(DYNAMIC_CACHE);
                cache.then(c => c.put(request, response.clone()));
                console.log('🔄 Service Worker: Cache atualizado para:', request.url);
            }
            return response;
        }).catch(error => {
            console.error('❌ Service Worker: Falha na busca de rede:', error);
            return null;
        });
        
        // Retornar cache imediatamente se disponível
        if (cachedResponse) {
            console.log('💾 Service Worker: Servindo do cache (stale):', request.url);
            return cachedResponse;
        }
        
        // Esperar resposta da rede se não houver cache
        const networkResponse = await networkResponsePromise;
        
        if (networkResponse) {
            return networkResponse;
        }
        
        // Fallback para página principal se for navegação
        if (request.mode === 'navigate') {
            return caches.match('./index.html');
        }
        
        return new Response('', {
            status: 408,
            statusText: 'Request Timeout'
        });
        
    } catch (error) {
        console.error('❌ Service Worker: Falha ao processar requisição:', error);
        
        if (request.mode === 'navigate') {
            return caches.match('./index.html');
        }
        
        return new Response('', {
            status: 500,
            statusText: 'Internal Server Error'
        });
    }
}

/**
 * Evento de sincronização em background (para FUTURAS FUNCIONALIDADES)
 */
self.addEventListener('sync', event => {
    console.log('🔄 Service Worker: Sincronização em background acionada');
    
    if (event.tag === 'background-sync-shopping-list') {
        event.waitUntil(doBackgroundSync());
    }
});

// Função para realizar sincronização em background
async function doBackgroundSync() {
    try {
        console.log('🔄 Service Worker: Executando sincronização em background');
        
        // DEV NOTE - Aqui seria implementado a sincronização de dados
        // Por exemplo, enviar dados pendentes para o servidor
        
        // Notificar as abas abertas sobre a sincronização
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
            client.postMessage({
                type: 'BACKGROUND_SYNC_COMPLETE',
                data: { success: true }
            });
        });
        
    } catch (error) {
        console.error('❌ Service Worker: Falha na sincronização em background:', error);
        
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
            client.postMessage({
                type: 'BACKGROUND_SYNC_FAILED',
                data: { error: error.message }
            });
        });
    }
}

/**
 * Evento de push notification (para FUTURAS FUNCIONALIDADES)
 */
self.addEventListener('push', event => {
    console.log('🔔 Service Worker: Mensagem push recebida');
    
    const options = {
        body: event.data ? event.data.text() : 'Nova notificação da Lista de Compras',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [200, 100, 200],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: '1'
        },
        actions: [
            {
                action: 'explore',
                title: 'Abrir Lista',
                icon: '/icons/icon-192x192.png'
            },
            {
                action: 'close',
                title: 'Fechar',
                icon: '/icons/icon-192x192.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('Lista de Compras', options)
    );
});

/**
 * Evento de Notification Click (para FUTURAS FUNCIONALIDADES)
 */
self.addEventListener('notificationclick', event => {
    console.log('👆 Service Worker: Clique na notificação recebido');
    
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            self.clients.openWindow('/')
        );
    }
});

/**
 * Evento de Message handler para comunicação com a aplicação (para FUTURAS FUNCIONALIDADES)
 */
self.addEventListener('message', event => {
    console.log('💬 Service Worker: Mensagem recebida:', event.data);
    
    switch (event.data.type) {
        case 'SKIP_WAITING':
            self.skipWaiting();
            break;
            
        case 'GET_VERSION':
            event.ports[0].postMessage({
                version: CACHE_NAME,
                staticCache: STATIC_CACHE,
                dynamicCache: DYNAMIC_CACHE
            });
            break;
            
        case 'CLEAR_CACHE':
            event.waitUntil(
                caches.keys().then(cacheNames => {
                    return Promise.all(
                        cacheNames.map(cacheName => caches.delete(cacheName))
                    );
                }).then(() => {
                    event.ports[0].postMessage({ success: true });
                })
            );
            break;
            
        default:
            console.log('❓ Service Worker: Tipo de mensagem desconhecido:', event.data.type);
    }
});