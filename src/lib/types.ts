export type Usuario = {
  id: string
  nome: string
  email: string
  cidade: string
  bairro?: string
  premium: boolean
  criado_em?: string
}

export type Alerta = {
  id: string
  tipo: 'Assalto' | 'Suspeito' | 'Tiroteio' | 'Barulho' | 'Incêndio' | 'Trânsito' | 'Clima'
  descricao: string
  cidade: string
  bairro: string
  urgencia: 'Baixa' | 'Média' | 'Alta'
  nivel_risco: 'Normal' | 'Atenção' | 'Alto Risco'
  latitude?: number | null
  longitude?: number | null
  foto?: string | null
  usuario_id: string
  criado_em: string
  confirmacoes?: number
}

export type ConfirmacaoAlerta = {
  id: string
  alerta_id: string
  usuario_id: string
  criado_em: string
}

export type Noticia = {
  id: string
  titulo: string
  texto: string
  categoria: 'Oficial' | 'Comunidade'
  cidade: string
  bairro?: string | null
  created_by?: string | null
  imagem?: string | null
  criado_em: string
  relevancia: number
  destaque: boolean
}

export type ReportNoticia = {
  id: string
  noticia_id: string
  usuario_id: string
  motivo: string
  criado_em: string
}
