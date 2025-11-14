import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Validação para garantir que não quebre o app
const isValidUrl = supabaseUrl && (supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://'))

if (!isValidUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase não configurado. Configure em: Configurações → Integrações → Supabase')
}

// Usar URL e key válidas mesmo sem configuração para não quebrar o app
// Mas NÃO fazer requisições reais se não estiver configurado
const finalUrl = isValidUrl ? supabaseUrl : 'https://placeholder.supabase.co'
const finalKey = supabaseAnonKey || 'placeholder-key'

export const supabase = createClient(finalUrl, finalKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
})

export type Database = {
  public: {
    Tables: {
      usuarios: {
        Row: {
          id: string
          nome: string
          email: string
          cidade: string
          created_at: string
        }
        Insert: {
          id?: string
          nome: string
          email: string
          cidade: string
          created_at?: string
        }
        Update: {
          id?: string
          nome?: string
          email?: string
          cidade?: string
          created_at?: string
        }
      }
      alertas: {
        Row: {
          id: string
          tipo: 'Assalto' | 'Suspeito' | 'Tiroteio' | 'Barulho' | 'Trânsito' | 'Clima' | 'Incêndio'
          descricao: string
          bairro: string
          cidade: string
          latitude: number | null
          longitude: number | null
          urgencia: 'Baixa' | 'Média' | 'Alta'
          nivel_risco: 'Normal' | 'Atenção' | 'Alto Risco'
          usuario_id: string
          criado_em: string
        }
        Insert: {
          id?: string
          tipo: 'Assalto' | 'Suspeito' | 'Tiroteio' | 'Barulho' | 'Trânsito' | 'Clima' | 'Incêndio'
          descricao: string
          bairro: string
          cidade: string
          latitude?: number | null
          longitude?: number | null
          urgencia: 'Baixa' | 'Média' | 'Alta'
          nivel_risco?: 'Normal' | 'Atenção' | 'Alto Risco'
          usuario_id: string
          criado_em?: string
        }
        Update: {
          id?: string
          tipo?: 'Assalto' | 'Suspeito' | 'Tiroteio' | 'Barulho' | 'Trânsito' | 'Clima' | 'Incêndio'
          descricao?: string
          bairro?: string
          cidade?: string
          latitude?: number | null
          longitude?: number | null
          urgencia?: 'Baixa' | 'Média' | 'Alta'
          nivel_risco?: 'Normal' | 'Atenção' | 'Alto Risco'
          usuario_id?: string
          criado_em?: string
        }
      }
      confirmacoes_alerta: {
        Row: {
          id: string
          alerta_id: string
          usuario_id: string
          criado_em: string
        }
        Insert: {
          id?: string
          alerta_id: string
          usuario_id: string
          criado_em?: string
        }
        Update: {
          id?: string
          alerta_id?: string
          usuario_id?: string
          criado_em?: string
        }
      }
    }
  }
}
