import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { UsersIcon, CurrencyDollarIcon, MegaphoneIcon, ArrowTrendingUpIcon, UserGroupIcon, MagnifyingGlassIcon, BanknotesIcon, ChartBarIcon } from '@heroicons/react/24/outline'
import { Line, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
// Removed duplicate icon import line

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

export default function Dashboard() {
  // Buscar dados dos clientes
  const { data: clientes } = useQuery({
    queryKey: ['clientes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
      if (error) throw error
      return data
    }
  })

  // Buscar dados dos leads
  const { data: leads } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
      if (error) throw error
      return data
    }
  })

  // Buscar dados das transações
  const { data: transacoes } = useQuery({
    queryKey: ['transacoes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transacoes')
        .select('*')
      if (error) throw error
      return data
    }
  })

  // Calcular métricas
  const clientesAtivos = clientes?.filter(c => c.status === 'Ativo').length || 0
  const receitaMensal = clientes?.reduce((acc, cliente) => acc + (cliente.valor_mensal || 0), 0) || 0
  const leadsAbertos = leads?.filter(l => l.etapa_funnel !== 'Fechado').length || 0
  const totalReceitas = transacoes?.filter(t => t.tipo === 'Receita').reduce((acc, t) => acc + t.valor, 0) || 0
  const totalDespesas = transacoes?.filter(t => t.tipo === 'Despesa').reduce((acc, t) => acc + t.valor, 0) || 0
  const lucro = totalReceitas - totalDespesas

  const totalClientes = clientes?.length || 0
  const taxaConversao = clientes && leads ? Math.round(((clientes.length) / (leads.length || 1)) * 100) : 0
  const leadsAtivos = leadsAbertos

  // Dados para gráfico de linha (receita temporal)
  const receitaMensalData = {
    labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
    datasets: [
      {
        label: 'Receita',
        data: [15000, 18000, 22000, 25000, 28000, receitaMensal],
        borderColor: '#0091ae',
        backgroundColor: 'rgba(0, 145, 174, 0.1)',
        tension: 0.4,
      },
    ],
  }

  // Dados para gráfico de pizza (categorias)
  const categoriasData = {
    labels: ['Mensalidade', 'Setup', 'Extra', 'Investimento'],
    datasets: [
      {
        data: [65, 15, 15, 5],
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

  const cards = [
    {
      title: 'Clientes Ativos',
      value: clientesAtivos,
      icon: UsersIcon,
      color: 'bg-blue-500',
      trend: '+12%',
    },
    {
      title: 'Receita Mensal',
      value: `R$ ${receitaMensal.toLocaleString('pt-BR')}`,
      icon: CurrencyDollarIcon,
      color: 'bg-green-500',
      trend: '+8%',
    },
    {
      title: 'Leads Abertos',
      value: leadsAbertos,
      icon: MegaphoneIcon,
      color: 'bg-purple-500',
      trend: '+5%',
    },
    {
      title: 'Lucro Líquido',
      value: `R$ ${lucro.toLocaleString('pt-BR')}`,
      icon: ArrowTrendingUpIcon,
      color: 'bg-indigo-500',
      trend: '+15%',
    },
  ]

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Visão geral do seu negócio</p>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total de Clientes</p>
              <p className="text-3xl font-bold">{totalClientes}</p>
            </div>
            <div className="bg-blue-400 bg-opacity-30 p-3 rounded-lg">
              <UserGroupIcon className="w-8 h-8 text-blue-100" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-blue-100">
            <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
            <span className="text-sm">+12% este mês</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Leads Ativos</p>
              <p className="text-3xl font-bold">{leadsAtivos}</p>
            </div>
            <div className="bg-green-400 bg-opacity-30 p-3 rounded-lg">
              <MagnifyingGlassIcon className="w-8 h-8 text-green-100" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-green-100">
            <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
            <span className="text-sm">+8% esta semana</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Receita Mensal</p>
              <p className="text-3xl font-bold">R$ {receitaMensal.toLocaleString('pt-BR')}</p>
            </div>
            <div className="bg-purple-400 bg-opacity-30 p-3 rounded-lg">
              <BanknotesIcon className="w-8 h-8 text-purple-100" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-purple-100">
            <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
            <span className="text-sm">Meta: R$ 150.000</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Taxa Conversão</p>
              <p className="text-3xl font-bold">{taxaConversao}%</p>
            </div>
            <div className="bg-orange-400 bg-opacity-30 p-3 rounded-lg">
              <ChartBarIcon className="w-8 h-8 text-orange-100" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-orange-100">
            <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
            <span className="text-sm">Meta: 25%</span>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Linha */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Evolução da Receita</h3>
          <div className="h-64">
            <Line data={receitaMensalData} options={chartOptions} />
          </div>
        </div>

        {/* Gráfico de Pizza */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Categoria</h3>
          <div className="h-64">
            <Doughnut data={categoriasData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Tabelas Resumo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Últimos Clientes */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Últimos Clientes</h3>
          <div className="space-y-3">
            {clientes?.slice(0, 5).map((cliente) => (
              <div key={cliente.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{cliente.nome}</p>
                  <p className="text-sm text-gray-500">{cliente.empresa}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  cliente.status === 'Ativo' ? 'bg-green-100 text-green-800' :
                  cliente.status === 'Onboarding' ? 'bg-blue-100 text-blue-800' :
                  cliente.status === 'Pausado' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {cliente.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Leads Recentes */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Leads Recentes</h3>
          <div className="space-y-3">
            {leads?.slice(0, 5).map((lead) => (
              <div key={lead.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{lead.nome_lead}</p>
                  <p className="text-sm text-gray-500">{lead.empresa}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  lead.etapa_funnel === 'Fechado' ? 'bg-green-100 text-green-800' :
                  lead.etapa_funnel === 'Negociação' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {lead.etapa_funnel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}