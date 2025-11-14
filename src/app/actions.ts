'use server'

import { supabase } from '@/lib/supabase'
import { Alerta, Usuario, ConfirmacaoAlerta, Noticia } from '@/lib/types'
import { revalidatePath } from 'next/cache'

// Verificar se Supabase está configurado
const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  return url && url !== 'https://example.supabase.co' && (url.startsWith('http://') || url.startsWith('https://'))
}

// ============= USUÁRIOS =============

export async function criarUsuario(dados: { nome: string; email: string; cidade: string; senha: string }) {
  try {
    if (!isSupabaseConfigured()) {
      return { 
        success: false, 
        error: 'Supabase não configurado. Vá em Configurações → Integrações → Conectar Supabase' 
      }
    }

    // Verificar se email já existe
    const { data: usuarioExistente } = await supabase
      .from('usuarios')
      .select('id')
      .eq('email', dados.email)
      .single()

    if (usuarioExistente) {
      return { success: false, error: 'Email já cadastrado' }
    }

    // Criar usuário
    const { data, error } = await supabase
      .from('usuarios')
      .insert({
        nome: dados.nome,
        email: dados.email,
        cidade: dados.cidade,
      })
      .select()
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function fazerLogin(email: string, senha: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { 
        success: false, 
        error: 'Supabase não configurado. Vá em Configurações → Integrações → Conectar Supabase' 
      }
    }

    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', email)
      .single()

    if (error || !data) {
      return { success: false, error: 'Email ou senha incorretos' }
    }

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarUsuarioPorId(id: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: false, error: 'Supabase não configurado' }
    }

    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

// ============= ALERTAS =============

export async function criarAlerta(alerta: {
  tipo: string
  descricao: string
  bairro: string
  cidade: string
  urgencia: string
  usuario_id: string
  latitude?: number
  longitude?: number
}) {
  try {
    if (!isSupabaseConfigured()) {
      return { 
        success: false, 
        error: 'Supabase não configurado. Vá em Configurações → Integrações → Conectar Supabase' 
      }
    }

    const { data, error } = await supabase
      .from('alertas')
      .insert({
        ...alerta,
        nivel_risco: 'Normal',
      })
      .select()
      .single()

    if (error) throw error

    // Atualizar nível de risco
    await atualizarNivelRisco(data.id)

    // Verificar se deve criar notícia automaticamente
    await verificarCriacaoNoticiaAutomatica(data.id)

    revalidatePath('/')
    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarAlertasPorCidade(cidade: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: [] }
    }

    const { data, error } = await supabase
      .from('alertas')
      .select(`
        *,
        confirmacoes:confirmacoes_alerta(count)
      `)
      .eq('cidade', cidade)
      .order('criado_em', { ascending: false })

    if (error) throw error

    // Adicionar contagem de confirmações
    const alertasComConfirmacoes = data.map((alerta: any) => ({
      ...alerta,
      confirmacoes: alerta.confirmacoes[0]?.count || 0,
    }))

    return { success: true, data: alertasComConfirmacoes }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarAlertasPorBairro(cidade: string, bairro: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: [] }
    }

    const { data, error } = await supabase
      .from('alertas')
      .select(`
        *,
        confirmacoes:confirmacoes_alerta(count)
      `)
      .eq('cidade', cidade)
      .eq('bairro', bairro)
      .order('criado_em', { ascending: false })

    if (error) throw error

    const alertasComConfirmacoes = data.map((alerta: any) => ({
      ...alerta,
      confirmacoes: alerta.confirmacoes[0]?.count || 0,
    }))

    return { success: true, data: alertasComConfirmacoes }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarAlertaPorId(id: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: false, error: 'Supabase não configurado' }
    }

    const { data, error } = await supabase
      .from('alertas')
      .select(`
        *,
        confirmacoes:confirmacoes_alerta(count)
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    const alertaComConfirmacoes = {
      ...data,
      confirmacoes: data.confirmacoes[0]?.count || 0,
    }

    return { success: true, data: alertaComConfirmacoes }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarEstatisticasCidade(cidade: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: null }
    }

    // Buscar alertas dos últimos 7 dias
    const seteDiasAtras = new Date()
    seteDiasAtras.setDate(seteDiasAtras.getDate() - 7)

    const { data: alertas, error } = await supabase
      .from('alertas')
      .select('*')
      .eq('cidade', cidade)
      .gte('criado_em', seteDiasAtras.toISOString())

    if (error) throw error

    // Calcular estatísticas
    const porTipo: Record<string, number> = {}
    const porBairro: Record<string, number> = {}
    
    alertas.forEach((alerta: any) => {
      porTipo[alerta.tipo] = (porTipo[alerta.tipo] || 0) + 1
      porBairro[alerta.bairro] = (porBairro[alerta.bairro] || 0) + 1
    })

    const bairrosMaisPerigosos = Object.entries(porBairro)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([bairro, total]) => ({ bairro, total }))

    return {
      success: true,
      data: {
        totalAlertas: alertas.length,
        porTipo,
        bairrosMaisPerigosos,
      },
    }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

// ============= CONFIRMAÇÕES =============

export async function confirmarAlerta(alerta_id: string, usuario_id: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { 
        success: false, 
        error: 'Supabase não configurado. Vá em Configurações → Integrações → Conectar Supabase' 
      }
    }

    // Verificar se já confirmou
    const { data: jaConfirmou } = await supabase
      .from('confirmacoes_alerta')
      .select('id')
      .eq('alerta_id', alerta_id)
      .eq('usuario_id', usuario_id)
      .single()

    if (jaConfirmou) {
      return { success: false, error: 'Você já confirmou este alerta' }
    }

    // Criar confirmação
    const { data, error } = await supabase
      .from('confirmacoes_alerta')
      .insert({
        alerta_id,
        usuario_id,
      })
      .select()
      .single()

    if (error) throw error

    // Atualizar nível de risco
    await atualizarNivelRisco(alerta_id)

    // Verificar se deve criar notícia automaticamente
    await verificarCriacaoNoticiaAutomatica(alerta_id)

    revalidatePath('/')
    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function verificarSeConfirmou(alerta_id: string, usuario_id: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { confirmou: false }
    }

    const { data, error } = await supabase
      .from('confirmacoes_alerta')
      .select('id')
      .eq('alerta_id', alerta_id)
      .eq('usuario_id', usuario_id)
      .single()

    return { confirmou: !!data }
  } catch (error: any) {
    return { confirmou: false }
  }
}

// ============= NOTÍCIAS =============

export async function buscarNoticiasPorCidade(cidade: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: [] }
    }

    const { data, error } = await supabase
      .from('noticias')
      .select('*')
      .eq('cidade', cidade)
      .order('destaque', { ascending: false })
      .order('relevancia', { ascending: false })
      .order('criado_em', { ascending: false })
      .limit(50)

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarNoticiasPorCategoria(cidade: string, categoria: 'Oficial' | 'Comunidade') {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: [] }
    }

    const { data, error } = await supabase
      .from('noticias')
      .select('*')
      .eq('cidade', cidade)
      .eq('categoria', categoria)
      .order('destaque', { ascending: false })
      .order('relevancia', { ascending: false })
      .order('criado_em', { ascending: false })
      .limit(50)

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarNoticiasPorBairro(cidade: string, bairro: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: [] }
    }

    const { data, error } = await supabase
      .from('noticias')
      .select('*')
      .eq('cidade', cidade)
      .eq('bairro', bairro)
      .order('destaque', { ascending: false })
      .order('relevancia', { ascending: false })
      .order('criado_em', { ascending: false })
      .limit(50)

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarNoticiasUltimas24h(cidade: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: [] }
    }

    const vinteCuatroHorasAtras = new Date()
    vinteCuatroHorasAtras.setHours(vinteCuatroHorasAtras.getHours() - 24)

    const { data, error } = await supabase
      .from('noticias')
      .select('*')
      .eq('cidade', cidade)
      .gte('criado_em', vinteCuatroHorasAtras.toISOString())
      .order('destaque', { ascending: false })
      .order('relevancia', { ascending: false })
      .order('criado_em', { ascending: false })
      .limit(50)

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function buscarNoticiasMaisRelevantes(cidade: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { success: true, data: [] }
    }

    const seteDiasAtras = new Date()
    seteDiasAtras.setDate(seteDiasAtras.getDate() - 7)

    const { data, error } = await supabase
      .from('noticias')
      .select('*')
      .eq('cidade', cidade)
      .gte('criado_em', seteDiasAtras.toISOString())
      .gte('relevancia', 5)
      .order('relevancia', { ascending: false })
      .order('criado_em', { ascending: false })
      .limit(50)

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function criarNoticia(noticia: {
  titulo: string
  texto: string
  categoria: 'Oficial' | 'Comunidade'
  cidade: string
  bairro?: string
  created_by: string
  imagem?: string
  destaque?: boolean
}) {
  try {
    if (!isSupabaseConfigured()) {
      return { 
        success: false, 
        error: 'Supabase não configurado. Vá em Configurações → Integrações → Conectar Supabase' 
      }
    }

    const { data, error } = await supabase
      .from('noticias')
      .insert({
        ...noticia,
        relevancia: 0,
        destaque: noticia.destaque || false,
      })
      .select()
      .single()

    if (error) throw error

    revalidatePath('/')
    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function marcarComoRelevante(noticia_id: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { 
        success: false, 
        error: 'Supabase não configurado' 
      }
    }

    // Buscar notícia atual
    const { data: noticia, error: fetchError } = await supabase
      .from('noticias')
      .select('relevancia')
      .eq('id', noticia_id)
      .single()

    if (fetchError) throw fetchError

    // Incrementar relevância
    const { data, error } = await supabase
      .from('noticias')
      .update({ relevancia: (noticia.relevancia || 0) + 1 })
      .eq('id', noticia_id)
      .select()
      .single()

    if (error) throw error

    revalidatePath('/')
    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function reportarNoticia(noticia_id: string, usuario_id: string, motivo: string) {
  try {
    if (!isSupabaseConfigured()) {
      return { 
        success: false, 
        error: 'Supabase não configurado' 
      }
    }

    const { data, error } = await supabase
      .from('report_noticias')
      .insert({
        noticia_id,
        usuario_id,
        motivo,
      })
      .select()
      .single()

    if (error) throw error

    return { success: true, data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

// ============= LÓGICA DE RISCO =============

async function atualizarNivelRisco(alerta_id: string) {
  try {
    if (!isSupabaseConfigured()) {
      return
    }

    // Buscar alerta
    const { data: alerta, error: alertaError } = await supabase
      .from('alertas')
      .select('criado_em, nivel_risco')
      .eq('id', alerta_id)
      .single()

    if (alertaError) throw alertaError

    // Verificar expiração (6 horas)
    const seisHorasAtras = new Date()
    seisHorasAtras.setHours(seisHorasAtras.getHours() - 6)
    const dataAlerta = new Date(alerta.criado_em)

    if (
      (alerta.nivel_risco === 'Atenção' || alerta.nivel_risco === 'Alto Risco') &&
      dataAlerta < seisHorasAtras
    ) {
      // Expirou - voltar para Normal
      await supabase
        .from('alertas')
        .update({ nivel_risco: 'Normal' })
        .eq('id', alerta_id)
      
      revalidatePath('/')
      return
    }

    // Contar confirmações
    const { count, error } = await supabase
      .from('confirmacoes_alerta')
      .select('*', { count: 'exact', head: true })
      .eq('alerta_id', alerta_id)

    if (error) throw error

    // Total de sinais = confirmações + 1 (alerta original)
    const totalSinais = (count || 0) + 1

    let nivelRisco = 'Normal'
    if (totalSinais >= 5) {
      nivelRisco = 'Alto Risco'
    } else if (totalSinais >= 3) {
      nivelRisco = 'Atenção'
    }

    // Atualizar nível de risco
    const { error: updateError } = await supabase
      .from('alertas')
      .update({ nivel_risco: nivelRisco })
      .eq('id', alerta_id)

    if (updateError) throw updateError

    revalidatePath('/')
  } catch (error: any) {
    console.error('Erro ao atualizar nível de risco:', error)
  }
}

// ============= AUTOMAÇÃO: TRANSFORMAR ALERTA EM NOTÍCIA =============

async function verificarCriacaoNoticiaAutomatica(alerta_id: string) {
  try {
    if (!isSupabaseConfigured()) {
      return
    }

    // Buscar alerta com confirmações
    const { data: alerta, error: alertaError } = await supabase
      .from('alertas')
      .select(`
        *,
        confirmacoes:confirmacoes_alerta(count)
      `)
      .eq('id', alerta_id)
      .single()

    if (alertaError) throw alertaError

    const totalConfirmacoes = alerta.confirmacoes[0]?.count || 0

    // Se atingiu 5 confirmações (Alto Risco), criar notícia automaticamente
    if (totalConfirmacoes >= 5) {
      // Verificar se já existe notícia para este alerta
      const { data: noticiaExistente } = await supabase
        .from('noticias')
        .select('id')
        .eq('texto', `Alerta de alto risco confirmado: ${alerta.descricao}`)
        .single()

      if (!noticiaExistente) {
        // Criar notícia comunitária automaticamente
        await supabase
          .from('noticias')
          .insert({
            titulo: `Alerta de alto risco confirmado na região - ${alerta.tipo}`,
            texto: `Alerta de alto risco confirmado: ${alerta.descricao}`,
            categoria: 'Comunidade',
            cidade: alerta.cidade,
            bairro: alerta.bairro,
            created_by: alerta.usuario_id,
            relevancia: 5,
            destaque: false,
          })

        revalidatePath('/')
      }
    }
  } catch (error: any) {
    console.error('Erro ao verificar criação de notícia automática:', error)
  }
}
