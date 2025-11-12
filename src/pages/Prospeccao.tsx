import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd'
import { PlusIcon, PencilIcon } from '@heroicons/react/24/outline'
import { toast } from 'sonner'
import { converterLeadParaCliente } from '../utils/automacoes'

const etapasFunnel = [
  { id: 'Novo', titulo: 'Novo', cor: 'bg-gray-100' },
  { id: 'Contato', titulo: 'Contato', cor: 'bg-blue-100' },
  { id: 'Qualificação', titulo: 'Qualificação', cor: 'bg-yellow-100' },
  { id: 'Apresentação', titulo: 'Apresentação', cor: 'bg-purple-100' },
  { id: 'Negociação', titulo: 'Negociação', cor: 'bg-orange-100' },
  { id: 'Fechado', titulo: 'Fechado', cor: 'bg-green-100' },
]

export default function Prospeccao() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<any>(null)

  // Buscar leads
  const { data: leads } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    }
  })

  // Atualizar lead (incluindo mudança de etapa)
  const updateLead = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const payload = {
        ...data,
        responsavel: data?.responsavel?.trim() ? data.responsavel : null,
      }
      const { error } = await supabase
        .from('leads')
        .update(payload)
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      toast.success('Lead atualizado com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao atualizar lead')
    }
  })

  // Criar/Editar lead
  const createLead = useMutation({
    mutationFn: async (leadData: any) => {
      const payload = {
        ...leadData,
        responsavel: leadData?.responsavel?.trim() ? leadData.responsavel : null,
      }
      if (editingLead) {
        const { error } = await supabase
          .from('leads')
          .update(payload)
          .eq('id', editingLead.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('leads')
          .insert([payload])
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      setIsModalOpen(false)
      setEditingLead(null)
      toast.success(editingLead ? 'Lead atualizado com sucesso!' : 'Lead criado com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao salvar lead')
    }
  })

  // Função para mover lead entre etapas
  const moverLead = useMutation({
    mutationFn: async ({ leadId, novaEtapa }: { leadId: string; novaEtapa: string }) => {
      // Se estiver movendo para "Fechado", converter para cliente
      if (novaEtapa === 'Fechado') {
        const resultado = await converterLeadParaCliente(leadId)
        if (!resultado.success) {
          throw new Error('Erro ao converter lead para cliente')
        }
      }

      const { error } = await supabase
        .from('leads')
        .update({ 
          etapa_funnel: novaEtapa,
          data_atualizacao: new Date().toISOString()
        })
        .eq('id', leadId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      toast.success('Lead movido com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao mover lead')
    }
  })

  const handleDragEnd = (result: any) => {
    if (!result.destination) return

    const { source, destination, draggableId } = result

    if (source.droppableId !== destination.droppableId) {
      // Mover lead entre etapas
      moverLead.mutate({
        leadId: draggableId,
        novaEtapa: destination.droppableId
      })
    }
  }

  // Função para lidar com drag and drop
  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result

    // Se não houver destino ou for o mesmo lugar, não faz nada
    if (!destination || destination.droppableId === source.droppableId) {
      return
    }

    // Atualizar a etapa do lead
    const newEtapa = destination.droppableId
    updateLead.mutate({
      id: draggableId,
      data: { etapa_funnel: newEtapa }
    })
  }

  const openModal = (lead?: any) => {
    setEditingLead(lead)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingLead(null)
  }

  // Organizar leads por etapa
  const leadsPorEtapa = etapasFunnel.reduce((acc, etapa) => {
    acc[etapa.id] = leads?.filter(lead => lead.etapa_funnel === etapa.id) || []
    return acc
  }, {} as Record<string, any[]>)

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Prospecção</h1>
          <p className="text-gray-600 mt-1">Gerencie seus leads no funil de vendas</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Novo Lead
        </button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {etapasFunnel.map((etapa) => (
            <div key={etapa.id} className="flex-shrink-0 w-80">
              <div className={`${etapa.cor} rounded-t-lg p-3`}>
                <h3 className="font-semibold text-gray-800">{etapa.titulo}</h3>
                <p className="text-sm text-gray-600">
                  {leadsPorEtapa[etapa.id]?.length || 0} leads
                </p>
              </div>
              
              <Droppable droppableId={etapa.id}>
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={`bg-gray-100 rounded-b-lg p-3 min-h-96 ${
                      snapshot.isDraggingOver ? 'bg-gray-200' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      {leadsPorEtapa[etapa.id]?.map((lead, index) => (
                        <Draggable key={lead.id} draggableId={lead.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`bg-white p-4 rounded-lg shadow-sm border-l-4 cursor-move ${
                                lead.valor_projetado > 10000 ? 'border-red-400' :
                                lead.valor_projetado > 5000 ? 'border-yellow-400' :
                                'border-green-400'
                              } ${snapshot.isDragging ? 'shadow-lg rotate-2' : ''}`}
                            >
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-medium text-gray-900">{lead.nome_lead}</h4>
                                <button
                                  onClick={() => openModal(lead)}
                                  className="text-gray-400 hover:text-gray-600"
                                >
                                  <PencilIcon className="w-4 h-4" />
                                </button>
                              </div>
                              
                              <p className="text-sm text-gray-600 mb-2">{lead.empresa}</p>
                              
                              {lead.valor_projetado && (
                                <p className="text-sm font-medium text-green-600 mb-2">
                                  R$ {lead.valor_projetado.toLocaleString('pt-BR')}
                                </p>
                              )}
                              
                              {lead.responsavel && (
                                <p className="text-xs text-gray-500 mb-2">
                                  Responsável: {lead.responsavel}
                                </p>
                              )}
                              
                              {lead.tag && (
                                <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                                  {lead.tag}
                                </span>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                    </div>
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Modal */}
      {isModalOpen && (
        <LeadModal
          lead={editingLead}
          onClose={closeModal}
          onSave={(data) => editingLead ? updateLead.mutate({ id: editingLead.id, data }) : createLead.mutate(data)}
          isLoading={createLead.isPending || updateLead.isPending}
        />
      )}
    </div>
  )
}

function LeadModal({ lead, onClose, onSave, isLoading }: any) {
  const [formData, setFormData] = useState({
    nome_lead: lead?.nome_lead || '',
    empresa: lead?.empresa || '',
    email: lead?.email || '',
    telefone: lead?.telefone || '',
    etapa_funnel: lead?.etapa_funnel || 'Novo',
    valor_projetado: lead?.valor_projetado || 0,
    responsavel: lead?.responsavel || '',
    tag: lead?.tag || '',
    motivo_interesse: lead?.motivo_interesse || '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-md bg-white rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {lead ? 'Editar Lead' : 'Novo Lead'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <span className="text-2xl">&times;</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.nome_lead}
              onChange={(e) => setFormData({ ...formData, nome_lead: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.empresa}
              onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input
                type="tel"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Etapa do Funil</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.etapa_funnel}
                onChange={(e) => setFormData({ ...formData, etapa_funnel: e.target.value })}
              >
                {etapasFunnel.map(etapa => (
                  <option key={etapa.id} value={etapa.id}>{etapa.titulo}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor Projetado</label>
              <input
                type="number"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.valor_projetado}
                onChange={(e) => setFormData({ ...formData, valor_projetado: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Responsável</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.responsavel}
              onChange={(e) => setFormData({ ...formData, responsavel: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tag</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.tag}
              onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Motivo do Interesse</label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.motivo_interesse}
              onChange={(e) => setFormData({ ...formData, motivo_interesse: e.target.value })}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Salvando...' : lead ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}