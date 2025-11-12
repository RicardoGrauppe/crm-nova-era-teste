## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Supabase Client SDK]
    C --> D[Supabase Auth]
    C --> E[Supabase Database]
    C --> F[Supabase Storage]
    
    subgraph "Frontend Layer"
        B
        G[React Router]
        H[React Query]
        I[Chart.js]
        J[React Beautiful DnD]
    end
    
    subgraph "Service Layer (Supabase)"
        D
        E
        F
        K[Database Functions]
        L[Row Level Security]
    end
```

## 2. Technology Description

- **Frontend**: React@18 + tailwindcss@3 + vite
- **Initialization Tool**: vite-init
- **Backend**: Supabase (BaaS completo)
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage (para documentos)
- **State Management**: React Query + Context API
- **UI Components**: Headless UI + Tailwind
- **Charts**: Chart.js + react-chartjs-2
- **Drag & Drop**: react-beautiful-dnd

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| / | Dashboard Geral com métricas e gráficos |
| /login | Página de autenticação de usuários |
| /financeiro | Gestão de transações financeiras |
| /clientes | Lista e gestão de clientes |
| /clientes/:id | Detalhes individuais do cliente |
| /prospeccao | Funil Kanban de leads |
| /processos | Wiki interna com SOPs |
| /configuracoes | Configurações do sistema (admin) |

## 4. API definitions

### 4.1 Core API - Clientes

```
GET /api/clientes
```

Response:
```json
{
  "data": [
    {
      "id": "uuid",
      "nome": "Nome do Cliente",
      "empresa": "Empresa Ltda",
      "email": "cliente@empresa.com",
      "telefone": "+55 11 99999-9999",
      "status": "Ativo",
      "perfil_cliente": "nicho",
      "data_inicio": "2024-01-01",
      "valor_mensal": 5000.00,
      "responsavel_interno": "uuid",
      "origem": "Prospecção",
      "observacoes_gerais": "Texto",
      "documentos_anexados": ["url1", "url2"]
    }
  ]
}
```

```
POST /api/clientes
```

Request:
```json
{
  "nome": "Novo Cliente",
  "empresa": "Nova Empresa",
  "email": "novo@empresa.com",
  "telefone": "+55 11 99999-9999",
  "status": "Onboarding",
  "valor_mensal": 3000.00,
  "responsavel_interno": "uuid",
  "origem": "Indicação"
}
```

### 4.2 Core API - Prospecção

```
GET /api/leads
```

```
POST /api/leads
```

```
PUT /api/leads/:id/etapa
```

Request:
```json
{
  "etapa_funnel": "Fechado",
  "valor_projetado": 10000.00
}
```

### 4.3 Core API - Financeiro

```
GET /api/transacoes
```

Query Params: `cliente_id`, `data_inicio`, `data_fim`, `categoria`

```
POST /api/transacoes
```

Request:
```json
{
  "id_cliente": "uuid",
  "tipo": "Receita",
  "descricao": "Mensalidade Janeiro",
  "data": "2024-01-01",
  "valor": 5000.00,
  "status_pagamento": "Pago",
  "metodo_pagamento": "Stripe",
  "categoria": "Mensalidade"
}
```

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client / Frontend] --> B[Supabase Client SDK]
    B --> C[Row Level Security]
    C --> D[Database Functions]
    D --> E[(PostgreSQL)]
    
    subgraph "Supabase Backend"
        C
        D
        F[Storage Service]
        G[Auth Service]
        H[Realtime]
    end
    
    D --> I[Automated Triggers]
    I --> J[Lead Conversion]
    I --> K[Financial Updates]
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USERS ||--o{ CLIENTES : gerencia
    USERS ||--o{ LEADS : responsavel
    CLIENTES ||--o{ TRANSACOES : possui
    CLIENTES ||--o{ DOCUMENTOS : anexa
    LEADS ||--o| CLIENTES : converte
    PROCESSOS ||--o{ CATEGORIAS : pertence

    USERS {
        uuid id PK
        string email UK
        string nome
        string cargo
        string foto_url
        json permissoes
        timestamp created_at
    }
    
    CLIENTES {
        uuid id PK
        string nome
        string empresa
        string email
        string telefone
        string status
        string perfil_cliente
        date data_inicio
        decimal valor_mensal
        uuid responsavel_interno FK
        string origem
        text observacoes_gerais
        json documentos_anexados
        timestamp created_at
        timestamp updated_at
    }
    
    LEADS {
        uuid id PK
        string nome_lead
        string empresa
        string email
        string telefone
        string etapa_funnel
        text motivo_interesse
        decimal valor_projetado
        uuid responsavel FK
        timestamp data_criacao
        string tag
        boolean convertido
        uuid cliente_id FK
        timestamp created_at
    }
    
    TRANSACOES {
        uuid id PK
        uuid id_cliente FK
        string tipo
        string descricao
        date data
        decimal valor
        string status_pagamento
        string metodo_pagamento
        string categoria
        string comprovante_url
        timestamp created_at
    }
    
    PROCESSOS {
        uuid id PK
        string titulo
        text descricao_longa
        string categoria
        string nivel_operacional
        uuid autor FK
        timestamp data_ultima_atualizacao
        json anexos
        timestamp created_at
    }
```

### 6.2 Data Definition Language

**Tabela de Usuários (users)**
```sql
-- create table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    nome VARCHAR(100) NOT NULL,
    cargo VARCHAR(50),
    foto_url TEXT,
    permissoes JSONB DEFAULT '{"role": "colaborador"}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- grant permissions
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
```

**Tabela de Clientes (clientes)**
```sql
-- create table
CREATE TABLE clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(255) NOT NULL,
    empresa VARCHAR(255),
    email VARCHAR(255),
    telefone VARCHAR(50),
    status VARCHAR(20) CHECK (status IN ('Ativo', 'Pausado', 'Cancelado', 'Onboarding')),
    perfil_cliente VARCHAR(100),
    data_inicio DATE,
    valor_mensal DECIMAL(10,2) DEFAULT 0,
    responsavel_interno UUID REFERENCES users(id),
    origem VARCHAR(50) CHECK (origem IN ('Prospecção', 'Orgânico', 'Indicação', 'Ads')),
    observacoes_gerais TEXT,
    documentos_anexados JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_clientes_status ON clientes(status);
CREATE INDEX idx_clientes_responsavel ON clientes(responsavel_interno);

-- grant permissions
GRANT SELECT ON clientes TO anon;
GRANT ALL PRIVILEGES ON clientes TO authenticated;
```

**Tabela de Leads (leads)**
```sql
-- create table
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_lead VARCHAR(255) NOT NULL,
    empresa VARCHAR(255),
    email VARCHAR(255),
    telefone VARCHAR(50),
    etapa_funnel VARCHAR(20) CHECK (etapa_funnel IN ('Novo', 'Contato', 'Qualificação', 'Apresentação', 'Negociação', 'Fechado')),
    motivo_interesse TEXT,
    valor_projetado DECIMAL(10,2) DEFAULT 0,
    responsavel UUID REFERENCES users(id),
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    tag VARCHAR(50),
    convertido BOOLEAN DEFAULT FALSE,
    cliente_id UUID REFERENCES clientes(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_leads_etapa ON leads(etapa_funnel);
CREATE INDEX idx_leads_responsavel ON leads(responsavel);
CREATE INDEX idx_leads_convertido ON leads(convertido);

-- grant permissions
GRANT SELECT ON leads TO anon;
GRANT ALL PRIVILEGES ON leads TO authenticated;
```

**Tabela de Transações (transacoes)**
```sql
-- create table
CREATE TABLE transacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_cliente UUID NOT NULL REFERENCES clientes(id),
    tipo VARCHAR(20) CHECK (tipo IN ('Receita', 'Despesa')),
    descricao VARCHAR(255) NOT NULL,
    data DATE NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    status_pagamento VARCHAR(20) CHECK (status_pagamento IN ('Pago', 'Pendente', 'Atrasado', 'Reembolsado')),
    metodo_pagamento VARCHAR(50),
    categoria VARCHAR(50) CHECK (categoria IN ('Mensalidade', 'Setup', 'Extra', 'Investimento')),
    comprovante_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_transacoes_cliente ON transacoes(id_cliente);
CREATE INDEX idx_transacoes_data ON transacoes(data);
CREATE INDEX idx_transacoes_tipo ON transacoes(tipo);

-- grant permissions
GRANT SELECT ON transacoes TO anon;
GRANT ALL PRIVILEGES ON transacoes TO authenticated;
```

**Tabela de Processos (processos)**
```sql
-- create table
CREATE TABLE processos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo VARCHAR(255) NOT NULL,
    descricao_longa TEXT,
    categoria VARCHAR(50) CHECK (categoria IN ('Onboarding', 'Financeiro', 'Tráfego', 'Vendas', 'Suporte')),
    nivel_operacional VARCHAR(20) CHECK (nivel_operacional IN ('Básico', 'Intermediário', 'Avançado')),
    autor UUID REFERENCES users(id),
    data_ultima_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    anexos JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create indexes
CREATE INDEX idx_processos_categoria ON processos(categoria);
CREATE INDEX idx_processos_nivel ON processos(nivel_operacional);

-- grant permissions
GRANT SELECT ON processos TO anon;
GRANT ALL PRIVILEGES ON processos TO authenticated;
```

### 6.3 Database Functions & Triggers

**Função para converter lead em cliente**
```sql
CREATE OR REPLACE FUNCTION converter_lead_em_cliente()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.etapa_funnel = 'Fechado' AND OLD.etapa_funnel != 'Fechado' THEN
        -- Criar cliente a partir do lead
        INSERT INTO clientes (nome, empresa, email, telefone, status, origem, data_inicio, created_at)
        VALUES (NEW.nome_lead, NEW.empresa, NEW.email, NEW.telefone, 'Ativo', 'Prospecção', CURRENT_DATE, NOW())
        RETURNING id INTO NEW.cliente_id;
        
        -- Marcar lead como convertido
        NEW.convertido := TRUE;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger
CREATE TRIGGER trigger_converter_lead
    BEFORE UPDATE ON leads
    FOR EACH ROW
    EXECUTE FUNCTION converter_lead_em_cliente();
```

**Função para atualizar status financeiro**
```sql
CREATE OR REPLACE FUNCTION atualizar_status_financeiro()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'Cancelado' THEN
        -- Atualizar transações pendentes do cliente
        UPDATE transacoes 
        SET status_pagamento = 'Cancelado' 
        WHERE id_cliente = NEW.id 
        AND status_pagamento IN ('Pendente', 'Atrasado');
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger
CREATE TRIGGER trigger_status_financeiro
    AFTER UPDATE ON clientes
    FOR EACH ROW
    EXECUTE FUNCTION atualizar_status_financeiro();
```