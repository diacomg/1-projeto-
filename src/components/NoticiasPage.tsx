'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Noticia } from '@/lib/types'
import { 
  buscarNoticiasPorCidade,
  buscarNoticiasPorCategoria,
  buscarNoticiasPorBairro,
  buscarNoticiasUltimas24h,
  buscarNoticiasMaisRelevantes
} from '@/app/actions'
import { 
  Newspaper, 
  Clock, 
  MapPin, 
  TrendingUp,
  Filter,
  Star,
  Shield,
  Users
} from 'lucide-react'

type Filtro = 'todos' | 'oficiais' | 'comunidade' | 'meu-bairro' | 'ultimas-24h' | 'relevantes'

type NoticiasPageProps = {
  onVerDetalhes: (noticia: Noticia) => void
  onPublicar: () => void
}

export function NoticiasPage({ onVerDetalhes, onPublicar }: NoticiasPageProps) {
  const { usuario } = useAuth()
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [loading, setLoading] = useState(true)
  const [filtroAtivo, setFiltroAtivo] = useState<Filtro>('todos')

  useEffect(() => {
    carregarNoticias()
  }, [usuario, filtroAtivo])

  const carregarNoticias = async () => {
    if (!usuario) return

    setLoading(true)

    let resultado
    switch (filtroAtivo) {
      case 'oficiais':
        resultado = await buscarNoticiasPorCategoria(usuario.cidade, 'Oficial')
        break
      case 'comunidade':
        resultado = await buscarNoticiasPorCategoria(usuario.cidade, 'Comunidade')
        break
      case 'meu-bairro':
        if (usuario.bairro) {
          resultado = await buscarNoticiasPorBairro(usuario.cidade, usuario.bairro)
        } else {
          resultado = await buscarNoticiasPorCidade(usuario.cidade)
        }
        break
      case 'ultimas-24h':
        resultado = await buscarNoticiasUltimas24h(usuario.cidade)
        break
      case 'relevantes':
        resultado = await buscarNoticiasMaisRelevantes(usuario.cidade)
        break
      default:
        resultado = await buscarNoticiasPorCidade(usuario.cidade)
    }

    if (resultado.success && resultado.data) {
      setNoticias(resultado.data)
    }

    setLoading(false)
  }

  const formatarTempo = (data: string) => {
    const agora = new Date()
    const dataNoticia = new Date(data)
    const diff = Math.floor((agora.getTime() - dataNoticia.getTime()) / 1000)

    if (diff < 60) return 'Agora'
    if (diff < 3600) return `${Math.floor(diff / 60)}m atrás`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`
    return `${Math.floor(diff / 86400)}d atrás`
  }

  const destaques = noticias.filter(n => n.destaque)
  const outrasNoticias = noticias.filter(n => !n.destaque)

  const filtros: { id: Filtro; label: string; icon: any }[] = [
    { id: 'todos', label: 'Todos', icon: Newspaper },
    { id: 'oficiais', label: 'Oficiais', icon: Shield },
    { id: 'comunidade', label: 'Comunidade', icon: Users },
    { id: 'meu-bairro', label: 'Meu Bairro', icon: MapPin },
    { id: 'ultimas-24h', label: 'Últimas 24h', icon: Clock },
    { id: 'relevantes', label: 'Relevantes', icon: TrendingUp },
  ]

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {filtros.map((filtro) => {
          const Icon = filtro.icon
          return (
            <button
              key={filtro.id}
              onClick={() => setFiltroAtivo(filtro.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                filtroAtivo === filtro.id
                  ? 'bg-[#1751FF] text-white'
                  : 'bg-[#1A1A1A] text-gray-400 hover:bg-[#252525]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{filtro.label}</span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">
          Carregando notícias...
        </div>
      ) : noticias.length === 0 ? (
        <div className="text-center py-12">
          <Newspaper className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">
            Nenhuma notícia disponível
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Seja o primeiro a publicar!
          </p>
        </div>
      ) : (
        <>
          {/* Destaques */}
          {destaques.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-yellow-400">
                <Star className="w-5 h-5 fill-yellow-400" />
                <h3 className="font-bold">Destaques</h3>
              </div>
              
              {destaques.map((noticia) => (
                <button
                  key={noticia.id}
                  onClick={() => onVerDetalhes(noticia)}
                  className="w-full bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl overflow-hidden text-left hover:scale-[1.02] transition-transform"
                >
                  {noticia.imagem && (
                    <div className="w-full h-48 bg-gray-800">
                      <img 
                        src={noticia.imagem} 
                        alt={noticia.titulo}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-lg ${
                          noticia.categoria === 'Oficial'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-green-500/20 text-green-400'
                        }`}
                      >
                        {noticia.categoria}
                      </span>
                      <span className="flex items-center gap-1 text-yellow-400 text-xs">
                        <Star className="w-3 h-3 fill-yellow-400" />
                        Destaque
                      </span>
                    </div>
                    
                    <h3 className="text-white font-bold text-lg mb-2">
                      {noticia.titulo}
                    </h3>
                    
                    <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                      {noticia.texto}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-3">
                        {noticia.bairro && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {noticia.bairro}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatarTempo(noticia.criado_em)}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-gray-400">
                        <TrendingUp className="w-3 h-3" />
                        {noticia.relevancia}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Lista de notícias */}
          <div className="space-y-3">
            {destaques.length > 0 && (
              <h3 className="font-bold text-white mt-6">Todas as notícias</h3>
            )}
            
            {outrasNoticias.map((noticia) => (
              <button
                key={noticia.id}
                onClick={() => onVerDetalhes(noticia)}
                className="w-full bg-[#1A1A1A] rounded-2xl p-4 border border-gray-800 text-left hover:border-gray-700 transition-colors"
              >
                <div className="flex gap-3">
                  {noticia.imagem && (
                    <div className="w-20 h-20 bg-gray-800 rounded-xl flex-shrink-0 overflow-hidden">
                      <img 
                        src={noticia.imagem} 
                        alt={noticia.titulo}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          noticia.categoria === 'Oficial'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-green-500/20 text-green-400'
                        }`}
                      >
                        {noticia.categoria}
                      </span>
                    </div>
                    
                    <h3 className="text-white font-semibold mb-1 line-clamp-1">
                      {noticia.titulo}
                    </h3>
                    
                    <p className="text-gray-400 text-sm line-clamp-2 mb-2">
                      {noticia.texto}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-2">
                        {noticia.bairro && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {noticia.bairro}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatarTempo(noticia.criado_em)}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-gray-400">
                        <TrendingUp className="w-3 h-3" />
                        {noticia.relevancia}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Botão publicar (apenas para usuários autorizados) */}
      {usuario && (
        <button
          onClick={onPublicar}
          className="fixed bottom-24 right-4 w-14 h-14 bg-[#1751FF] hover:bg-[#1445CC] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 z-10"
        >
          <Newspaper className="w-6 h-6 text-white" />
        </button>
      )}
    </div>
  )
}
