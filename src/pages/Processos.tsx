import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { toast } from 'sonner'

export default function Processos() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProcesso, setEditingProcesso] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategoria, setFilterCategoria] = useState('Todos')

  // Buscar processos
  const { data: processos } = useQuery({
    queryKey: ['processos'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('processos')
        .select('*')
        .order('titulo')
      if (error) throw error
      return data
    }
  })

  // Criar/Editar processo
  const createProcesso = useMutation({
    mutationFn: async (processoData: any) => {
      if (editingProcesso) {
        const { error } = await supabase
          .from('processos')
          .update(processoData)
          .eq('id', editingProcesso.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('processos')
          .insert([processoData])
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['processos'] })
      setIsModalOpen(false)
      setEditingProcesso(null)
      toast.success(editingProcesso ? 'Processo atualizado com sucesso!' : 'Processo criado com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao salvar processo')
    }
  })

  // Deletar processo
  const deleteProcesso = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('processos')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['processos'] })
      toast.success('Processo deletado com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao deletar processo')
    }
  })

  // Filtrar processos
  const filteredProcessos = processos?.filter(processo => {
    const searchMatch = processo.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       processo.descricao.toLowerCase().includes(searchTerm.toLowerCase())
    const categoriaMatch = filterCategoria === 'Todos' || processo.categoria === filterCategoria
    return searchMatch && categoriaMatch
  })

  // Categorias de processos
  const categorias = ['Todos', 'Onboarding', 'Vendas', 'Suporte', 'Marketing', 'Financeiro', 'Operações']

  const openModal = (processo?: any) => {
    setEditingProcesso(processo)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProcesso(null)
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Wiki de Processos</h1>
          <p className="text-gray-600 mt-1">Documentação e procedimentos operacionais</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Novo Processo
        </button>
      </div>

      {/* Barra de Busca e Filtros */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar processos..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={filterCategoria}
              onChange={(e) => setFilterCategoria(e.target.value)}
            >
              {categorias.map(categoria => (
                <option key={categoria} value={categoria}>{categoria}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid de Processos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProcessos?.map((processo) => (
          <ProcessoCard
            key={processo.id}
            processo={processo}
            onEdit={() => openModal(processo)}
            onDelete={() => deleteProcesso.mutate(processo.id)}
          />
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <ProcessoModal
          processo={editingProcesso}
          onClose={closeModal}
          onSave={(data) => createProcesso.mutate(data)}
          isLoading={createProcesso.isPending}
        />
      )}
    </div>
  )
}

function ProcessoCard({ processo, onEdit, onDelete }: any) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getCategoriaColor = (categoria: string) => {
    const colors: { [key: string]: string } = {
      'Onboarding': 'bg-blue-100 text-blue-800',
      'Vendas': 'bg-green-100 text-green-800',
      'Suporte': 'bg-purple-100 text-purple-800',
      'Marketing': 'bg-pink-100 text-pink-800',
      'Financeiro': 'bg-yellow-100 text-yellow-800',
      'Operações': 'bg-gray-100 text-gray-800',
    }
    return colors[categoria] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">{processo.titulo}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoriaColor(processo.categoria)}`}>
            {processo.categoria}
          </span>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 line-clamp-3">
            {processo.descricao}
          </p>
          {processo.descricao.length > 100 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-blue-600 text-sm hover:text-blue-800 mt-1"
            >
              {isExpanded ? 'Ver menos' : 'Ver mais'}
            </button>
          )}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <span className="font-medium mr-2">Duração:</span>
            {processo.duracao_estimada}
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="font-medium mr-2">Responsável:</span>
            {processo.responsavel}
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="font-medium mr-2">Frequência:</span>
            {processo.frequencia}
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <button
              onClick={onEdit}
              className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
            >
              <PencilIcon className="w-4 h-4 mr-1" />
              Editar
            </button>
            <button
              onClick={onDelete}
              className="text-red-600 hover:text-red-800 text-sm flex items-center"
            >
              <TrashIcon className="w-4 h-4 mr-1" />
              Excluir
            </button>
          </div>
          <div className="flex items-center text-xs text-gray-500">
            {new Date(processo.data_criacao).toLocaleDateString('pt-BR')}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProcessoModal({ processo, onClose, onSave, isLoading }: any) {
  const [formData, setFormData] = useState({
    titulo: processo?.titulo || '',
    descricao: processo?.descricao || '',
    categoria: processo?.categoria || 'Onboarding',
    duracao_estimada: processo?.duracao_estimada || '',
    responsavel: processo?.responsavel || '',
    frequencia: processo?.frequencia || 'Única',
    etapas: processo?.etapas || '',
    recursos_necessarios: processo?.recursos_necessarios || '',
    observacoes: processo?.observacoes || '',
  })

  const categorias = ['Onboarding', 'Vendas', 'Suporte', 'Marketing', 'Financeiro', 'Operações']
  const frequencias = ['Única', 'Diária', 'Semanal', 'Mensal', 'Trimestral', 'Anual']

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl bg-white rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {processo ? 'Editar Processo' : 'Novo Processo'}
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria *</label>
              <select
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
              >
                {categorias.map(categoria => (
                  <option key={categoria} value={categoria}>{categoria}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Frequência *</label>
              <select
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.frequencia}
                onChange={(e) => setFormData({ ...formData, frequencia: e.target.value })}
              >
                {frequencias.map(frequencia => (
                  <option key={frequencia} value={frequencia}>{frequencia}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duração Estimada</label>
              <input
                type="text"
                placeholder="Ex: 30 min, 2 horas"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.duracao_estimada}
                onChange={(e) => setFormData({ ...formData, duracao_estimada: e.target.value })}
              />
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
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
            <textarea
              required
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Etapas</label>
            <textarea
              rows={4}
              placeholder="Liste as etapas do processo, uma por linha"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.etapas}
              onChange={(e) => setFormData({ ...formData, etapas: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Recursos Necessários</label>
            <textarea
              rows={2}
              placeholder="Ferramentas, documentos, pessoas necessárias"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.recursos_necessarios}
              onChange={(e) => setFormData({ ...formData, recursos_necessarios: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
            <textarea
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.observacoes}
              onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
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
              {isLoading ? 'Salvando...' : processo ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}