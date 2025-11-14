'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { confirmarAlerta, verificarSeConfirmou } from '@/app/actions'
import { Alerta } from '@/lib/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { getIconeAlerta, getCorNivelRisco, formatarTempoRelativo } from '@/lib/utils-alerta'

interface DetalheAlertaDialogProps {
  alerta: Alerta
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function DetalheAlertaDialog({ alerta, open, onOpenChange, onSuccess }: DetalheAlertaDialogProps) {
  const { usuario } = useAuth()
  const [loading, setLoading] = useState(false)
  const [jaConfirmou, setJaConfirmou] = useState(false)
  const [erro, setErro] = useState('')

  const IconeAlerta = getIconeAlerta(alerta.tipo)
  const corRisco = getCorNivelRisco(alerta.nivel_risco)

  useEffect(() => {
    const verificar = async () => {
      if (!usuario) return
      const resultado = await verificarSeConfirmou(alerta.id, usuario.id)
      setJaConfirmou(resultado.confirmou)
    }
    verificar()
  }, [alerta.id, usuario])

  const handleConfirmar = async () => {
    if (!usuario) return

    setErro('')
    setLoading(true)

    try {
      const resultado = await confirmarAlerta(alerta.id, usuario.id)
      
      if (resultado.success) {
        setJaConfirmou(true)
        onSuccess()
      } else {
        setErro(resultado.error || 'Erro ao confirmar alerta')
      }
    } catch (error) {
      setErro('Erro ao processar solicitação')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-900 border-gray-800 text-gray-100 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-3">
            <div className="p-2 bg-gray-800 rounded-lg">
              <IconeAlerta className="w-6 h-6 text-blue-400" />
            </div>
            {alerta.tipo}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Nível de Risco */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Nível de Risco</span>
            <Badge className={`${corRisco} border`}>
              {alerta.nivel_risco}
            </Badge>
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-300">Descrição</h4>
            <p className="text-gray-100 bg-gray-800 p-3 rounded-lg">
              {alerta.descricao}
            </p>
          </div>

          {/* Localização */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-300">Localização</h4>
            <div className="flex items-center gap-2 text-gray-100">
              <MapPin className="w-4 h-4 text-blue-400" />
              <span>{alerta.bairro}, {alerta.cidade}</span>
            </div>
            {alerta.latitude && alerta.longitude && (
              <p className="text-xs text-gray-500">
                Coordenadas: {alerta.latitude.toFixed(6)}, {alerta.longitude.toFixed(6)}
              </p>
            )}
          </div>

          {/* Urgência */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Urgência</span>
            <Badge 
              variant="outline" 
              className={`
                ${alerta.urgencia === 'Alta' ? 'border-red-700 text-red-400' : ''}
                ${alerta.urgencia === 'Média' ? 'border-yellow-700 text-yellow-400' : ''}
                ${alerta.urgencia === 'Baixa' ? 'border-gray-700 text-gray-400' : ''}
              `}
            >
              {alerta.urgencia}
            </Badge>
          </div>

          {/* Tempo */}
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock className="w-4 h-4" />
            <span>{formatarTempoRelativo(alerta.criado_em)}</span>
          </div>

          {/* Confirmações */}
          <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Confirmações</span>
              <span className="text-lg font-bold text-blue-400">
                {alerta.confirmacoes || 0}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Pessoas confirmaram esta ocorrência
            </p>
          </div>

          {/* Botão Confirmar */}
          {erro && (
            <div className="p-3 bg-red-900/20 border border-red-700 rounded-md">
              <p className="text-sm text-red-400">{erro}</p>
            </div>
          )}

          {jaConfirmou ? (
            <Button
              disabled
              className="w-full bg-green-900/20 border border-green-700 text-green-400 hover:bg-green-900/20"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Você já confirmou este alerta
            </Button>
          ) : (
            <Button
              onClick={handleConfirmar}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              {loading ? 'Confirmando...' : 'Confirmar ocorrência'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
