'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { 
  buscarAlertasPorCidade, 
  criarAlerta, 
  confirmarAlerta,
  buscarAlertasPorBairro,
  buscarNoticiasPorCidade,
  buscarEstatisticasCidade
} from '@/app/actions'
import { Alerta, Noticia } from '@/lib/types'
import { 
  Home, 
  Users, 
  Search, 
  Newspaper, 
  BarChart3, 
  Navigation, 
  User,
  Plus,
  AlertTriangle,
  Clock,
  MapPin,
  X,
  Send,
  CheckCircle,
  TrendingUp,
  Shield,
  Crown,
  Map
} from 'lucide-react'
import dynamic from 'next/dynamic'
import { NoticiasPage } from './NoticiasPage'
import { DetalheNoticia } from './DetalheNoticia'
import { PublicarNoticia } from './PublicarNoticia'

// Importação dinâmica do MapaAoVivo (apenas no cliente)
const MapaAoVivo = dynamic(
  () => import('./MapaAoVivo').then((mod) => ({ default: mod.MapaAoVivo })),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-screen bg-[#0A0A0A]">
        <div className="text-center">
          <MapPin className="w-12 h-12 text-[#1751FF] mx-auto mb-4 animate-pulse" />
          <p className="text-white">Carregando mapa...</p>
        </div>
      </div>
    )
  }
)

type Tela = 'home' | 'comunidade' | 'buscar' | 'noticias' | 'estatisticas' | 'viagem' | 'perfil' | 'enviar-alerta' | 'premium' | 'mapa' | 'detalhe-noticia' | 'publicar-noticia'

const TIPOS_ALERTA = ['Assalto', 'Suspeito', 'Tiroteio', 'Barulho', 'Incêndio', 'Trânsito', 'Clima']
const URGENCIAS = ['Baixa', 'Média', 'Alta']

export function HomePage() {
  const { usuario } = useAuth()
  const [telaAtual, setTelaAtual] = useState<Tela>('home')
  const [alertas, setAlertas] = useState<Alerta[]>([])
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [estatisticas, setEstatisticas] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [modoViagem, setModoViagem] = useState(false)
  const [noticiaSelecionada, setNoticiaSelecionada] = useState<Noticia | null>(null)
  
  // Form enviar alerta
  const [formAlerta, setFormAlerta] = useState({
    tipo: 'Assalto',
    descricao: '',
    urgencia: 'Média',
    bairro: '',
  })
  const [enviandoAlerta, setEnviandoAlerta] = useState(false)
  
  // Buscar bairro
  const [bairroBusca, setBairroBusca] = useState('')
  const [alertasBairro, setAlertasBairro] = useState<Alerta[]>([])

  useEffect(() => {
    carregarAlertas()
    if (telaAtual === 'noticias') {
      carregarNoticias()
    }
    if (telaAtual === 'estatisticas') {
      carregarEstatisticas()
    }
  }, [usuario, telaAtual])

  const carregarAlertas = async () => {
    if (!usuario) return
    
    setLoading(true)
    const resultado = await buscarAlertasPorCidade(usuario.cidade)
    
    if (resultado.success && resultado.data) {
      setAlertas(resultado.data)
    }
    
    setLoading(false)
  }

  const carregarNoticias = async () => {
    if (!usuario) return
    
    const resultado = await buscarNoticiasPorCidade(usuario.cidade)
    
    if (resultado.success && resultado.data) {
      setNoticias(resultado.data)
    }
  }

  const carregarEstatisticas = async () => {
    if (!usuario) return
    
    const resultado = await buscarEstatisticasCidade(usuario.cidade)
    
    if (resultado.success && resultado.data) {
      setEstatisticas(resultado.data)
    }
  }

  const handleEnviarAlerta = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!usuario) return

    setEnviandoAlerta(true)

    const resultado = await criarAlerta({
      ...formAlerta,
      cidade: usuario.cidade,
      usuario_id: usuario.id,
    })

    if (resultado.success) {
      setFormAlerta({
        tipo: 'Assalto',
        descricao: '',
        urgencia: 'Média',
        bairro: '',
      })
      setTelaAtual('home')
      carregarAlertas()
    }

    setEnviandoAlerta(false)
  }

  const handleConfirmarAlerta = async (alertaId: string) => {
    if (!usuario) return

    const resultado = await confirmarAlerta(alertaId, usuario.id)
    
    if (resultado.success) {
      carregarAlertas()
    }
  }

  const handleBuscarBairro = async () => {
    if (!usuario || !bairroBusca) return

    const resultado = await buscarAlertasPorBairro(usuario.cidade, bairroBusca)
    
    if (resultado.success && resultado.data) {
      setAlertasBairro(resultado.data)
    }
  }

  const formatarTempo = (data: string) => {
    const agora = new Date()
    const dataAlerta = new Date(data)
    const diff = Math.floor((agora.getTime() - dataAlerta.getTime()) / 1000)

    if (diff < 60) return 'Agora'
    if (diff < 3600) return `${Math.floor(diff / 60)}m atrás`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`
    return `${Math.floor(diff / 86400)}d atrás`
  }

  const getCorRisco = (nivel: string) => {
    switch (nivel) {
      case 'Alto Risco':
        return 'bg-red-500/10 border-red-500/30 text-red-400'
      case 'Atenção':
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
      default:
        return 'bg-gray-500/10 border-gray-500/30 text-gray-400'
    }
  }

  const getCorUrgencia = (urgencia: string) => {
    switch (urgencia) {
      case 'Alta':
        return 'text-red-400'
      case 'Média':
        return 'text-yellow-400'
      default:
        return 'text-gray-400'
    }
  }

  const AlertCard = ({ alerta, mostrarConfirmar = false }: { alerta: Alerta; mostrarConfirmar?: boolean }) => (
    <div
      className={`bg-[#1A1A1A] rounded-2xl p-4 border ${getCorRisco(alerta.nivel_risco)}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-white font-semibold">{alerta.tipo}</span>
            <span className={`text-xs ${getCorUrgencia(alerta.urgencia)}`}>
              • {alerta.urgencia}
            </span>
          </div>
          <p className="text-gray-400 text-sm line-clamp-2">
            {alerta.descricao}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-3 text-gray-500">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {alerta.bairro}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatarTempo(alerta.criado_em)}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="w-3 h-3 text-gray-500" />
          <span className="text-gray-400">{alerta.confirmacoes || 0}</span>
        </div>
      </div>

      {alerta.nivel_risco !== 'Normal' && (
        <div className="mt-3 pt-3 border-t border-gray-800">
          <span className={`text-xs font-medium ${getCorRisco(alerta.nivel_risco)}`}>
            {alerta.nivel_risco}
          </span>
        </div>
      )}

      {mostrarConfirmar && (
        <button
          onClick={() => handleConfirmarAlerta(alerta.id)}
          className="w-full mt-3 bg-[#1751FF]/10 hover:bg-[#1751FF]/20 text-[#1751FF] font-medium py-2 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          Confirmar ocorrência
        </button>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0A0A0A] pb-20">
      {/* Header */}
      <div className="bg-[#1A1A1A] border-b border-gray-800 px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">
              {telaAtual === 'home' && `Vizinhança Segura – ${usuario?.cidade}`}
              {telaAtual === 'comunidade' && 'Comunidade'}
              {telaAtual === 'buscar' && 'Buscar Bairro'}
              {telaAtual === 'noticias' && 'Notícias'}
              {telaAtual === 'estatisticas' && 'Estatísticas'}
              {telaAtual === 'viagem' && 'Modo Viagem'}
              {telaAtual === 'perfil' && 'Perfil'}
              {telaAtual === 'enviar-alerta' && 'Enviar Alerta'}
              {telaAtual === 'premium' && 'Premium'}
              {telaAtual === 'mapa' && 'Mapa Ao Vivo'}
              {telaAtual === 'detalhe-noticia' && 'Detalhes da Notícia'}
              {telaAtual === 'publicar-noticia' && 'Publicar Notícia'}
            </h1>
            {telaAtual === 'home' && (
              <p className="text-sm text-gray-400 mt-1">
                {alertas.length} alertas ativos na sua região
              </p>
            )}
          </div>
          {telaAtual === 'enviar-alerta' && (
            <button
              onClick={() => setTelaAtual('home')}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>

      {/* Conteúdo */}
      <div className="p-4">
        {/* MAPA AO VIVO */}
        {telaAtual === 'mapa' && (
          <div className="fixed inset-0 z-50">
            <MapaAoVivo onEnviarAlerta={() => setTelaAtual('enviar-alerta')} />
          </div>
        )}

        {/* HOME */}
        {telaAtual === 'home' && (
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12 text-gray-400">
                Carregando alertas...
              </div>
            ) : alertas.length === 0 ? (
              <div className="text-center py-12">
                <AlertTriangle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">
                  Nenhum alerta na sua região
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  Sua vizinhança está tranquila! 🎉
                </p>
              </div>
            ) : (
              alertas.map((alerta) => (
                <AlertCard key={alerta.id} alerta={alerta} />
              ))
            )}
          </div>
        )}

        {/* COMUNIDADE */}
        {telaAtual === 'comunidade' && (
          <div className="space-y-4">
            <p className="text-gray-400 text-sm mb-4">
              Feed de alertas da comunidade com opção de confirmar
            </p>
            {alertas.map((alerta) => (
              <AlertCard key={alerta.id} alerta={alerta} mostrarConfirmar />
            ))}
          </div>
        )}

        {/* BUSCAR BAIRRO */}
        {telaAtual === 'buscar' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={bairroBusca}
                onChange={(e) => setBairroBusca(e.target.value)}
                placeholder="Digite o nome do bairro..."
                className="flex-1 bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF]"
              />
              <button
                onClick={handleBuscarBairro}
                className="bg-[#1751FF] hover:bg-[#1445CC] text-white px-6 rounded-xl transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {alertasBairro.length > 0 && (
              <>
                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-gray-800">
                  <h3 className="text-white font-semibold mb-2">Estatísticas do Bairro</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Total de alertas:</span>
                    <span className="text-white font-bold">{alertasBairro.length}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {alertasBairro.map((alerta) => (
                    <AlertCard key={alerta.id} alerta={alerta} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* NOTÍCIAS */}
        {telaAtual === 'noticias' && (
          <NoticiasPage 
            onVerDetalhes={(noticia) => {
              setNoticiaSelecionada(noticia)
              setTelaAtual('detalhe-noticia')
            }}
            onPublicar={() => setTelaAtual('publicar-noticia')}
          />
        )}

        {/* DETALHE DA NOTÍCIA */}
        {telaAtual === 'detalhe-noticia' && noticiaSelecionada && (
          <DetalheNoticia 
            noticia={noticiaSelecionada}
            onVoltar={() => setTelaAtual('noticias')}
            onAtualizar={() => {
              setNoticiaSelecionada(null)
              setTelaAtual('noticias')
            }}
          />
        )}

        {/* PUBLICAR NOTÍCIA */}
        {telaAtual === 'publicar-noticia' && (
          <PublicarNoticia 
            onVoltar={() => setTelaAtual('noticias')}
            onPublicado={() => {
              setTelaAtual('noticias')
              carregarNoticias()
            }}
          />
        )}

        {/* ESTATÍSTICAS */}
        {telaAtual === 'estatisticas' && (
          <div className="space-y-4">
            {!usuario?.premium ? (
              <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl p-6 text-center">
                <Crown className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
                <h3 className="text-white font-bold mb-2">Recurso Premium</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Estatísticas avançadas disponíveis apenas para assinantes Premium
                </p>
                <button
                  onClick={() => setTelaAtual('premium')}
                  className="bg-yellow-500 hover:bg-yellow-600 text-black font-medium py-2 px-6 rounded-xl transition-colors"
                >
                  Ver Planos
                </button>
              </div>
            ) : estatisticas ? (
              <>
                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-gray-800">
                  <h3 className="text-white font-semibold mb-4">Últimos 7 dias</h3>
                  <div className="text-center">
                    <div className="text-4xl font-bold text-[#1751FF] mb-2">
                      {estatisticas.totalAlertas}
                    </div>
                    <div className="text-gray-400 text-sm">Total de alertas</div>
                  </div>
                </div>

                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-gray-800">
                  <h3 className="text-white font-semibold mb-4">Alertas por tipo</h3>
                  <div className="space-y-2">
                    {Object.entries(estatisticas.porTipo).map(([tipo, total]: [string, any]) => (
                      <div key={tipo} className="flex items-center justify-between">
                        <span className="text-gray-400">{tipo}</span>
                        <span className="text-white font-medium">{total}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-gray-800">
                  <h3 className="text-white font-semibold mb-4">Bairros mais perigosos</h3>
                  <div className="space-y-2">
                    {estatisticas.bairrosMaisPerigosos.map((item: any, index: number) => (
                      <div key={item.bairro} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500 text-sm">#{index + 1}</span>
                          <span className="text-gray-400">{item.bairro}</span>
                        </div>
                        <span className="text-red-400 font-medium">{item.total}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-400">
                Carregando estatísticas...
              </div>
            )}
          </div>
        )}

        {/* MODO VIAGEM */}
        {telaAtual === 'viagem' && (
          <div className="space-y-4">
            <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-gray-800">
              <div className="text-center mb-6">
                <Navigation className="w-16 h-16 text-[#1751FF] mx-auto mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Modo Viagem</h3>
                <p className="text-gray-400 text-sm">
                  Receba alertas de áreas de alto risco próximas a você
                </p>
              </div>

              <button
                onClick={() => setModoViagem(!modoViagem)}
                className={`w-full py-4 rounded-xl font-medium transition-all ${
                  modoViagem
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-[#1751FF] hover:bg-[#1445CC] text-white'
                }`}
              >
                {modoViagem ? 'Desativar Modo Viagem' : 'Ativar Modo Viagem'}
              </button>

              {modoViagem && (
                <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                  <div className="flex items-center gap-2 text-red-400 mb-2">
                    <Shield className="w-5 h-5" />
                    <span className="font-medium">Modo Viagem Ativo</span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    Você será alertado sobre áreas de alto risco em um raio de 500m
                  </p>
                </div>
              )}
            </div>

            {!usuario?.premium && (
              <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl p-6 text-center">
                <Crown className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
                <h3 className="text-white font-bold mb-2">Recurso Premium</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Modo Viagem completo disponível apenas para assinantes Premium
                </p>
                <button
                  onClick={() => setTelaAtual('premium')}
                  className="bg-yellow-500 hover:bg-yellow-600 text-black font-medium py-2 px-6 rounded-xl transition-colors"
                >
                  Ver Planos
                </button>
              </div>
            )}
          </div>
        )}

        {/* PERFIL */}
        {telaAtual === 'perfil' && (
          <div className="space-y-4">
            <div className="bg-[#1A1A1A] rounded-2xl p-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-[#1751FF] rounded-full mx-auto mb-4 flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-xl font-bold text-white">{usuario?.nome}</h2>
                <p className="text-gray-400 text-sm mt-1">{usuario?.email}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-3 border-b border-gray-800">
                  <span className="text-gray-400">Cidade</span>
                  <span className="text-white font-medium">{usuario?.cidade}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-800">
                  <span className="text-gray-400">Status</span>
                  <span className={`font-medium ${usuario?.premium ? 'text-yellow-400' : 'text-gray-400'}`}>
                    {usuario?.premium ? 'Premium ⭐' : 'Gratuito'}
                  </span>
                </div>
              </div>

              {!usuario?.premium && (
                <button
                  onClick={() => setTelaAtual('premium')}
                  className="w-full mt-6 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-medium py-3 rounded-xl transition-all"
                >
                  Assinar Premium
                </button>
              )}

              <button
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    localStorage.removeItem('usuario')
                    window.location.reload()
                  }
                }}
                className="w-full mt-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium py-3 rounded-xl transition-colors"
              >
                Sair
              </button>
            </div>
          </div>
        )}

        {/* ENVIAR ALERTA */}
        {telaAtual === 'enviar-alerta' && (
          <form onSubmit={handleEnviarAlerta} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tipo de alerta
              </label>
              <select
                value={formAlerta.tipo}
                onChange={(e) => setFormAlerta({ ...formAlerta, tipo: e.target.value })}
                className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#1751FF]"
              >
                {TIPOS_ALERTA.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Descrição
              </label>
              <textarea
                required
                value={formAlerta.descricao}
                onChange={(e) => setFormAlerta({ ...formAlerta, descricao: e.target.value })}
                rows={4}
                className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] resize-none"
                placeholder="Descreva o que aconteceu..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Urgência
              </label>
              <select
                value={formAlerta.urgencia}
                onChange={(e) => setFormAlerta({ ...formAlerta, urgencia: e.target.value })}
                className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#1751FF]"
              >
                {URGENCIAS.map((urgencia) => (
                  <option key={urgencia} value={urgencia}>
                    {urgencia}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Bairro
              </label>
              <input
                type="text"
                required
                value={formAlerta.bairro}
                onChange={(e) => setFormAlerta({ ...formAlerta, bairro: e.target.value })}
                className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF]"
                placeholder="Nome do bairro"
              />
            </div>

            <div className="bg-[#1A1A1A] border border-gray-800 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">Cidade</span>
                <span className="text-white font-medium">{usuario?.cidade}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={enviandoAlerta}
              className="w-full bg-[#1751FF] hover:bg-[#1445CC] text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="w-5 h-5" />
              {enviandoAlerta ? 'Enviando...' : 'Enviar Alerta'}
            </button>
          </form>
        )}

        {/* PREMIUM */}
        {telaAtual === 'premium' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl p-6 text-center">
              <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Vizinhança Segura Premium</h2>
              <p className="text-gray-400 text-sm">
                Tenha acesso a recursos exclusivos e proteja ainda mais sua comunidade
              </p>
            </div>

            <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-gray-800">
              <h3 className="text-white font-bold mb-4">Plano Gratuito</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2 text-gray-400 text-sm">
                  <CheckCircle className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
                  Enviar alertas
                </li>
                <li className="flex items-start gap-2 text-gray-400 text-sm">
                  <CheckCircle className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
                  Ver alertas da região
                </li>
                <li className="flex items-start gap-2 text-gray-400 text-sm">
                  <CheckCircle className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
                  Confirmar ocorrências
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-[#1751FF]/20 to-purple-500/20 border-2 border-[#1751FF] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-bold">Plano Premium</h3>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">R$ 9,90</div>
                  <div className="text-xs text-gray-400">/mês</div>
                </div>
              </div>
              
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-white text-sm">
                  <CheckCircle className="w-5 h-5 text-[#1751FF] flex-shrink-0 mt-0.5" />
                  Estatísticas avançadas
                </li>
                <li className="flex items-start gap-2 text-white text-sm">
                  <CheckCircle className="w-5 h-5 text-[#1751FF] flex-shrink-0 mt-0.5" />
                  Alertas antecipados
                </li>
                <li className="flex items-start gap-2 text-white text-sm">
                  <CheckCircle className="w-5 h-5 text-[#1751FF] flex-shrink-0 mt-0.5" />
                  Monitoramento em viagem
                </li>
                <li className="flex items-start gap-2 text-white text-sm">
                  <CheckCircle className="w-5 h-5 text-[#1751FF] flex-shrink-0 mt-0.5" />
                  Relatório semanal
                </li>
                <li className="flex items-start gap-2 text-white text-sm">
                  <CheckCircle className="w-5 h-5 text-[#1751FF] flex-shrink-0 mt-0.5" />
                  Rotas seguras
                </li>
              </ul>

              <button className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold py-4 rounded-xl transition-all">
                Assinar Premium – R$ 9,90/mês
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Botão Flutuante - Enviar Alerta */}
      {telaAtual === 'home' && (
        <button
          onClick={() => setTelaAtual('enviar-alerta')}
          className="fixed bottom-24 right-4 w-14 h-14 bg-[#1751FF] hover:bg-[#1445CC] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110"
        >
          <Plus className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#1A1A1A] border-t border-gray-800 px-4 py-3">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          <button
            onClick={() => setTelaAtual('home')}
            className={`flex flex-col items-center gap-1 ${
              telaAtual === 'home' ? 'text-[#1751FF]' : 'text-gray-500'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-xs">Início</span>
          </button>

          <button
            onClick={() => setTelaAtual('comunidade')}
            className={`flex flex-col items-center gap-1 ${
              telaAtual === 'comunidade' ? 'text-[#1751FF]' : 'text-gray-500'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-xs">Comunidade</span>
          </button>

          <button
            onClick={() => setTelaAtual('buscar')}
            className={`flex flex-col items-center gap-1 ${
              telaAtual === 'buscar' ? 'text-[#1751FF]' : 'text-gray-500'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="text-xs">Buscar</span>
          </button>

          <button
            onClick={() => setTelaAtual('mapa')}
            className={`flex flex-col items-center gap-1 ${
              telaAtual === 'mapa' ? 'text-[#1751FF]' : 'text-gray-500'
            }`}
          >
            <Map className="w-5 h-5" />
            <span className="text-xs">Mapa</span>
          </button>

          <button
            onClick={() => setTelaAtual('estatisticas')}
            className={`flex flex-col items-center gap-1 ${
              telaAtual === 'estatisticas' ? 'text-[#1751FF]' : 'text-gray-500'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-xs">Stats</span>
          </button>

          <button
            onClick={() => setTelaAtual('perfil')}
            className={`flex flex-col items-center gap-1 ${
              telaAtual === 'perfil' ? 'text-[#1751FF]' : 'text-gray-500'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-xs">Perfil</span>
          </button>
        </div>
      </div>
    </div>
  )
}
