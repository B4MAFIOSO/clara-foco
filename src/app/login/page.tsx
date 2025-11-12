"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { toast } from "sonner"
import { Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [isLogin, setIsLogin] = useState(true)
  const [error, setError] = useState("")
  const [showVerification, setShowVerification] = useState(false)
  const [verificationCode, setVerificationCode] = useState("")
  const [sentCode, setSentCode] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validação básica
    if (!email || !password || (!isLogin && !name)) {
      setError("Por favor, preencha todos os campos")
      return
    }

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres")
      return
    }

    // Se for cadastro, envia código de verificação
    if (!isLogin) {
      setLoading(true)
      try {
        const response = await fetch('/api/send-verification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, name })
        })

        const data = await response.json()

        if (data.success) {
          setSentCode(data.code) // Em produção, o código viria por email
          setShowVerification(true)
          toast.success("Código enviado!", {
            description: `Enviamos um código de verificação para ${email}`
          })
        } else {
          setError("Erro ao enviar código de verificação")
        }
      } catch (error) {
        console.error('Erro:', error)
        setError("Erro ao processar solicitação")
      } finally {
        setLoading(false)
      }
      return
    }

    // Login direto (sem verificação)
    localStorage.setItem("isAuthenticated", "true")
    localStorage.setItem("userEmail", email)
    router.push("/")
  }

  const handleVerifyCode = () => {
    if (verificationCode === sentCode) {
      // Código correto - completa o cadastro
      localStorage.setItem("isAuthenticated", "true")
      localStorage.setItem("userEmail", email)
      localStorage.setItem("userName", name)
      
      toast.success("Cadastro confirmado!", {
        description: "Bem-vindo ao ClaraMente!"
      })
      
      router.push("/")
    } else {
      setError("Código de verificação incorreto")
      toast.error("Código incorreto", {
        description: "Verifique o código enviado para seu email"
      })
    }
  }

  const resendCode = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
      })

      const data = await response.json()

      if (data.success) {
        setSentCode(data.code)
        toast.success("Código reenviado!", {
          description: "Verifique seu email"
        })
      }
    } catch (error) {
      console.error('Erro:', error)
      toast.error("Erro ao reenviar código")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 dark:from-slate-900 dark:via-purple-950 dark:to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-blue-100 dark:border-slate-700 shadow-2xl">
        <div className="text-center mb-8">
          {/* Logo */}
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-400 via-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
            <svg viewBox="0 0 40 40" className="w-9 h-9">
              <circle cx="20" cy="20" r="3" fill="white" opacity="0.95"/>
              <ellipse cx="20" cy="12" rx="2.5" ry="5" fill="white" opacity="0.85"/>
              <ellipse cx="25.5" cy="14.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(45 25.5 14.5)"/>
              <ellipse cx="28" cy="20" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(90 28 20)"/>
              <ellipse cx="25.5" cy="25.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(135 25.5 25.5)"/>
              <ellipse cx="20" cy="28" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(180 20 28)"/>
              <ellipse cx="14.5" cy="25.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(225 14.5 25.5)"/>
              <ellipse cx="12" cy="20" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(270 12 20)"/>
              <ellipse cx="14.5" cy="14.5" rx="2.5" ry="5" fill="white" opacity="0.85" transform="rotate(315 14.5 14.5)"/>
              <circle cx="20" cy="20" r="1.2" fill="white"/>
            </svg>
          </div>
          
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            ClaraMente
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {showVerification 
              ? "Verifique seu email" 
              : isLogin 
                ? "Bem-vindo de volta" 
                : "Crie sua conta"}
          </p>
        </div>

        {!showVerification ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nome completo
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {!isLogin && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 px-4 py-3 rounded-lg text-sm">
                <p className="font-semibold mb-1">📧 Verificação por email</p>
                <p className="text-xs">Você receberá um código de verificação no email cadastrado antes de acessar o app.</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-6 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  {isLogin ? "Entrar" : "Criar Conta"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin)
                  setError("")
                }}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                {isLogin ? "Não tem conta? Cadastre-se" : "Já tem conta? Faça login"}
              </button>
            </div>
          </form>
        ) : (
          /* Verification Screen */
          <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-center">
              <Mail className="w-12 h-12 mx-auto mb-3 text-blue-600 dark:text-blue-400" />
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                Enviamos um código de 6 dígitos para:
              </p>
              <p className="font-semibold text-blue-600 dark:text-blue-400">{email}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="code">Código de verificação</Label>
              <Input
                id="code"
                type="text"
                placeholder="000000"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full text-center text-2xl tracking-widest font-mono"
                maxLength={6}
              />
            </div>

            {/* Código de demonstração (remover em produção) */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 text-center">
              <p className="text-xs text-yellow-800 dark:text-yellow-300 mb-1">
                🔒 Código de demonstração:
              </p>
              <p className="font-mono font-bold text-lg text-yellow-900 dark:text-yellow-200">
                {sentCode}
              </p>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button
              onClick={handleVerifyCode}
              disabled={verificationCode.length !== 6}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-6 shadow-lg"
            >
              Verificar e Entrar
            </Button>

            <div className="text-center space-y-2">
              <button
                type="button"
                onClick={resendCode}
                disabled={loading}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                {loading ? "Reenviando..." : "Não recebeu? Reenviar código"}
              </button>
              
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setShowVerification(false)
                    setVerificationCode("")
                    setError("")
                  }}
                  className="text-sm text-gray-600 dark:text-gray-400 hover:underline"
                >
                  Voltar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-slate-700">
          <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            Sua mente no presente. Seu foco no agora.
          </p>
        </div>
      </Card>
    </div>
  )
}
