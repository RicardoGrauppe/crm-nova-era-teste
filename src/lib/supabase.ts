import { createClient } from '@supabase/supabase-js'

// Read Supabase config from environment variables with safe fallbacks for local dev
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? 'https://gtaemxlylysxwqmaveof.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0YWVteGx5bHlzeHdxbWF2ZW9mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4OTg5MDAsImV4cCI6MjA3ODQ3NDkwMH0.-nC_Q2Q4DxafQ21DXlEI0_W-3ARyQjdbzL7k9PpML9g'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          nome: string
          cargo: string | null
          foto_url: string | null
          permissoes: Json
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          nome: string
          cargo?: string | null
          foto_url?: string | null
          permissoes?: Json
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          nome?: string
          cargo?: string | null
          foto_url?: string | null
          permissoes?: Json
          created_at?: string
        }
      }
      clientes: {
        Row: {
          id: string
          nome: string
          empresa: string | null
          email: string | null
          telefone: string | null
          status: 'Ativo' | 'Pausado' | 'Cancelado' | 'Onboarding'
          perfil_cliente: string | null
          data_inicio: string | null
          valor_mensal: number | null
          responsavel_interno: string | null
          origem: 'Prospecção' | 'Orgânico' | 'Indicação' | 'Ads'
          observacoes_gerais: string | null
          documentos_anexados: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          nome: string
          empresa?: string | null
          email?: string | null
          telefone?: string | null
          status?: 'Ativo' | 'Pausado' | 'Cancelado' | 'Onboarding'
          perfil_cliente?: string | null
          data_inicio?: string | null
          valor_mensal?: number | null
          responsavel_interno?: string | null
          origem?: 'Prospecção' | 'Orgânico' | 'Indicação' | 'Ads'
          observacoes_gerais?: string | null
          documentos_anexados?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nome?: string
          empresa?: string | null
          email?: string | null
          telefone?: string | null
          status?: 'Ativo' | 'Pausado' | 'Cancelado' | 'Onboarding'
          perfil_cliente?: string | null
          data_inicio?: string | null
          valor_mensal?: number | null
          responsavel_interno?: string | null
          origem?: 'Prospecção' | 'Orgânico' | 'Indicação' | 'Ads'
          observacoes_gerais?: string | null
          documentos_anexados?: Json
          created_at?: string
          updated_at?: string
        }
      }
      leads: {
        Row: {
          id: string
          nome_lead: string
          empresa: string | null
          email: string | null
          telefone: string | null
          etapa_funnel: 'Novo' | 'Contato' | 'Qualificação' | 'Apresentação' | 'Negociação' | 'Fechado'
          motivo_interesse: string | null
          valor_projetado: number | null
          responsavel: string | null
          data_criacao: string
          tag: string | null
          convertido: boolean
          cliente_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          nome_lead: string
          empresa?: string | null
          email?: string | null
          telefone?: string | null
          etapa_funnel?: 'Novo' | 'Contato' | 'Qualificação' | 'Apresentação' | 'Negociação' | 'Fechado'
          motivo_interesse?: string | null
          valor_projetado?: number | null
          responsavel?: string | null
          data_criacao?: string
          tag?: string | null
          convertido?: boolean
          cliente_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          nome_lead?: string
          empresa?: string | null
          email?: string | null
          telefone?: string | null
          etapa_funnel?: 'Novo' | 'Contato' | 'Qualificação' | 'Apresentação' | 'Negociação' | 'Fechado'
          motivo_interesse?: string | null
          valor_projetado?: number | null
          responsavel?: string | null
          data_criacao?: string
          tag?: string | null
          convertido?: boolean
          cliente_id?: string | null
          created_at?: string
        }
      }
      transacoes: {
        Row: {
          id: string
          id_cliente: string
          tipo: 'Receita' | 'Despesa'
          descricao: string
          data: string
          valor: number
          status_pagamento: 'Pago' | 'Pendente' | 'Atrasado' | 'Reembolsado'
          metodo_pagamento: string | null
          categoria: 'Mensalidade' | 'Setup' | 'Extra' | 'Investimento'
          comprovante_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          id_cliente: string
          tipo: 'Receita' | 'Despesa'
          descricao: string
          data: string
          valor: number
          status_pagamento: 'Pago' | 'Pendente' | 'Atrasado' | 'Reembolsado'
          metodo_pagamento?: string | null
          categoria?: 'Mensalidade' | 'Setup' | 'Extra' | 'Investimento'
          comprovante_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          id_cliente?: string
          tipo?: 'Receita' | 'Despesa'
          descricao?: string
          data?: string
          valor?: number
          status_pagamento?: 'Pago' | 'Pendente' | 'Atrasado' | 'Reembolsado'
          metodo_pagamento?: string | null
          categoria?: 'Mensalidade' | 'Setup' | 'Extra' | 'Investimento'
          comprovante_url?: string | null
          created_at?: string
        }
      }
      processos: {
        Row: {
          id: string
          titulo: string
          descricao_longa: string | null
          categoria: 'Onboarding' | 'Financeiro' | 'Tráfego' | 'Vendas' | 'Suporte'
          nivel_operacional: 'Básico' | 'Intermediário' | 'Avançado'
          autor: string | null
          data_ultima_atualizacao: string
          anexos: Json
          created_at: string
        }
        Insert: {
          id?: string
          titulo: string
          descricao_longa?: string | null
          categoria?: 'Onboarding' | 'Financeiro' | 'Tráfego' | 'Vendas' | 'Suporte'
          nivel_operacional?: 'Básico' | 'Intermediário' | 'Avançado'
          autor?: string | null
          data_ultima_atualizacao?: string
          anexos?: Json
          created_at?: string
        }
        Update: {
          id?: string
          titulo?: string
          descricao_longa?: string | null
          categoria?: 'Onboarding' | 'Financeiro' | 'Tráfego' | 'Vendas' | 'Suporte'
          nivel_operacional?: 'Básico' | 'Intermediário' | 'Avançado'
          autor?: string | null
          data_ultima_atualizacao?: string
          anexos?: Json
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}