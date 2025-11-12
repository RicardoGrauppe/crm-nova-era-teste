# CRM HubSpot - Sistema de Gestão de Clientes

Um sistema completo de CRM (Customer Relationship Management) desenvolvido com React, TypeScript, Tailwind CSS e Supabase, inspirado no design do HubSpot e ClickUp.

## 🚀 Funcionalidades

### ✅ Implementadas

- **Sistema de Autenticação**
  - Login e cadastro de usuários
  - Integração com Supabase Auth
  - Proteção de rotas

- **Dashboard Interativo**
  - Cards de métricas com gradientes modernos
  - Gráficos de evolução de receita (Chart.js)
  - Distribuição por categorias
  - Tabelas resumo de clientes e leads

- **Gestão de Clientes**
  - Tabela completa com busca e filtros
  - Modal de criação/edição
  - Status personalizados (Ativo, Onboarding, Pausado, Cancelado)

- **Funil de Prospecção (Kanban)**
  - Drag and drop entre etapas
  - Etapas: Novo Lead, Qualificação, Negociação, Fechado
  - Conversão automática de lead para cliente

- **Gestão Financeira**
  - Controle de receitas e despesas
  - Gráficos de evolução financeira
  - Filtros por período e categoria
  - Cálculo automático de lucro

- **Wiki de Processos**
  - Sistema de documentação interna
  - Categorias e busca
  - Editor de processos

- **Automações Inteligentes**
  - Conversão automática de leads fechados
  - Notificações de clientes inativos
  - Alertas de transações vencidas
  - Execução periódica de tarefas

- **Design Moderno & Responsivo**
  - Gradientes e animações suaves
  - Layout estilo ClickUp/HubSpot
  - Totalmente responsivo
  - Ícones consistentes (Heroicons)

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React 18 + TypeScript
- **Estilização:** Tailwind CSS
- **Gráficos:** Chart.js + React Chart.js 2
- **Estado:** React Query (TanStack Query)
- **Backend:** Supabase (PostgreSQL + Auth + Realtime)
- **Ícones:** Heroicons
- **Notificações:** Sonner
- **Drag & Drop:** React Beautiful DnD

## 📦 Instalação

1. **Clone o repositório**
   ```bash
   git clone [url-do-repositorio]
   cd crm-hubspot
   ```

2. **Instale as dependências**
   ```bash
   npm install
   # ou
   pnpm install
   ```

3. **Configure o Supabase**
   - Crie um projeto no [Supabase](https://supabase.com)
   - Configure as tabelas usando os schemas fornecidos
   - Copie as chaves de API para o arquivo `.env`

4. **Configure as variáveis de ambiente**
   ```bash
   cp .env.example .env
   ```
   
   Preencha com suas chaves do Supabase:
   ```
   VITE_SUPABASE_URL=sua-url-do-supabase
   VITE_SUPABASE_ANON_KEY=sua-chave-anon
   ```

5. **Execute o projeto**
   ```bash
   npm run dev
   # ou
   pnpm dev
   ```

## 🗄️ Estrutura do Banco de Dados

### Tabelas Principais

- **clientes** - Cadastro de clientes
- **leads** - Prospecções e oportunidades
- **transacoes** - Movimentações financeiras
- **processos** - Documentação e wikis
- **tarefas** - Atividades e follow-ups

### Automações

O sistema inclui automações que rodam periodicamente:

- **Conversão de Leads:** Leads na etapa "Fechado" são automaticamente convertidos em clientes
- **Follow-up de Leads:** Alerta sobre leads sem contato há mais de 7 dias
- **Clientes Inativos:** Notifica sobre clientes sem interação há 30 dias
- **Transações Vencidas:** Alerta sobre pagamentos pendentes

## 🎨 Personalização

### Cores e Estilos

O sistema usa gradientes modernos que podem ser personalizados em:
- `tailwind.config.js` - Configurações globais
- Componentes individuais - Classes Tailwind

### Ícones

Todos os ícones são importados do Heroicons e podem ser facilmente substituídos.

### Métricas do Dashboard

As métricas são calculadas dinamicamente baseadas nos dados do banco. Você pode adicionar novas métricas editando o componente `Dashboard.tsx`.

## 🔒 Segurança

- Autenticação via Supabase Auth
- Rotas protegidas com contexto de autenticação
- Validações de formulário
- Proteção contra SQL injection via Supabase

## 📱 Responsividade

O sistema é totalmente responsivo com breakpoints em:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👥 Autor

Desenvolvido com ❤️ para gestão empresarial moderna.

---

**Nota:** Este é um projeto de demonstração com funcionalidades reais. Em produção, considere adicionar mais camadas de segurança, validações e testes.