'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { criarAlerta } from '@/app/actions'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MapPin } from 'lucide-react'
import { TIPOS_ALERTA, URGENCIAS } from '@/lib/utils-alerta'

interface EnviarAlertaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EnviarAlertaDialog({ open, onOpenChange, onSuccess }: EnviarAlertaDialogProps) {
  const { usuario } = useAuth()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [usandoLocalizacao, setUsandoLocalizacao] = useState(false)

  const [formData, setFormData] = useState({
    tipo: '',
    descricao: '',
    bairro: '',
    urgencia: '',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
  })

  const obterLocalizacao = () => {
    if (!navigator.geolocation) {
      setErro('Geolocalização não suportada pelo navegador')
      return
    }

    setUsandoLocalizacao(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setUsandoLocalizacao(false)
      },
      (error) => {
        setErro('Erro ao obter localização')
        setUsandoLocalizacao(false)
      }
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!usuario) return

    setErro('')
    setLoading(true)

    try {
      const resultado = await criarAlerta({
        tipo: formData.tipo,
        descricao: formData.descricao,
        bairro: formData.bairro,
        cidade: usuario.cidade,
        urgencia: formData.urgencia,
        usuario_id: usuario.id,
        latitude: formData.latitude,
        longitude: formData.longitude,
      })

      if (resultado.success) {
        onSuccess()
        onOpenChange(false)
        setFormData({
          tipo: '',
          descricao: '',
          bairro: '',
          urgencia: '',
          latitude: undefined,
          longitude: undefined,
        })
      } else {
        setErro(resultado.error || 'Erro ao enviar alerta')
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
          <DialogTitle className="text-xl font-bold">Enviar Alerta</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tipo" className="text-gray-300">Tipo de Alerta</Label>
            <Select value={formData.tipo} onValueChange={(value) => setFormData({ ...formData, tipo: value })}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-gray-100">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                {TIPOS_ALERTA.map((tipo) => (
                  <SelectItem key={tipo.value} value={tipo.value} className="text-gray-100">
                    {tipo.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao" className="text-gray-300">Descrição</Label>
            <Textarea
              id="descricao"
              placeholder="Descreva o que está acontecendo..."
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              required
              className="bg-gray-800 border-gray-700 text-gray-100 placeholder:text-gray-500 min-h-24"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bairro" className="text-gray-300">Bairro</Label>
            <Input
              id="bairro"
              type="text"
              placeholder="Nome do bairro"
              value={formData.bairro}
              onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
              required
              className="bg-gray-800 border-gray-700 text-gray-100 placeholder:text-gray-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cidade" className="text-gray-300">Cidade</Label>
            <Input
              id="cidade"
              type="text"
              value={usuario?.cidade || ''}
              disabled
              className="bg-gray-800 border-gray-700 text-gray-400"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="urgencia" className="text-gray-300">Urgência</Label>
            <Select value={formData.urgencia} onValueChange={(value) => setFormData({ ...formData, urgencia: value })}>
              <SelectTrigger className="bg-gray-800 border-gray-700 text-gray-100">
                <SelectValue placeholder="Selecione a urgência" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                {URGENCIAS.map((urgencia) => (
                  <SelectItem key={urgencia.value} value={urgencia.value} className="text-gray-100">
                    {urgencia.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              onClick={obterLocalizacao}
              disabled={usandoLocalizacao}
              className="w-full bg-gray-800 border-gray-700 text-gray-100 hover:bg-gray-700"
            >
              <MapPin className="w-4 h-4 mr-2" />
              {usandoLocalizacao ? 'Obtendo localização...' : 
               formData.latitude ? 'Localização obtida ✓' : 'Usar minha localização'}
            </Button>
          </div>

          {erro && (
            <div className="p-3 bg-red-900/20 border border-red-700 rounded-md">
              <p className="text-sm text-red-400">{erro}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 bg-gray-800 border-gray-700 text-gray-100 hover:bg-gray-700"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? 'Enviando...' : 'Enviar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
