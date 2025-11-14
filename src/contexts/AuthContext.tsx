'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Usuario = {
  id: string
  nome: string
  email: string
  cidade: string
  bairro?: string
  premium: boolean
}

type AuthContextType = {
  usuario: Usuario | null
  setUsuario: (usuario: Usuario | null) => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  setUsuario: () => {},
  isLoading: true,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Verificar se há usuário no localStorage
    const usuarioSalvo = localStorage.getItem('usuario')
    if (usuarioSalvo) {
      setUsuario(JSON.parse(usuarioSalvo))
    }
    setIsLoading(false)
  }, [])

  const handleSetUsuario = (novoUsuario: Usuario | null) => {
    setUsuario(novoUsuario)
    if (novoUsuario) {
      localStorage.setItem('usuario', JSON.stringify(novoUsuario))
    } else {
      localStorage.removeItem('usuario')
    }
  }

  return (
    <AuthContext.Provider value={{ usuario, setUsuario: handleSetUsuario, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
