import { TipoAlerta } from './types'
import { 
  ShieldAlert, 
  Eye, 
  Siren, 
  Volume2, 
  Car, 
  Cloud, 
  Flame 
} from 'lucide-react'

export const TIPOS_ALERTA: { value: TipoAlerta; label: string }[] = [
  { value: 'Assalto', label: 'Assalto' },
  { value: 'Suspeito', label: 'Suspeito' },
  { value: 'Tiroteio', label: 'Tiroteio' },
  { value: 'Barulho', label: 'Barulho' },
  { value: 'Trânsito', label: 'Trânsito' },
  { value: 'Clima', label: 'Clima' },
  { value: 'Incêndio', label: 'Incêndio' },
]

export const URGENCIAS = [
  { value: 'Baixa', label: 'Baixa' },
  { value: 'Média', label: 'Média' },
  { value: 'Alta', label: 'Alta' },
]

export const getIconeAlerta = (tipo: TipoAlerta) => {
  switch (tipo) {
    case 'Assalto':
      return ShieldAlert
    case 'Suspeito':
      return Eye
    case 'Tiroteio':
      return Siren
    case 'Barulho':
      return Volume2
    case 'Trânsito':
      return Car
    case 'Clima':
      return Cloud
    case 'Incêndio':
      return Flame
    default:
      return ShieldAlert
  }
}

export const getCorNivelRisco = (nivel: string) => {
  switch (nivel) {
    case 'Normal':
      return 'text-gray-400 bg-gray-900/50 border-gray-700'
    case 'Atenção':
      return 'text-yellow-400 bg-yellow-900/20 border-yellow-700'
    case 'Alto Risco':
      return 'text-red-400 bg-red-900/20 border-red-700'
    default:
      return 'text-gray-400 bg-gray-900/50 border-gray-700'
  }
}

export const formatarTempoRelativo = (data: string) => {
  const agora = new Date()
  const dataAlerta = new Date(data)
  const diferencaMs = agora.getTime() - dataAlerta.getTime()
  const diferencaMinutos = Math.floor(diferencaMs / 60000)
  
  if (diferencaMinutos < 1) return 'Agora'
  if (diferencaMinutos < 60) return `Há ${diferencaMinutos} min`
  
  const diferencaHoras = Math.floor(diferencaMinutos / 60)
  if (diferencaHoras < 24) return `Há ${diferencaHoras}h`
  
  const diferencaDias = Math.floor(diferencaHoras / 24)
  return `Há ${diferencaDias}d`
}
