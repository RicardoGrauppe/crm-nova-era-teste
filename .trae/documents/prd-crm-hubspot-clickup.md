## 1. Product Overview
CRM completo que combina a visão comercial do HubSpot com a organização de processos do ClickUp. O sistema gerencia clientes, prospecção, financeiro e processos internos em uma plataforma unificada e responsiva.

- Resolve o problema de gestão dispersa de clientes e processos
- Para equipes comerciais e operacionais que precisam de visão integrada
- Oferece automação de funil de vendas e gestão financeira integrada

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Colaborador | Email registration | Acesso apenas clientes atribuídos |
| Gestor | Admin assignment | Visão total de todos os módulos |
| Financeiro | Admin assignment | Acesso restrito a Financeiro + Clientes |

### 2.2 Feature Module
O CRM consiste nas seguintes páginas principais:

1. **Dashboard Geral**: Visão geral com cards de métricas e gráficos de desempenho
2. **Financeiro**: Gestão de receitas, despesas, com filtros e gráficos financeiros
3. **Clientes**: Tabela de clientes com informações detalhadas e gestão individual
4. **Prospecção**: Funil Kanban com drag & drop para gestão de leads
5. **Processos**: Wiki interna com SOPs e documentação operacional

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Dashboard Geral | Cards de Métricas | Exibir Clientes Ativos, Receita Mensal, Leads Abertos com atualização em tempo real |
| Dashboard Geral | Gráficos | Mostrar gráfico de linha para receita temporal e pizza para categorias financeiras |
| Dashboard Geral | Filtros | Permitir filtro por período para ajustar visualizações |
| Financeiro | Cards Resumo | Apresentar Receita, Despesas, Lucro e Pendências com totais calculados |
| Financeiro | Tabela Transações | Listar todas transações com filtros por período e categoria |
| Financeiro | Adicionar Transação | Modal para criar nova transação com todos campos obrigatórios |
| Financeiro | Gráficos | Exibir visualizações de linha e pizza para análise financeira |
| Clientes | Tabela Principal | Listar clientes com busca e filtros por Nome, Status, Valor, Responsável |
| Clientes | Adicionar Cliente | Modal com formulário completo para novo cadastro |
| Clientes | Detalhe Cliente | Página individual com informações gerais, financeiro, documentos e notas |
| Clientes | Status Editável | Permitir mudança de status com atualização automática de dados relacionados |
| Prospecção | Kanban Board | Exibir leads em colunas por etapa do funil com drag & drop |
| Prospecção | Cards Lead | Mostrar nome, empresa, valor projetado e responsável em cada card |
| Prospecção | Automação Conversão | Criar cliente automaticamente quando lead movido para "Fechado" |
| Prospecção | Gráfico Funil | Visualizar número de leads por etapa do funil |
| Processos | Busca Global | Permitir pesquisa em todos documentos e SOPs |
| Processos | Cards Documentos | Exibir cards com título e descrição breve por categoria |
| Processos | Visualização Completa | Abrir documento com conteúdo completo, anexos e metadados |

## 3. Core Process

### Fluxo Principal de Usuário
1. Usuário acessa Dashboard para visão geral do negócio
2. Navega para Prospecção para gerenciar leads no funil Kanban
3. Ao fechar lead, sistema automaticamente cria cliente
4. Acessa página do cliente para gerenciar informações e financeiro
5. Consulta Processos para seguir SOPs operacionais

### Fluxo de Automações
- Lead "Fechado" → Criação automática de Cliente
- Cliente "Cancelado" → Marcação de financeiro como inativo
- Dashboard atualiza métricas em tempo real
- Financeiro calcula totais por cliente automaticamente

```mermaid
graph TD
  A[Dashboard Geral] --> B[Prospecção]
  B --> C[Cliente Criado]
  C --> D[Página Cliente]
  D --> E[Financeiro]
  A --> F[Clientes]
  A --> G[Processos]
  B -.-> H[Automação: Lead Fechado]
  H -.-> C
```

## 4. User Interface Design

### 4.1 Design Style
- **Cores Primárias**: Azul HubSpot (#0091ae) e Cinza ClickUp (#7B68EE)
- **Cores Secundárias**: Verde para sucesso, Vermelho para alertas, Amarelo para avisos
- **Botões**: Estilo arredondado com sombra suave, hover effects suaves
- **Fontes**: Inter para textos, Roboto para títulos
- **Layout**: Sidebar fixa tipo ClickUp, cards com shadow leve, badges coloridas estilo HubSpot
- **Ícones**: Feather Icons ou Heroicons para consistência

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Dashboard Geral | Cards Métricas | Cards retangulares com bordas arredondadas, ícones grandes, números em negrito, cores por tipo |
| Dashboard Geral | Gráficos | Gráficos responsivos com Chart.js, cores da paleta principal, tooltips interativos |
| Financeiro | Tabela | Tabela limpa com zebra striping, badges coloridas por status, ações em dropdown |
| Clientes | Detalhes | Layout em cards separados por seção, formulários com labels acima, botões primários em azul |
| Prospecção | Kanban | Colunas com fundo cinza claro, cards com bordas coloridas por prioridade, drag cursor |
| Processos | Wiki | Cards grid responsivo, busca sticky no topo, categorias como filtros pill |

### 4.3 Responsiveness
- Desktop-first com breakpoints para tablet (768px) e mobile (480px)
- Sidebar colapsável em telas menores
- Tabelas horizontalmente scrolláveis em mobile
- Kanban transforma em lista vertical em telas pequenas
- Cards empilham verticalmente em mobile
- Touch optimization para drag & drop em dispositivos móveis