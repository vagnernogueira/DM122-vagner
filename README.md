# [INATEL – Pós-graduação](https://inatel.br/) – [Desenvolvimento Mobile e Cloud Computing](https://inatel.br/pos/desenvolvimento-mobile-e-cloud-computing)
## Disciplina DM122 - Desenvolvimento híbrido de aplicativos móveis
## Prof. Ednardo David Segura
### Aluno [Vagner Nogueira](https://github.com/vagnernogueira)

---

# 📝 Lista de Compras - Progressive Web App

Este projeto implementa um **PWA completo** para gerenciamento de lista de compras, desenvolvido com as mais modernas práticas de desenvolvimento web.

## 🎯 Detalhamento do Tema Escolhido: Lista de Compras (Shopping List)

A aplicação permite que os usuários:
- ✅ Adicionem, editem e removam itens da lista
- 🛒 Marquem itens como comprados ou pendentes  
- 📊 Visualizem estatísticas em tempo real
- 🔍 Filtrem itens por status (todos, pendentes, comprados)
- 💾 Armazenem dados localmente com **IndexedDB**
- 📱 Funcionem **100% offline** após carregamento inicial
- 🏠 Instalem como aplicativo nativo (**PWA**)

### ✅ Requisitos Implementados:

#### HTML5 Cache API ✅ 
- **Service Worker** implementado com estratégias avançadas de cache
- **Cache First** para recursos estáticos
- **Network First** para APIs
- **Stale While Revalidate** para outros recursos

#### IndexedDB CRUD Completo ✅
- **Create**: Adicionar novos itens à lista
- **Read**: Listar todos os itens e buscar por ID
- **Update**: Editar nome, quantidade e status de compra
- **Delete**: Remover itens individuais ou em lote

#### PWA Totalmente Funcional ✅
- **Instalável** no smartphone e desktop
- **Funciona offline** após primeira instalação
- **Web App Manifest** configurado
- **Ícones** em múltiplos tamanhos
- **Meta tags PWA** apropriadas

## 🛠️ Stack Tecnológico

- **HTML5**: Estrutura semântica e moderna
- **Tailwind CSS**: Framework CSS utilitário para design responsivo
- **JavaScript ES6+**: Classes, async/await, etc.
- **IndexedDB**: Banco de dados NoSQL local
- **Service Worker**: Cache API para funcionamento offline
- **Web App Manifest**: Configuração PWA
- **IDE**: [Visual Studio Code](https://code.visualstudio.com/)

## 🚀 Como Executar

### Pré-requisitos
- Navegador moderno (Chrome, Firefox, Safari, Edge)
- Servidor HTTP local (PWAs não funcionam com `file://`)

### 1. Iniciar Servidor Local

#### Opções Disponíveis:
```bash
# Navegue até a pasta do projeto
cd /home/vagner/DM122-vagner

# Opção 1: Python (mais comum)
python -m http.server 8000
# ou Python 2: python -m SimpleHTTPServer 8000

# Opção 2: Node.js
npx http-server -p 8000

# Opção 3: PHP
php -S localhost:8000

# Opção 4: VS Code Live Server Extension
# Instale a extensão e clique com botão direito no index.html
```

### 2. Acessar a Aplicação
**URL Principal**: http://localhost:8000/index.html

### 3. Teste de Funcionalidades

#### Checklist Básico:
- [ ] Adicionar item à lista com nome e quantidade
- [ ] Marcar item como comprado/pendente
- [ ] Editar nome e quantidade do item
- [ ] Remover item individual
- [ ] Filtrar por status (todos/pendentes/comprados)
- [ ] Visualizar estatísticas em tempo real
- [ ] Limpar itens comprados
- [ ] Limpar toda a lista

#### Checklist PWA:
- [ ] Funcionar completamente offline
- [ ] Instalar como aplicativo nativo
- [ ] Exibir ícones corretos após instalação
- [ ] Manter dados no IndexedDB
- [ ] Service Worker ativo e funcionando

### 4. Testar Modo Offline
1. Carregue a aplicação completamente
2. Desconecte a internet ou pare o servidor
3. Recarregue a página - deve funcionar offline!
4. Adicione/edite/remova itens - tudo deve funcionar normalmente

### 5. Diagnóstico e Troubleshooting

#### Verificação Através do Navegador:
- Use as **DevTools** (F12) para verificar Service Worker e IndexedDB
- Acesse **Application → Service Workers** para status do SW
- Verifique **Application → Storage → IndexedDB** para dados locais

#### Problemas Comuns:

**PWA não instala:**
- Certifique-se de usar servidor HTTP (não `file://`)
- Verifique se o manifest.json está acessível
- Confirme que o Service Worker está ativo

**Não funciona offline:**
- Aguarde o Service Worker registrar completamente
- Verifique no DevTools > Application > Service Workers
- Force refresh (Ctrl+Shift+R) se necessário

**Dados não persistem:**
- Confirme que está usando servidor HTTP
- Verifique IndexedDB no DevTools > Application > Storage
- Limpe cache se houver conflitos

## 📱 Como Instalar o PWA

### Mobile (Android/iOS):
1. Abra no navegador
2. Aparecerá prompt automático OU
3. Menu → "Adicionar à tela inicial"

### Desktop (Chrome/Edge):
1. Ícone de instalação na barra de endereço OU  
2. Menu → "Instalar Lista de Compras..." OU
3. Dialog de instalação automática

## 📁 Estrutura do Projeto

```
DM122-vagner/
├── 📄 index.html              # 🏠 Aplicação principal do PWA
├── 📄 manifest.json           # ⚙️ Configuração PWA (instalação, ícones, tema)
├── 📄 sw.js                   # 🔄 Service Worker (cache e offline)
├── 📄 tailwind.min.css        # 🎨 Estilos Tailwind CSS offline
├── 📁 js/                     # 📝 JavaScript modular
│   ├── 📄 app.js              #   ├─ Lógica principal da aplicação
│   └── 📄 db.js               #   └─ Gerenciamento IndexedDB (CRUD)
├── 📁 icons/                  # 🖼️ Ícones PWA em múltiplas resoluções
│   ├── � icon-16x16.png      #   ├─ Favicon pequeno
│   ├── � icon-32x32.png      #   ├─ Favicon padrão  
│   ├── 📱 icon-192x192.png    #   ├─ Android padrão
│   ├── � icon-512x512.png    #   ├─ Splash screen/Desktop
│   └── 🎨 ... (6 outros)     #   └─ Tamanhos intermediários
├── 📄 README.md               # 📖 Documentação completa do projeto

```

## 🏗️ Arquitetura do Sistema

### Camadas da Aplicação

#### **1. Camada de Apresentação (UI)**
- **`index.html`**: Estrutura semântica com HTML5
- **`tailwind.min.css`**: Framework CSS utilitário com classes responsivas
- **Responsividade**: Sistema mobile-first com breakpoints otimizados
- **Acessibilidade**: Labels, ARIA attributes, navegação por teclado

#### **2. Camada de Lógica de Negócio**
- **`js/app.js`**: Classe principal `ShoppingListApp`
  - Gerenciamento de estado da aplicação
  - Manipulação de eventos do usuário
  - Controle de UI e feedback visual
  - Integração com Service Worker e IndexedDB

#### **3. Camada de Dados**
- **`js/db.js`**: Classe `ShoppingListDB`
  - CRUD completo para IndexedDB
  - Transações seguras e error handling
  - Queries otimizadas e indexação
  - Backup e recovery de dados

#### **4. Camada de Cache e Offline**
- **`sw.js`**: Service Worker com estratégias avançadas
  - **Cache First**: Recursos estáticos (CSS, JS, imagens)
  - **Network First**: APIs e dados dinâmicos
  - **Stale While Revalidate**: Outros recursos
  - Fallbacks inteligentes para modo offline

#### **5. Configuração PWA**
- **`manifest.json`**: Web App Manifest
  - Metadados da aplicação
  - Ícones em múltiplas resoluções
  - Configurações de instalação e tema

### Fluxo de Dados

```
User Interface ←→ App Controller ←→ Database Layer
       ↓                ↓               ↓
   DOM Events    ←→  State Mgmt  ←→  IndexedDB
       ↓                ↓               ↓
   UI Updates   ←→   Business    ←→   Data CRUD
                     Logic
         ↓
   Service Worker (Cache & Offline)
```

## ⚡ Performance e Otimizações

### Otimizações Aplicadas

#### **Cache Strategy**
- Recursos críticos pré-carregados
- Cache em múltiplas camadas (browser + SW + IndexedDB)
- Versionamento automático de cache
- Limpeza inteligente de caches antigos

#### **JavaScript**
- Lazy loading de recursos não críticos
- Debounce em operações frequentes (busca, filtros)
- Event delegation para performance
- Async/await para operações não bloqueantes

#### **CSS (Tailwind)**
- Classes utilitárias otimizadas e minificadas
- Sistema de breakpoints mobile-first
- Animações e transições suaves integradas
- CSS personalizado apenas para funcionalidades específicas

#### **Assets**
- Ícones em PNG para compatibilidade
- Preload de recursos críticos

## 🎨 Funcionalidades Implementadas

### Interface do Usuário
- ✅ **Design Responsivo**: Layout mobile-first que se adapta a qualquer tela
- ✅ **Animações Suaves**: Transições e feedback visual imediato
- ✅ **Estados de Loading**: Indicadores visuais durante operações
- ✅ **Mensagens Toast**: Notificações não intrusivas para feedback
- ✅ **Dark Mode**: Suporte automático baseado nas preferências do sistema
- ✅ **Acessibilidade**: Compatível com WCAG AA, navegação por teclado
- ✅ **Touch-Friendly**: Botões e controles otimizados para touch screens

### Funcionalidades Core da Lista
- ✅ **Adicionar Itens**: Nome personalizado + quantidade configurável
- ✅ **Gerenciar Status**: Marcar como comprado/pendente com um clique
- ✅ **Edição**: Editar nome e quantidade no formulário principal
- ✅ **Remoção**: Deletar itens individuais com confirmação
- ✅ **Filtros Dinâmicos**: Ver todos, apenas pendentes, ou apenas comprados
- ✅ **Estatísticas Live**: Contadores em tempo real (total/comprados/pendentes)
- ✅ **Limpeza em Lote**: Remover todos os itens comprados ou limpar tudo
- ✅ **Ordenação**: Itens em ordem alfabética

### Recursos PWA Avançados
- ✅ **Instalação Nativa**: Funciona como app nativo no mobile e desktop
- ✅ **Funcionamento Offline**: 100% operacional sem internet após instalação
- ✅ **Cache Inteligente**: Estratégias otimizadas (Cache First, Network First)
- ✅ **IndexedDB Robusto**: CRUD completo com transações seguras
- ✅ **Service Worker**: Gerenciamento automático de cache e atualizações
- ✅ **Manifest Otimizado**: Ícones, cores e configurações para todas as plataformas
- ✅ **Performance**: Carregamento otimizado e recursos minificados

### Recursos de Desenvolvimento
- ✅ **Arquitetura Modular**: Separação clara entre UI, lógica e dados
- ✅ **Error Handling**: Tratamento robusto de erros em todas as operações
- ✅ **Logging**: Sistema de logs para debug e monitoramento
- ✅ **Código Limpo**: ES6+, async/await, classes, documentação inline via comentários

## ⚙️ Personalização e Extensões

### Alterando Aparência
As cores principais são definidas no arquivo `tailwind.min.css`:
- **Primary**: `#4CAF50` (Verde principal)
- **Primary Dark**: `#45a049` (Verde escuro para hover)  
- **Primary Light**: `#c8e6c9` (Verde claro para backgrounds)

Para personalizar cores, edite as classes CSS correspondentes ou use as classes utilitárias do Tailwind.

### Adicionando Funcionalidades

#### **Nova Funcionalidade de UI**
1. Editar `index.html` para adicionar elementos
2. Usar classes Tailwind ou editar `tailwind.min.css` se necessário
3. Implementar lógica em `js/app.js`

#### **Novo Campo no Banco de Dados**
1. Atualizar esquema em `js/db.js`
2. Incrementar `dbVersion` para migração automática
3. Adicionar métodos CRUD correspondentes

#### **Nova Estratégia de Cache**
1. Modificar `sw.js` com nova lógica
2. Atualizar versão do cache
3. Testar cenários offline

### Configurações PWA

#### **Manifest.json**
```json
{
  "name": "Seu App Nome",
  "short_name": "SeuApp",
  "theme_color": "#sua-cor",
  "background_color": "#sua-cor-bg",
  "start_url": "./index.html",
  "display": "standalone"
}
```

#### **Ícones Personalizados**
1. Crie novos ícones PNG nos tamanhos necessários
2. Substitua arquivos na pasta `/icons/`
3. Atualize referências no `manifest.json`

## 🧪 Testes e Validação

### Auditoria com Lighthouse

#### **Executar Audit**
1. Abra DevTools (F12)
2. Vá para aba "Lighthouse"
3. Marque "Progressive Web App"
4. Clique em "Generate report"

#### **Scores Esperados**
- **Performance**: 90+ (otimizações implementadas)
- **Accessibility**: 95+ (WCAG AA compliance)
- **Best Practices**: 90+ (código limpo e seguro)
- **PWA**: 100 (todos os requisitos atendidos)
- **SEO**: 85+ (meta tags e estrutura)

### Testes Cross-Browser

#### **Navegadores Suportados**
- ✅ **Chrome 80+**: Suporte completo a PWA
- ✅ **Firefox 75+**: Service Workers e IndexedDB
- ✅ **Safari 14+**: Limitações em PWA, mas funcional
- ✅ **Edge 80+**: Suporte completo (baseado no Chromium)

## 📚 Recursos Educacionais e Referências

### Conceitos PWA Demonstrados

#### **1. Service Workers**
- Interceptação de requests HTTP para futuras implementações
- Estratégias de cache (Cache First, Network First)
- Background sync para funcionalidade offline
- Push notifications (base implementada para futuras implementações)

#### **2. IndexedDB**
- Transações ACID em banco NoSQL
- Índices para queries otimizadas
- Versionamento e migração de esquemas
- Error handling e recovery

#### **3. Web App Manifest**
- Configuração para instalação nativa
- Ícones adaptativos e maskable
- Shortcuts e categorias
- Screenshots para app stores

#### **4. Cache API**
- Múltiplas estratégias de cache
- Versionamento automático
- Fallbacks inteligentes
- Performance otimizada

### Documentação Técnica Consultada

#### **Especificações W3C/WHATWG**
- [Service Workers](https://w3c.github.io/ServiceWorker/) - Especificação oficial
- [Web App Manifest](https://www.w3.org/TR/appmanifest/) - W3C Recommendation  
- [IndexedDB](https://w3c.github.io/IndexedDB/) - Banco de dados client-side
- [Cache API](https://w3c.github.io/ServiceWorker/#cache-objects) - Interface de cache

#### **Guias e Best Practices**
- [PWA Checklist](https://web.dev/pwa-checklist/) - Google Web.dev
- [Progressive Web Apps](https://developer.mozilla.org/docs/Web/Progressive_web_apps) - MDN
- [Workbox](https://developers.google.com/web/tools/workbox) - Google PWA Tools
- [App Shell Architecture](https://developers.google.com/web/fundamentals/architecture/app-shell)

### Ferramentas de Desenvolvimento

#### **Debugging PWAs**
- **Chrome DevTools**: Application tab, Service Workers, Storage
- **Firefox Developer Tools**: Service Workers, Storage Inspector  
- **Lighthouse**: PWA auditing e performance
- **PWA Builder**: Microsoft PWA development tools

#### **Testing Tools**
- **Puppeteer**: Automated testing de PWAs
- **Workbox CLI**: Service Worker testing
- **Web App Manifest Validator**: Validação de manifest
- **PWA Testing Tools**: Ferramentas online de validação

## 🎯 Objetivos Acadêmicos Alcançados

### Competências Demonstradas

#### **1. Tecnologias Web Modernas**
- ✅ HTML5 semântico e acessível
- ✅ CSS3 avançado (Grid, Flexbox, variáveis)
- ✅ JavaScript ES6+ (classes, async/await, modules)
- ✅ APIs Web modernas (Service Worker, IndexedDB, Cache)

#### **2. Arquitetura de Software**
- ✅ Separação de responsabilidades (MVC pattern)
- ✅ Programação orientada a objetos
- ✅ Error handling e logging
- ✅ Performance optimization

#### **3. Experiência do Usuário**
- ✅ Design responsivo mobile-first
- ✅ Acessibilidade e usabilidade
- ✅ Progressive enhancement
- ✅ Offline-first approach

#### **4. Desenvolvimento PWA**
- ✅ Service Worker com estratégias de cache
- ✅ IndexedDB para persistência local
- ✅ Web App Manifest para instalação
- ✅ Funcionamento offline completo

### Requisitos da Disciplina Atendidos

#### **✅ HTML5 Cache API**
Implementado através do Service Worker com múltiplas estratégias:
- Cache First para recursos estáticos
- Network First para dados dinâmicos  
- Stale While Revalidate para atualizações em background

#### **✅ IndexedDB CRUD**
Sistema completo de gerenciamento de dados:
- **Create**: Adicionar novos itens com validação
- **Read**: Buscar itens com filtros e ordenação
- **Update**: Editar propriedades com transações seguras
- **Delete**: Remover itens individuais ou em lote

#### **✅ PWA Completo**
Aplicação totalmente instalável e funcional:
- Instalável no smartphone e desktop
- Funciona 100% offline após instalação
- Ícones e configurações para todas as plataformas
- Experiência nativa em dispositivos móveis

## 📄 Licença e Créditos

### Propósito Acadêmico
Este projeto foi desenvolvido exclusivamente para fins educacionais como parte do programa de pós-graduação em Desenvolvimento Mobile e Cloud Computing do INATEL.

### Tecnologias Open Source Utilizadas
- **Web Standards**: HTML5, CSS3, JavaScript (especificações abertas)
- **PWA APIs**: Service Workers, IndexedDB, Cache API (padrões W3C)
- **Development Tools**: VS Code, Chrome DevTools (ferramentas gratuitas)

### Referências Acadêmicas
- Material didático da disciplina DM122
- Documentação oficial do W3C e WHATWG
- Guias de best practices do Google Web.dev
- Recursos educacionais da Mozilla Developer Network (MDN)

---

**Desenvolvido por:** [Vagner Nogueira](https://github.com/vagnernogueira)  
**Disciplina:** DM122 - Desenvolvimento híbrido de aplicativos móveis  
**Instituição:** [INATEL](https://inatel.br/) - Pós-graduação em [Desenvolvimento Mobile e Cloud Computing](https://inatel.br/pos/desenvolvimento-mobile-e-cloud-computing)  
**Professor:** Ednardo David Segura  
**Data:** Novembro de 2025

## Istruções do Projeto Avaliativo

Desenvolvimento de uma Progressive Web App

O projeto a ser desenvolvido será uma Progressive Web App de tema livre que seja instalável no smartphone/desktop com sua execução totalmente offline após o processo de instalação através do "Service Worker", ou seja, independente de uma conexão com a internet.

### Requisitos gerais

Os requisitos para a elaboração do projeto de avaliação da disciplina DM122 estão descritos a seguir:

- Controle de versão: O projeto avaliativo deverá ser desenvolvido com o auxílio de um controlador de versão desde o seu início. Para esta atividade é recomendado o uso do serviço GitHub.

- Implantação: O projeto deverá ser implantado em um provedor de hospedagem e deverá estar acessível através de um endereço web.  GitHub Pages, Vercel ou Netlify são algumas das opções disponíveis.

- HTML5 Cache API: O projeto deverá fazer uso do Cache Storage para o armazenamento de arquivos estáticos.

- IndexedDB: Implementar um CRUD responsável por cadastrar, recuperar, atualizar e deletar informações no banco de dados IndexedDB.

### Entrega

O trabalho desenvolvido deve ser entregue até o dia 15/11/2025. O aluno deverá adicionar o link do GitHub juntamente com o domínio criado para acesso ao trabalho.

## Material de aula

 - PWA Intro: https://docs.google.com/presentation/d/19h_UOmtSIiEavhmHOA4qJ6ndpN7pEmiI6ymB1cc6_wk/edit?slide=id.p1#slide=id.p1

 - Web Storage: https://docs.google.com/presentation/d/1UqTO7fswhx2z2_j7urozSCYZwt5_aXLbCnRAq60uT0w/edit?slide=id.p1#slide=id.p1

 - AppShell: https://docs.google.com/presentation/d/12v_BAxqbqRQjNCqTZSzIwiY28Gha-h1vvbZh8gagBiE/edit?slide=id.p1#slide=id.p1

 - TODO List App: https://docs.google.com/presentation/d/19cAJ0jYJSbv0PDsFExGi0bztdT5AP7TjTQsAldq2_KM/edit?slide=id.p1#slide=id.p1

