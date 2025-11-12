import { supabase } from '../lib/supabase'

// Função para converter lead em cliente quando fechado
export async function converterLeadParaCliente(leadId: string) {
  try {
    // Buscar lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .single()

    if (leadError) throw leadError
    if (!lead) throw new Error('Lead não encontrado')

    // Criar cliente a partir do lead
    const { data: cliente, error: clienteError } = await supabase
      .from('clientes')
      .insert([{
        nome: lead.nome,
        email: lead.email,
        telefone: lead.telefone,
        empresa: lead.empresa || 'Não informada',
        cnpj: lead.cnpj,
        segmento: lead.segmento,
        endereco: lead.endereco,
        observacoes: `Convertido do lead: ${lead.observacoes || ''}`,
        data_conversao: new Date().toISOString(),
        status: 'Ativo'
      }])
      .select()
      .single()

    if (clienteError) throw clienteError

    // Atualizar lead como convertido
    const { error: updateError } = await supabase
      .from('leads')
      .update({ 
        status: 'Convertido',
        data_conversao: new Date().toISOString()
      })
      .eq('id', leadId)

    if (updateError) throw updateError

    // Criar transação inicial se houver valor
    if (lead.valor_proposta && lead.valor_proposta > 0) {
      await supabase
        .from('transacoes')
        .insert([{
          id_cliente: cliente.id,
          tipo: 'Receita',
          descricao: `Setup - ${lead.nome}`,
          valor: lead.valor_proposta,
          data: new Date().toISOString(),
          status_pagamento: 'Pendente',
          categoria: 'Setup',
          metodo_pagamento: lead.forma_pagamento || 'Não definido'
        }])
    }

    return { success: true, cliente }
  } catch (error) {
    console.error('Erro ao converter lead:', error)
    return { success: false, error }
  }
}

// Função para atualizar status de pagamento de transações
export async function atualizarStatusPagamento(transacaoId: string, novoStatus: string) {
  try {
    const { data, error } = await supabase
      .from('transacoes')
      .update({ status_pagamento: novoStatus })
      .eq('id', transacaoId)
      .select()
      .single()

    if (error) throw error

    return { success: true, transacao: data }
  } catch (error) {
    console.error('Erro ao atualizar status:', error)
    return { success: false, error }
  }
}

// Função para criar tarefa de follow-up
export async function criarTarefaFollowUp(leadId: string, dataFollowUp: string, observacoes: string) {
  try {
    // Criar processo de follow-up
    const { data, error } = await supabase
      .from('processos')
      .insert([{
        titulo: `Follow-up: ${observacoes}`,
        descricao: `Tarefa de follow-up para lead ID: ${leadId}`,
        categoria: 'Vendas',
        frequencia: 'Única',
        responsavel: 'Sistema',
        data_criacao: new Date().toISOString()
      }])
      .select()
      .single()

    if (error) throw error

    return { success: true, processo: data }
  } catch (error) {
    console.error('Erro ao criar tarefa:', error)
    return { success: false, error }
  }
}

// Função para enviar notificações
export async function enviarNotificacao(titulo: string, mensagem: string, tipo: 'info' | 'warning' | 'error' | 'success' = 'info') {
  // Aqui você pode integrar com serviços de notificação
  // Por enquanto, vamos apenas logar
  console.log(`[${tipo.toUpperCase()}] ${titulo}: ${mensagem}`)
  
  // No futuro, pode ser integrado com:
  // - Email
  // - Push notifications
  // - Slack
  // - WhatsApp Business API
}

// Função principal de automação - executada periodicamente
export async function executarAutomacoes() {
  try {
    console.log('Executando automações...')

    // 1. Verificar leads sem contato há mais de 3 dias
    const tresDiasAtras = new Date()
    tresDiasAtras.setDate(tresDiasAtras.getDate() - 3)

    const { data: leadsSemContato } = await supabase
      .from('leads')
      .select('*')
      .eq('status', 'Novo')
      .lt('data_criacao', tresDiasAtras.toISOString())

    if (leadsSemContato && leadsSemContato.length > 0) {
      for (const lead of leadsSemContato) {
        await enviarNotificacao(
          'Lead sem contato',
          `Lead ${lead.nome} da empresa ${lead.empresa} está sem contato há mais de 3 dias`,
          'warning'
        )
      }
    }

    // 2. Verificar transações pendentes há mais de 7 dias
    const seteDiasAtras = new Date()
    seteDiasAtras.setDate(seteDiasAtras.getDate() - 7)

    const { data: transacoesPendentes } = await supabase
      .from('transacoes')
      .select('*')
      .eq('status_pagamento', 'Pendente')
      .lt('data', seteDiasAtras.toISOString())

    if (transacoesPendentes && transacoesPendentes.length > 0) {
      for (const transacao of transacoesPendentes) {
        await atualizarStatusPagamento(transacao.id, 'Atrasado')
        await enviarNotificacao(
          'Pagamento atrasado',
          `Transação de R$ ${transacao.valor} está atrasada há mais de 7 dias`,
          'error'
        )
      }
    }

    // 3. Verificar clientes inativos há mais de 30 dias
    const trintaDiasAtras = new Date()
    trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30)

    const { data: clientesInativos } = await supabase
      .from('clientes')
      .select('*')
      .eq('status', 'Ativo')
      .lt('data_atualizacao', trintaDiasAtras.toISOString())

    if (clientesInativos && clientesInativos.length > 0) {
      for (const cliente of clientesInativos) {
        await enviarNotificacao(
          'Cliente inativo',
          `Cliente ${cliente.nome} está inativo há mais de 30 dias`,
          'info'
        )
      }
    }

    console.log('Automações concluídas com sucesso!')
  } catch (error) {
    console.error('Erro ao executar automações:', error)
    await enviarNotificacao(
      'Erro nas automações',
      'Ocorreu um erro ao executar as automações do sistema',
      'error'
    )
  }
}

// Configurar execução periódica (a cada 1 hora)
// Nota: Em produção, isso deve ser feito via cron job ou serviço de agendamento
export function iniciarAutomacoes() {
  // Executar imediatamente
  executarAutomacoes()
  
  // Agendar execução a cada hora
  setInterval(executarAutomacoes, 60 * 60 * 1000)
  
  console.log('Automações iniciadas - execução a cada 1 hora')
}