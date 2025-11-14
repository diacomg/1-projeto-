'use client'

import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuth } from '@/contexts/AuthContext'
import { buscarAlertasPorCidade } from '@/app/actions'
import { Alerta } from '@/lib/types'
import { Plus, MapPin, AlertTriangle, Navigation } from 'lucide-react'

// Fix para ícones do Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

const TIPOS_ALERTA = ['Todos', 'Assalto', 'Suspeito', 'Tiroteio', 'Trânsito', 'Clima', 'Incêndio']

// Ícones personalizados para cada tipo
const getIconeAlerta = (tipo: string) => {
  switch (tipo) {
    case 'Assalto':
      return '🔴'
    case 'Suspeito':
      return '🟠'
    case 'Tiroteio':
      return '🚨'
    case 'Trânsito':
      return '🚧'
    case 'Clima':
      return '🌧'
    case 'Incêndio':
      return '🔥'
    default:
      return '📍'
  }
}

// Criar ícone customizado baseado no nível de risco
const criarIconeCustomizado = (tipo: string, nivelRisco: string) => {
  let cor = '#6B7280' // cinza (Normal)
  if (nivelRisco === 'Atenção') cor = '#F59E0B' // amarelo/laranja
  if (nivelRisco === 'Alto Risco') cor = '#EF4444' // vermelho

  const icone = getIconeAlerta(tipo)

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${cor};
        width: 40px;
        height: 40px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          font-size: 20px;
        ">${icone}</span>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  })
}

// Ícone do usuário (azul)
const iconeUsuario = L.divIcon({
  className: 'user-marker',
  html: `
    <div style="
      background-color: #1751FF;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
})

// Componente para centralizar o mapa na localização do usuário
function CentralizarMapa({ posicao }: { posicao: [number, number] }) {
  const map = useMap()
  
  useEffect(() => {
    if (posicao) {
      map.setView(posicao, 13)
    }
  }, [posicao, map])
  
  return null
}

type MapaAoVivoProps = {
  onEnviarAlerta: () => void
}

export function MapaAoVivo({ onEnviarAlerta }: MapaAoVivoProps) {
  const { usuario } = useAuth()
  const [alertas, setAlertas] = useState<Alerta[]>([])
  const [alertasFiltrados, setAlertasFiltrados] = useState<Alerta[]>([])
  const [filtroAtivo, setFiltroAtivo] = useState('Todos')
  const [loading, setLoading] = useState(true)
  const [localizacaoUsuario, setLocalizacaoUsuario] = useState<[number, number] | null>(null)
  const [alertaSelecionado, setAlertaSelecionado] = useState<Alerta | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Carregar alertas
  const carregarAlertas = async () => {
    if (!usuario) return

    const resultado = await buscarAlertasPorCidade(usuario.cidade)

    if (resultado.success && resultado.data) {
      setAlertas(resultado.data)
      aplicarFiltro(resultado.data, filtroAtivo)
    }

    setLoading(false)
  }

  // Aplicar filtro
  const aplicarFiltro = (alertasParaFiltrar: Alerta[], filtro: string) => {
    if (filtro === 'Todos') {
      setAlertasFiltrados(alertasParaFiltrar)
    } else {
      setAlertasFiltrados(alertasParaFiltrar.filter((a) => a.tipo === filtro))
    }
  }

  // Capturar localização do usuário
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocalizacaoUsuario([position.coords.latitude, position.coords.longitude])
        },
        (error) => {
          console.error('Erro ao obter localização:', error)
          // Localização padrão (São Paulo)
          setLocalizacaoUsuario([-23.5505, -46.6333])
        }
      )
    } else {
      // Localização padrão (São Paulo)
      setLocalizacaoUsuario([-23.5505, -46.6333])
    }
  }, [])

  // Carregar alertas inicialmente
  useEffect(() => {
    carregarAlertas()
  }, [usuario])

  // Atualização automática a cada 10 segundos
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      carregarAlertas()
    }, 10000) // 10 segundos

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [usuario, filtroAtivo])

  // Atualizar filtro
  const handleFiltroChange = (novoFiltro: string) => {
    setFiltroAtivo(novoFiltro)
    aplicarFiltro(alertas, novoFiltro)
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
        return 'text-red-400'
      case 'Atenção':
        return 'text-yellow-400'
      default:
        return 'text-gray-400'
    }
  }

  if (!localizacaoUsuario) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0A0A0A]">
        <div className="text-center">
          <Navigation className="w-12 h-12 text-[#1751FF] mx-auto mb-4 animate-pulse" />
          <p className="text-white">Obtendo sua localização...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-screen bg-[#0A0A0A]">
      {/* Filtros */}
      <div className="absolute top-4 left-4 right-4 z-[1000] bg-[#1A1A1A]/95 backdrop-blur-sm rounded-2xl p-3 border border-gray-800">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {TIPOS_ALERTA.map((tipo) => (
            <button
              key={tipo}
              onClick={() => handleFiltroChange(tipo)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                filtroAtivo === tipo
                  ? 'bg-[#1751FF] text-white'
                  : 'bg-[#0A0A0A] text-gray-400 hover:text-white'
              }`}
            >
              {tipo}
            </button>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
          <span>{alertasFiltrados.length} alertas no mapa</span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Atualização automática
          </span>
        </div>
      </div>

      {/* Mapa */}
      <MapContainer
        center={localizacaoUsuario}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <CentralizarMapa posicao={localizacaoUsuario} />

        {/* Marcador do usuário */}
        <Marker position={localizacaoUsuario} icon={iconeUsuario}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold">Você está aqui</p>
              <p className="text-xs text-gray-600">{usuario?.cidade}</p>
            </div>
          </Popup>
        </Marker>

        {/* Marcadores de alertas */}
        {alertasFiltrados
          .filter((alerta) => alerta.latitude && alerta.longitude)
          .map((alerta) => (
            <Marker
              key={alerta.id}
              position={[alerta.latitude!, alerta.longitude!]}
              icon={criarIconeCustomizado(alerta.tipo, alerta.nivel_risco)}
              eventHandlers={{
                click: () => setAlertaSelecionado(alerta),
              }}
            >
              <Popup>
                <div className="min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{getIconeAlerta(alerta.tipo)}</span>
                    <span className="font-semibold">{alerta.tipo}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{alerta.descricao}</p>
                  <div className="space-y-1 text-xs text-gray-500">
                    <div className="flex items-center justify-between">
                      <span>Urgência:</span>
                      <span className="font-medium">{alerta.urgencia}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Bairro:</span>
                      <span className="font-medium">{alerta.bairro}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Nível de Risco:</span>
                      <span className={`font-medium ${getCorRisco(alerta.nivel_risco)}`}>
                        {alerta.nivel_risco}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Tempo:</span>
                      <span className="font-medium">{formatarTempo(alerta.criado_em)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      // Aqui você pode adicionar navegação para tela de detalhes
                      alert('Funcionalidade de detalhes em desenvolvimento')
                    }}
                    className="w-full mt-3 bg-[#1751FF] hover:bg-[#1445CC] text-white text-sm font-medium py-2 rounded-lg transition-colors"
                  >
                    Ver detalhes
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      {/* Botão Flutuante - Enviar Alerta */}
      <button
        onClick={onEnviarAlerta}
        className="fixed bottom-24 right-4 w-14 h-14 bg-[#1751FF] hover:bg-[#1445CC] rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 z-[1000]"
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      {/* Legenda */}
      <div className="absolute bottom-24 left-4 z-[1000] bg-[#1A1A1A]/95 backdrop-blur-sm rounded-2xl p-4 border border-gray-800">
        <h4 className="text-white font-semibold text-sm mb-3">Legenda</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-500 rounded-full"></div>
            <span className="text-xs text-gray-400">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
            <span className="text-xs text-gray-400">Atenção</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span className="text-xs text-gray-400">Alto Risco</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#1751FF] rounded-full"></div>
            <span className="text-xs text-gray-400">Você</span>
          </div>
        </div>
      </div>

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 bg-[#0A0A0A]/80 flex items-center justify-center z-[2000]">
          <div className="text-center">
            <MapPin className="w-12 h-12 text-[#1751FF] mx-auto mb-4 animate-bounce" />
            <p className="text-white">Carregando alertas...</p>
          </div>
        </div>
      )}
    </div>
  )
}
