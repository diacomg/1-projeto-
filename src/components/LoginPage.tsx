'use client'

import { useState } from 'react'
import { criarUsuario, fazerLogin } from '@/app/actions'
import { useAuth } from '@/contexts/AuthContext'
import { Shield, Mail, Lock, User, MapPin } from 'lucide-react'

export function LoginPage() {
  const { setUsuario } = useAuth()
  const [modo, setModo] = useState<'login' | 'cadastro'>('login')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')

  const [formLogin, setFormLogin] = useState({ email: '', senha: '' })
  const [formCadastro, setFormCadastro] = useState({
    nome: '',
    email: '',
    senha: '',
    cidade: '',
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErro('')

    const resultado = await fazerLogin(formLogin.email, formLogin.senha)

    if (resultado.success && resultado.data) {
      setUsuario({
        ...resultado.data,
        premium: resultado.data.premium || false,
      })
    } else {
      setErro(resultado.error || 'Erro ao fazer login')
    }

    setLoading(false)
  }

  const handleCadastro = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErro('')

    const resultado = await criarUsuario(formCadastro)

    if (resultado.success && resultado.data) {
      setUsuario({
        ...resultado.data,
        premium: false,
      })
    } else {
      setErro(resultado.error || 'Erro ao criar conta')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo e Título */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#1751FF] rounded-2xl mb-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Vizinhança Segura</h1>
          <p className="text-gray-400">Sua comunidade mais protegida</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setModo('login')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              modo === 'login'
                ? 'bg-[#1751FF] text-white'
                : 'bg-[#1A1A1A] text-gray-400 hover:bg-[#222]'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setModo('cadastro')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              modo === 'cadastro'
                ? 'bg-[#1751FF] text-white'
                : 'bg-[#1A1A1A] text-gray-400 hover:bg-[#222]'
            }`}
          >
            Cadastro
          </button>
        </div>

        {/* Formulários */}
        <div className="bg-[#1A1A1A] rounded-2xl p-6">
          {erro && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
              {erro}
            </div>
          )}

          {modo === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={formLogin.email}
                    onChange={(e) => setFormLogin({ ...formLogin, email: e.target.value })}
                    className="w-full bg-[#0A0A0A] border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] transition-colors"
                    placeholder="seu@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="password"
                    required
                    value={formLogin.senha}
                    onChange={(e) => setFormLogin({ ...formLogin, senha: e.target.value })}
                    className="w-full bg-[#0A0A0A] border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1751FF] hover:bg-[#1445CC] text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCadastro} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome completo
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={formCadastro.nome}
                    onChange={(e) => setFormCadastro({ ...formCadastro, nome: e.target.value })}
                    className="w-full bg-[#0A0A0A] border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] transition-colors"
                    placeholder="João Silva"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={formCadastro.email}
                    onChange={(e) => setFormCadastro({ ...formCadastro, email: e.target.value })}
                    className="w-full bg-[#0A0A0A] border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] transition-colors"
                    placeholder="seu@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="password"
                    required
                    value={formCadastro.senha}
                    onChange={(e) => setFormCadastro({ ...formCadastro, senha: e.target.value })}
                    className="w-full bg-[#0A0A0A] border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Cidade
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={formCadastro.cidade}
                    onChange={(e) => setFormCadastro({ ...formCadastro, cidade: e.target.value })}
                    className="w-full bg-[#0A0A0A] border border-gray-800 rounded-xl py-3 pl-11 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-[#1751FF] transition-colors"
                    placeholder="São Paulo"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1751FF] hover:bg-[#1445CC] text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Criando conta...' : 'Criar conta'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
