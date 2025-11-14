'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Noticia } from '@/lib/types'
import { 
  marcarComoRelevante,
  reportarNoticia
} from '@/app/actions'
import { 
  X, 
  MapPin, 
  Clock, 
  TrendingUp, 
  ThumbsUp,
  Flag,
  Shield,
  Users,
  Star
} from 'lucide-react'

type DetalheNoticiaProps = {
  noticia: Noticia
  onVoltar: () => void
  onAtualizar: () => void
}

const MOTIVOS_REPORT = [
  'Informação falsa',
  'Duplicada',
  'Ofensiva',
  'Risco de pânico'
]

export function DetalheNoticia({ noticia, onVoltar, onAtualizar }: DetalheNoticiaProps) {
  const { usuario } = useAuth()
  const [mostrarModalReport, setMostrarModalReport] = useState(false)
  const [motivoSelecionado, setMotivoSelecionado] = useState('')
  const [enviandoReport, setEnviandoReport] = useState(false)
  const [marcandoRelevante, setMarcandoRelevante] = useState(false)

  const formatarTempo = (data: string) => {
    const agora = new Date()
    const dataNoticia = new Date(data)
    const diff = Math.floor((agora.getTime() - dataNoticia.getTime()) / 1000)

    if (diff < 60) return 'Agora'
    if (diff < 3600) return `${Math.floor(diff / 60)} minutos atrás`
    if (diff < 86400) return `${Math.floor(diff / 3600)} horas atrás`
    return `${Math.floor(diff / 86400)} dias atrás`
  }

  const handleMarcarRelevante = async () => {
    if (!usuario) return

    setMarcandoRelevante(true)
    const resultado = await marcarComoRelevante(noticia.id)
    
    if (resultado.success) {
      onAtualizar()
    }
    
    setMarcandoRelevante(false)
  }

  const handleReportar = async () => {
    if (!usuario || !motivoSelecionado) return

    setEnviandoReport(true)
    const resultado = await reportarNoticia(noticia.id, usuario.id, motivoSelecionado)
    
    if (resultado.success) {
      setMostrarModalReport(false)
      setMotivoSelecionado('')
      alert('Notícia reportada com sucesso. Nossa equipe irá analisar.')
    }
    
    setEnviandoReport(false)
  }

  return (
    <div className="fixed inset-0 bg-[#0A0A0A] z-50 overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-[#1A1A1A] border-b border-gray-800 px-4 py-4 z-10">
        <div className="flex items-center justify-between">
          <button
            onClick={onVoltar}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-bold text-white">Notícia</h2>
          <div className="w-6" />
        </div>
      </div>

      {/* Conteúdo */}
      <div className="p-4 pb-24">
        {/* Imagem */}
        {noticia.imagem && (
          <div className="w-full h-64 bg-gray-800 rounded-2xl overflow-hidden mb-4">
            <img 
              src={noticia.imagem} 
              alt={noticia.titulo}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Badges */}
        <div className="flex items-center gap-2 mb-4">
          <span
            className={`text-xs font-medium px-3 py-1 rounded-lg ${
              noticia.categoria === 'Oficial'
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'bg-green-500/20 text-green-400 border border-green-500/30'
            }`}
          >
            {noticia.categoria === 'Oficial' ? (
              <span className="flex items-center gap-1">
                <Shield className="w-3 h-3" />
                Oficial
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                Comunidade
              </span>
            )}
          </span>

          {noticia.destaque && (
            <span className="flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              <Star className="w-3 h-3 fill-yellow-400" />
              Destaque
            </span>
          )}
        </div>

        {/* Título */}
        <h1 className="text-2xl font-bold text-white mb-4">
          {noticia.titulo}
        </h1>

        {/* Metadados */}
        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400 mb-6 pb-6 border-b border-gray-800">
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {noticia.bairro ? `${noticia.bairro}, ${noticia.cidade}` : noticia.cidade}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {formatarTempo(noticia.criado_em)}
          </span>
          <span className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            {noticia.relevancia} relevâncias
          </span>
        </div>

        {/* Fonte */}
        <div className="bg-[#1A1A1A] rounded-xl p-4 mb-6">
          <p className="text-sm text-gray-400">
            {noticia.categoria === 'Oficial' 
              ? '📢 Fonte oficial verificada'
              : '👥 Publicado pela comunidade'
            }
          </p>
        </div>

        {/* Texto completo */}
        <div className="prose prose-invert max-w-none">
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
            {noticia.texto}
          </p>
        </div>

        {/* Ações */}
        <div className="mt-8 space-y-3">
          <button
            onClick={handleMarcarRelevante}
            disabled={marcandoRelevante}
            className="w-full bg-[#1751FF]/10 hover:bg-[#1751FF]/20 text-[#1751FF] font-medium py-4 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ThumbsUp className="w-5 h-5" />
            {marcandoRelevante ? 'Marcando...' : 'Marcar como relevante'}
          </button>

          {noticia.categoria === 'Comunidade' && (
            <button
              onClick={() => setMostrarModalReport(true)}
              className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Flag className="w-5 h-5" />
              Reportar notícia falsa
            </button>
          )}
        </div>
      </div>

      {/* Modal de Report */}
      {mostrarModalReport && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#1A1A1A] rounded-2xl p-6 max-w-md w-full border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Reportar Notícia</h3>
              <button
                onClick={() => setMostrarModalReport(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-gray-400 text-sm mb-4">
              Por que você está reportando esta notícia?
            </p>

            <div className="space-y-2 mb-6">
              {MOTIVOS_REPORT.map((motivo) => (
                <button
                  key={motivo}
                  onClick={() => setMotivoSelecionado(motivo)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-colors ${
                    motivoSelecionado === motivo
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-[#252525] text-gray-400 hover:bg-[#2A2A2A]'
                  }`}
                >
                  {motivo}
                </button>
              ))}
            </div>

            <button
              onClick={handleReportar}
              disabled={!motivoSelecionado || enviandoReport}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {enviandoReport ? 'Enviando...' : 'Enviar Report'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
