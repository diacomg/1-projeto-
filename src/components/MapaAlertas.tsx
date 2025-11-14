'use client'

import { useState, useEffect } from 'react'
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps'
import { Alerta } from '@/lib/types'
import { AlertTriangle, MapPin, Clock, Users } from 'lucide-react'

interface MapaAlertasProps {
  alertas: Alerta[]
  onConfirmarAlerta?: (alertaId: string) => void
}

export function MapaAlertas({ alertas, onConfirmarAlerta }: MapaAlertasProps) {
  const [selectedAlerta, setSelectedAlerta] = useState<Alerta | null>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [mapCenter, setMapCenter] = useState({ lat: -23.5505, lng: -46.6333 }) // São Paulo padrão

  // Capturar localização do usuário
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          setUserLocation(location)
          setMapCenter(location)
        },
        (error) => {
          console.log('Erro ao obter localização:', error)
        }
      )
    }
  }, [])

  const formatarTempo = (data: string) => {
    const agora = new Date()
    const dataAlerta = new Date(data)
    const diff = Math.floor((agora.getTime() - dataAlerta.getTime()) / 1000)

    if (diff < 60) return 'Agora'
    if (diff < 3600) return `${Math.floor(diff / 60)}m atrás`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`
    return `${Math.floor(diff / 86400)}d atrás`
  }

  const getCorPorRisco = (nivel: string) => {
    switch (nivel) {
      case 'Alto Risco':
        return '#ef4444' // vermelho
      case 'Atenção':
        return '#eab308' // amarelo
      default:
        return '#6b7280' // cinza
    }
  }

  const getCorPorTipo = (tipo: string) => {
    switch (tipo) {
      case 'Assalto':
        return '#dc2626'
      case 'Tiroteio':
        return '#991b1b'
      case 'Suspeito':
        return '#ea580c'
      case 'Incêndio':
        return '#f97316'
      case 'Trânsito':
        return '#3b82f6'
      case 'Barulho':
        return '#8b5cf6'
      case 'Clima':
        return '#06b6d4'
      default:
        return '#6b7280'
    }
  }

  // Filtrar alertas com coordenadas válidas
  const alertasComLocalizacao = alertas.filter(
    (alerta) => alerta.latitude && alerta.longitude
  )

  // Se não houver API key, mostrar mensagem
  const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="w-full h-[600px] bg-[#1A1A1A] rounded-2xl border border-gray-800 flex items-center justify-center">
        <div className="text-center p-6">
          <MapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold mb-2">Google Maps não configurado</h3>
          <p className="text-gray-400 text-sm mb-4">
            Configure a variável NEXT_PUBLIC_GOOGLE_MAPS_API_KEY para visualizar o mapa
          </p>
          <a
            href="https://developers.google.com/maps/documentation/javascript/get-api-key"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1751FF] hover:underline text-sm"
          >
            Como obter uma API Key do Google Maps
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden border border-gray-800">
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
        <Map
          defaultCenter={mapCenter}
          defaultZoom={13}
          mapId="vizinhanca-segura-map"
          gestureHandling="greedy"
          disableDefaultUI={false}
          style={{ width: '100%', height: '100%' }}
        >
          {/* Marcador da localização do usuário */}
          {userLocation && (
            <AdvancedMarker position={userLocation}>
              <div className="w-4 h-4 bg-[#1751FF] rounded-full border-4 border-white shadow-lg" />
            </AdvancedMarker>
          )}

          {/* Marcadores dos alertas */}
          {alertasComLocalizacao.map((alerta) => (
            <AdvancedMarker
              key={alerta.id}
              position={{ lat: alerta.latitude!, lng: alerta.longitude! }}
              onClick={() => setSelectedAlerta(alerta)}
            >
              <Pin
                background={getCorPorRisco(alerta.nivel_risco)}
                borderColor={getCorPorTipo(alerta.tipo)}
                glyphColor="#ffffff"
                scale={1.2}
              />
            </AdvancedMarker>
          ))}

          {/* InfoWindow do alerta selecionado */}
          {selectedAlerta && (
            <InfoWindow
              position={{
                lat: selectedAlerta.latitude!,
                lng: selectedAlerta.longitude!,
              }}
              onCloseClick={() => setSelectedAlerta(null)}
            >
              <div className="p-2 max-w-xs">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{selectedAlerta.tipo}</h3>
                    <p className="text-xs text-gray-600 mt-1">
                      {selectedAlerta.urgencia} • {selectedAlerta.nivel_risco}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-gray-700 mb-3 line-clamp-3">
                  {selectedAlerta.descricao}
                </p>

                <div className="flex items-center gap-3 text-xs text-gray-600 mb-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {selectedAlerta.bairro}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatarTempo(selectedAlerta.criado_em)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {selectedAlerta.confirmacoes || 0}
                  </span>
                </div>

                {onConfirmarAlerta && (
                  <button
                    onClick={() => {
                      onConfirmarAlerta(selectedAlerta.id)
                      setSelectedAlerta(null)
                    }}
                    className="w-full bg-[#1751FF] hover:bg-[#1445CC] text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors"
                  >
                    Confirmar ocorrência
                  </button>
                )}
              </div>
            </InfoWindow>
          )}
        </Map>
      </APIProvider>

      {/* Legenda */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
        <h4 className="text-xs font-semibold text-gray-900 mb-2">Níveis de Risco</h4>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-xs text-gray-700">Alto Risco</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-xs text-gray-700">Atenção</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-500" />
            <span className="text-xs text-gray-700">Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#1751FF]" />
            <span className="text-xs text-gray-700">Você</span>
          </div>
        </div>
      </div>

      {/* Contador de alertas */}
      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#1751FF]" />
          <span className="text-sm font-semibold text-gray-900">
            {alertasComLocalizacao.length} alertas no mapa
          </span>
        </div>
      </div>
    </div>
  )
}
