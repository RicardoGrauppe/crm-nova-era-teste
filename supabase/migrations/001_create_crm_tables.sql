-- Tabela de Usuários (users)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    nome VARCHAR(100) NOT NULL,
    cargo VARCHAR(50),
    foto_url TEXT,
    permissoes JSONB DEFAULT '{"role": "colaborador"}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Clientes (clientes)
CREATE TABLE IF NOT EXISTS clientes (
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

-- Tabela de Leads (leads)
CREATE TABLE IF NOT EXISTS leads (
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

-- Tabela de Transações (transacoes)
CREATE TABLE IF NOT EXISTS transacoes (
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

-- Tabela de Processos (processos)
CREATE TABLE IF NOT EXISTS processos (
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

-- Criar índices
CREATE INDEX IF NOT EXISTS idx_clientes_status ON clientes(status);
CREATE INDEX IF NOT EXISTS idx_clientes_responsavel ON clientes(responsavel_interno);
CREATE INDEX IF NOT EXISTS idx_leads_etapa ON leads(etapa_funnel);
CREATE INDEX IF NOT EXISTS idx_leads_responsavel ON leads(responsavel);
CREATE INDEX IF NOT EXISTS idx_leads_convertido ON leads(convertido);
CREATE INDEX IF NOT EXISTS idx_transacoes_cliente ON transacoes(id_cliente);
CREATE INDEX IF NOT EXISTS idx_transacoes_data ON transacoes(data);
CREATE INDEX IF NOT EXISTS idx_transacoes_tipo ON transacoes(tipo);
CREATE INDEX IF NOT EXISTS idx_processos_categoria ON processos(categoria);
CREATE INDEX IF NOT EXISTS idx_processos_nivel ON processos(nivel_operacional);

-- Função para converter lead em cliente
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

-- Trigger para converter lead
CREATE TRIGGER trigger_converter_lead
    BEFORE UPDATE ON leads
    FOR EACH ROW
    EXECUTE FUNCTION converter_lead_em_cliente();

-- Função para atualizar status financeiro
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

-- Trigger para status financeiro
CREATE TRIGGER trigger_status_financeiro
    AFTER UPDATE ON clientes
    FOR EACH ROW
    EXECUTE FUNCTION atualizar_status_financeiro();

-- Grant permissions
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT SELECT ON clientes TO anon;
GRANT ALL PRIVILEGES ON clientes TO authenticated;
GRANT SELECT ON leads TO anon;
GRANT ALL PRIVILEGES ON leads TO authenticated;
GRANT SELECT ON transacoes TO anon;
GRANT ALL PRIVILEGES ON transacoes TO authenticated;
GRANT SELECT ON processos TO anon;
GRANT ALL PRIVILEGES ON processos TO authenticated;