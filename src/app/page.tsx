'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { LoginPage } from '@/components/LoginPage'
import { HomePage } from '@/components/HomePage'

export default function Home() {
  const { usuario, isLoading } = useAuth()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0A0A0A]">
        <div className="text-blue-400">Carregando...</div>
      </div>
    )
  }

  if (!usuario) {
    return <LoginPage />
  }

  return <HomePage />
}
