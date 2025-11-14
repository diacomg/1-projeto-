'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { criarNoticia } from '@/app/actions'
import { X, Send, Image as ImageIcon } from 'lucide-react'

type PublicarNoticiaProps = {
  onVoltar: () => void
  onPublicado: () => void
}

export function PublicarNoticia({ onVoltar, onPublicado }: PublicarNoticiaProps) {
  const { usuario } = useAuth()
  const [form, setForm] = useState({
    titulo: '',
    texto: '',
    categoria: 'Comunidade' as 'Oficial' | 'Comunidade',
    bairro: usuario?.bairro || '',
    imagem: '',
    destaque: false
  })
  const [enviando, setEnviando] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!usuario) return

    setEnviando(true)

    const resultado = await criarNoticia({
      ...form,
      cidade: usuario.cidade,
      created_by: usuario.id,
    })

    if (resultado.success) {
      onPublicado()
    } else {
      alert(resultado.error || 'Erro ao publicar notícia')
    }

    setEnviando(false)
  }

  const podeDefinirDestaque = usuario?.premium // Apenas premium pode destacar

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
          <h2 className="text-lg font-bold text-white">Publicar Notícia</h2>
          <div className="w-6" />
        </div>
      </div>

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Título */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Título *
          </label>
          <input
            type="text"
            required
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            placeholder="Título da notícia..."
            className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF]"
          />
        </div>

        {/* Texto */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Texto completo *
          </label>
          <textarea
            required
            value={form.texto}
            onChange={(e) => setForm({ ...form, texto: e.target.value })}
            rows={8}
            placeholder="Escreva o conteúdo da notícia..."
            className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] resize-none"
          />
        </div>

        {/* Categoria */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Categoria *
          </label>
          <select
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value as 'Oficial' | 'Comunidade' })}
            className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#1751FF]"
          >
            <option value="Comunidade">Comunidade</option>
            {usuario?.premium && <option value="Oficial">Oficial</option>}
          </select>
          {!usuario?.premium && (
            <p className="text-xs text-gray-500 mt-1">
              Apenas usuários Premium podem publicar notícias oficiais
            </p>
          )}
        </div>

        {/* Cidade e Bairro */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cidade
            </label>
            <input
              type="text"
              disabled
              value={usuario?.cidade}
              className="w-full bg-[#252525] border border-gray-800 rounded-xl py-3 px-4 text-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Bairro
            </label>
            <input
              type="text"
              value={form.bairro}
              onChange={(e) => setForm({ ...form, bairro: e.target.value })}
              placeholder="Opcional"
              className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF]"
            />
          </div>
        </div>

        {/* URL da Imagem */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            URL da Imagem (opcional)
          </label>
          <div className="relative">
            <input
              type="url"
              value={form.imagem}
              onChange={(e) => setForm({ ...form, imagem: e.target.value })}
              placeholder="https://exemplo.com/imagem.jpg"
              className="w-full bg-[#1A1A1A] border border-gray-800 rounded-xl py-3 px-4 pl-10 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF]"
            />
            <ImageIcon className="w-5 h-5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Destaque (apenas Premium) */}
        {podeDefinirDestaque && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.destaque}
                onChange={(e) => setForm({ ...form, destaque: e.target.checked })}
                className="w-5 h-5 rounded bg-[#1A1A1A] border-gray-700 text-yellow-500 focus:ring-yellow-500"
              />
              <div>
                <span className="text-white font-medium">Definir como destaque</span>
                <p className="text-xs text-gray-400 mt-0.5">
                  A notícia aparecerá no topo com destaque especial
                </p>
              </div>
            </label>
          </div>
        )}

        {/* Botão Publicar */}
        <button
          type="submit"
          disabled={enviando}
          className="w-full bg-[#1751FF] hover:bg-[#1445CC] text-white font-medium py-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Send className="w-5 h-5" />
          {enviando ? 'Publicando...' : 'Publicar Notícia'}
        </button>
      </form>
    </div>
  )
}
