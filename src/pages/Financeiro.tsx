import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Line, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js'
import { toast } from 'sonner'
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon, BanknotesIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement)

export default function Financeiro() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTransacao, setEditingTransacao] = useState<any>(null)
  const [filterTipo, setFilterTipo] = useState('Todos')
  const [filterCategoria, setFilterCategoria] = useState('Todos')

  // Buscar transações
  const { data: transacoes } = useQuery({
    queryKey: ['transacoes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transacoes')
        .select(`*, clientes(nome)`)
        .order('data', { ascending: false })
      if (error) throw error
      return data
    }
  })

  // Buscar clientes para o select
  const { data: clientes } = useQuery({
    queryKey: ['clientes-select'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clientes')
        .select('id, nome')
        .order('nome')
      if (error) throw error
      return data
    }
  })

  // Criar/Editar transação
  const createTransacao = useMutation({
    mutationFn: async (transacaoData: any) => {
      if (editingTransacao) {
        const { error } = await supabase
          .from('transacoes')
          .update(transacaoData)
          .eq('id', editingTransacao.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('transacoes')
          .insert([transacaoData])
        if (error) throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transacoes'] })
      setIsModalOpen(false)
      setEditingTransacao(null)
      toast.success(editingTransacao ? 'Transação atualizada com sucesso!' : 'Transação criada com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao salvar transação')
    }
  })

  // Deletar transação
  const deleteTransacao = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('transacoes')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transacoes'] })
      toast.success('Transação deletada com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao deletar transação')
    }
  })

  // Filtrar transações
  const filteredTransacoes = transacoes?.filter(transacao => {
    const tipoMatch = filterTipo === 'Todos' || transacao.tipo === filterTipo
    const categoriaMatch = filterCategoria === 'Todos' || transacao.categoria === filterCategoria
    return tipoMatch && categoriaMatch
  })

  // Calcular métricas
  const totalReceitas = filteredTransacoes?.filter(t => t.tipo === 'Receita').reduce((acc, t) => acc + t.valor, 0) || 0
  const totalDespesas = filteredTransacoes?.filter(t => t.tipo === 'Despesa').reduce((acc, t) => acc + t.valor, 0) || 0
  const lucro = totalReceitas - totalDespesas

  // Dados para gráficos
  const dadosMensais = {
    labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    datasets: [
      {
        label: 'Receitas',
        data: [12000, 15000, 18000, 22000, 25000, totalReceitas],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Despesas',
        data: [8000, 9000, 11000, 13000, 15000, totalDespesas],
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
      },
    ],
  }

  const dadosCategoria = {
    labels: ['Mensalidade', 'Setup', 'Extra', 'Investimento'],
    datasets: [
      {
        data: [
          transacoes?.filter(t => t.categoria === 'Mensalidade' && t.tipo === 'Receita').reduce((acc, t) => acc + t.valor, 0) || 0,
          transacoes?.filter(t => t.categoria === 'Setup' && t.tipo === 'Receita').reduce((acc, t) => acc + t.valor, 0) || 0,
          transacoes?.filter(t => t.categoria === 'Extra' && t.tipo === 'Receita').reduce((acc, t) => acc + t.valor, 0) || 0,
          transacoes?.filter(t => t.categoria === 'Investimento' && t.tipo === 'Receita').reduce((acc, t) => acc + t.valor, 0) || 0,
        ],
        backgroundColor: ['#0091ae', '#7B68EE', '#10b981', '#f59e0b'],
        borderWidth: 0,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
  }

  const openModal = (transacao?: any) => {
    setEditingTransacao(transacao)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingTransacao(null)
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Financeiro</h1>
          <p className="text-gray-600 mt-1">Gerencie suas finanças</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nova Transação
        </button>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Receitas</p>
              <p className="text-2xl font-bold text-green-600">R$ {totalReceitas.toLocaleString('pt-BR')}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <ArrowTrendingUpIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Despesas</p>
              <p className="text-2xl font-bold text-red-600">R$ {totalDespesas.toLocaleString('pt-BR')}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <ArrowTrendingDownIcon className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Lucro Líquido</p>
              <p className={`text-2xl font-bold ${lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                R$ {lucro.toLocaleString('pt-BR')}
              </p>
            </div>
            <div className={`${lucro >= 0 ? 'bg-green-100' : 'bg-red-100'} p-3 rounded-lg`}>
              <BanknotesIcon className={`w-6 h-6 ${lucro >= 0 ? 'text-green-600' : 'text-red-600'}`} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pendências</p>
              <p className="text-2xl font-bold text-yellow-600">
                {transacoes?.filter(t => t.status_pagamento === 'Pendente').length || 0}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <ExclamationTriangleIcon className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Evolução Financeira</h3>
          <div className="h-64">
            <Line data={dadosMensais} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Receitas por Categoria</h3>
          <div className="h-64">
            <Doughnut data={dadosCategoria} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={filterTipo}
              onChange={(e) => setFilterTipo(e.target.value)}
            >
              <option value="Todos">Todos</option>
              <option value="Receita">Receita</option>
              <option value="Despesa">Despesa</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={filterCategoria}
              onChange={(e) => setFilterCategoria(e.target.value)}
            >
              <option value="Todos">Todas</option>
              <option value="Mensalidade">Mensalidade</option>
              <option value="Setup">Setup</option>
              <option value="Extra">Extra</option>
              <option value="Investimento">Investimento</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabela de Transações */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Descrição
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransacoes?.map((transacao) => (
                <tr key={transacao.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(transacao.data).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transacao.descricao}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transacao.clientes?.nome || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transacao.categoria}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                    transacao.tipo === 'Receita' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transacao.tipo === 'Receita' ? '+' : '-'} R$ {transacao.valor.toLocaleString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      transacao.status_pagamento === 'Pago' ? 'bg-green-100 text-green-800' :
                      transacao.status_pagamento === 'Pendente' ? 'bg-yellow-100 text-yellow-800' :
                      transacao.status_pagamento === 'Atrasado' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {transacao.status_pagamento}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openModal(transacao)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteTransacao.mutate(transacao.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <TransacaoModal
          transacao={editingTransacao}
          clientes={clientes}
          onClose={closeModal}
          onSave={(data) => createTransacao.mutate(data)}
          isLoading={createTransacao.isPending}
        />
      )}
    </div>
  )
}

function TransacaoModal({ transacao, clientes, onClose, onSave, isLoading }: any) {
  const [formData, setFormData] = useState({
    id_cliente: transacao?.id_cliente || '',
    tipo: transacao?.tipo || 'Receita',
    descricao: transacao?.descricao || '',
    data: transacao?.data || new Date().toISOString().split('T')[0],
    valor: transacao?.valor || 0,
    status_pagamento: transacao?.status_pagamento || 'Pendente',
    metodo_pagamento: transacao?.metodo_pagamento || '',
    categoria: transacao?.categoria || 'Mensalidade',
    comprovante_url: transacao?.comprovante_url || '',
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
            {transacao ? 'Editar Transação' : 'Nova Transação'}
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Cliente *</label>
            <select
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.id_cliente}
              onChange={(e) => setFormData({ ...formData, id_cliente: e.target.value })}
            >
              <option value="">Selecione um cliente</option>
              {clientes?.map((cliente: any) => (
                <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo *</label>
              <select
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
              >
                <option value="Receita">Receita</option>
                <option value="Despesa">Despesa</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Categoria *</label>
              <select
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
              >
                <option value="Mensalidade">Mensalidade</option>
                <option value="Setup">Setup</option>
                <option value="Extra">Extra</option>
                <option value="Investimento">Investimento</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data *</label>
              <input
                type="date"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.data}
                onChange={(e) => setFormData({ ...formData, data: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor *</label>
              <input
                type="number"
                step="0.01"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.valor}
                onChange={(e) => setFormData({ ...formData, valor: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status Pagamento</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.status_pagamento}
                onChange={(e) => setFormData({ ...formData, status_pagamento: e.target.value })}
              >
                <option value="Pago">Pago</option>
                <option value="Pendente">Pendente</option>
                <option value="Atrasado">Atrasado</option>
                <option value="Reembolsado">Reembolsado</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Método Pagamento</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.metodo_pagamento}
                onChange={(e) => setFormData({ ...formData, metodo_pagamento: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Comprovante URL</label>
            <input
              type="url"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.comprovante_url}
              onChange={(e) => setFormData({ ...formData, comprovante_url: e.target.value })}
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
              {isLoading ? 'Salvando...' : transacao ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}