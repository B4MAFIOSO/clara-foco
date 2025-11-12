"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Check, Crown, Bell, Zap, Star, ArrowLeft, CreditCard, Smartphone, FileText, Copy, Loader2, CheckCircle2, QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "sonner"

type PaymentMethod = 'pix' | 'credit' | 'debit' | 'boleto'
type PlanType = 'weekly' | 'monthly' | 'yearly'

interface PaymentData {
  id: string
  status: string
  amount: number
  pixCode?: string
  pixQRCode?: string
  pixPhone?: string
  expiresAt?: string
}

interface Plan {
  id: PlanType
  name: string
  price: number
  period: string
  description: string
  savings?: string
  highlight?: boolean
}

const plans: Plan[] = [
  {
    id: 'weekly',
    name: 'Semanal',
    price: 9.90,
    period: 'por semana',
    description: 'Experimente por 7 dias'
  },
  {
    id: 'monthly',
    name: 'Mensal',
    price: 29.90,
    period: 'por mês',
    description: 'Mais popular',
    highlight: true
  },
  {
    id: 'yearly',
    name: 'Anual',
    price: 99.90,
    period: 'por ano',
    description: 'Economize R$ 258,90',
    savings: '72% OFF'
  }
]

export default function PremiumPage() {
  const router = useRouter()
  const [isPremium, setIsPremium] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix')
  const [loading, setLoading] = useState(false)
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('monthly')

  // Verifica se já é premium
  useEffect(() => {
    const premium = localStorage.getItem("isPremium")
    if (premium === "true") {
      setIsPremium(true)
    }
  }, [])

  // Verifica pagamento periodicamente
  useEffect(() => {
    if (!paymentData || paymentData.status === 'approved') return

    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/check-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentId: paymentData.id })
        })

        const data = await response.json()
        
        if (data.approved) {
          setPaymentData({ ...paymentData, status: 'approved' })
          setIsPremium(true)
          localStorage.setItem("isPremium", "true")
          
          toast.success("Pagamento confirmado!", {
            description: "Bem-vindo ao ClaraMente Premium!"
          })

          // Solicita permissão de notificações
          if ("Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().then((permission) => {
              if (permission === "granted") {
                setNotificationsEnabled(true)
                new Notification("ClaraMente Premium", {
                  body: "Pagamento confirmado! Você agora tem acesso a todos os recursos.",
                  icon: "/icon.svg"
                })
              }
            })
          }

          setTimeout(() => {
            setShowPayment(false)
            setPaymentData(null)
          }, 3000)
        }
      } catch (error) {
        console.error('Erro ao verificar pagamento:', error)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [paymentData])

  const handleInitiatePayment = () => {
    if (!email || !name) {
      toast.error("Preencha todos os campos")
      return
    }
    setShowPayment(true)
  }

  const handleCreatePayment = async () => {
    setLoading(true)
    
    try {
      const selectedPlanData = plans.find(p => p.id === selectedPlan)
      
      const response = await fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          name, 
          paymentMethod,
          plan: selectedPlan,
          amount: selectedPlanData?.price
        })
      })

      const data = await response.json()

      if (data.success) {
        setPaymentData(data.payment)
        toast.success("Pagamento criado!", {
          description: paymentMethod === 'pix' 
            ? "Escaneie o QR Code ou copie o código PIX" 
            : "Siga as instruções para finalizar"
        })
      } else {
        toast.error("Erro ao criar pagamento")
      }
    } catch (error) {
      console.error('Erro:', error)
      toast.error("Erro ao processar pagamento")
    } finally {
      setLoading(false)
    }
  }

  const copyPixCode = () => {
    if (paymentData?.pixCode) {
      navigator.clipboard.writeText(paymentData.pixCode)
      toast.success("Código PIX copiado!")
    }
  }

  const premiumFeatures = [
    {
      icon: Zap,
      title: "Foco Maior",
      description: "Sessões de foco estendidas de até 120 minutos com pausas personalizadas"
    },
    {
      icon: Bell,
      title: "Notificações no Celular",
      description: "Receba lembretes inteligentes para suas sessões de foco e respiração"
    },
    {
      icon: Star,
      title: "Sons Premium",
      description: "Acesso a biblioteca completa com 20+ sons ambientes de alta qualidade"
    },
    {
      icon: Crown,
      title: "Estatísticas Avançadas",
      description: "Análise detalhada do seu progresso com gráficos e insights personalizados"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 dark:from-slate-900 dark:via-purple-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b border-blue-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/")}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-yellow-400 via-orange-500 to-pink-600 flex items-center justify-center shadow-lg">
                <Crown className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                  ClaraMente Premium
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Desbloqueie todo o potencial</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 sm:py-12 max-w-6xl">
        {!isPremium ? (
          <div className="space-y-8">
            {!showPayment ? (
              <>
                {/* Plans Section */}
                <div className="text-center mb-8">
                  <h2 className="text-3xl sm:text-4xl font-bold mb-4">Escolha seu plano</h2>
                  <p className="text-gray-600 dark:text-gray-400 text-lg">
                    Transforme sua rotina de foco e mindfulness
                  </p>
                </div>

                {/* Plans Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                  {plans.map((plan) => (
                    <Card 
                      key={plan.id}
                      className={`p-6 sm:p-8 relative transition-all duration-300 cursor-pointer ${
                        selectedPlan === plan.id
                          ? 'border-2 border-yellow-400 dark:border-yellow-600 shadow-2xl scale-105'
                          : 'border-2 border-transparent hover:border-yellow-200 dark:hover:border-yellow-800 hover:shadow-xl'
                      } ${
                        plan.highlight
                          ? 'bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20'
                          : 'bg-white/70 dark:bg-slate-800/70'
                      }`}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      {plan.savings && (
                        <div className="absolute -top-3 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                          {plan.savings}
                        </div>
                      )}
                      
                      {plan.highlight && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-1 rounded-full text-xs font-bold">
                          MAIS POPULAR
                        </div>
                      )}

                      <div className="text-center space-y-4">
                        <h3 className="text-2xl font-bold">{plan.name}</h3>
                        
                        <div>
                          <div className="text-5xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                            R$ {plan.price.toFixed(2).replace('.', ',')}
                          </div>
                          <div className="text-gray-600 dark:text-gray-400 mt-1">{plan.period}</div>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">
                          {plan.description}
                        </p>

                        <div className={`w-6 h-6 mx-auto rounded-full border-2 flex items-center justify-center ${
                          selectedPlan === plan.id
                            ? 'border-yellow-500 bg-yellow-500'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}>
                          {selectedPlan === plan.id && (
                            <Check className="w-4 h-4 text-white" />
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Form */}
                <Card className="p-8 sm:p-12 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700 max-w-2xl mx-auto">
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <h3 className="text-2xl font-bold mb-2">Dados para cadastro</h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Você receberá um código de verificação no email
                      </p>
                    </div>

                    <Input
                      type="text"
                      placeholder="Seu nome completo"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="text-base"
                    />
                    <Input
                      type="email"
                      placeholder="Seu melhor e-mail"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="text-base"
                    />

                    <Button
                      onClick={handleInitiatePayment}
                      size="lg"
                      className="w-full py-6 text-lg bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold shadow-xl"
                    >
                      Continuar para Pagamento
                    </Button>

                    <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                      Cancele quando quiser • Sem compromisso
                    </p>
                  </div>
                </Card>

                {/* Features Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12">
                  {premiumFeatures.map((feature, index) => (
                    <Card 
                      key={index}
                      className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700 hover:shadow-xl transition-all duration-300"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shrink-0">
                          <feature.icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Comparison */}
                <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
                  <h2 className="text-2xl font-bold text-center mb-6">O que está incluído</h2>
                  <div className="space-y-4">
                    {[
                      "Sessões de foco ilimitadas",
                      "Todos os modos de respiração",
                      "Sons ambientes premium (20+)",
                      "Notificações inteligentes",
                      "Estatísticas avançadas",
                      "Sessões de até 120 minutos",
                      "Jardim mental expandido",
                      "Suporte prioritário"
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-gray-700 dark:text-gray-300">{item}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </>
            ) : (
              /* Payment Screen */
              <div className="space-y-6">
                <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">Finalizar Pagamento</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowPayment(false)
                        setPaymentData(null)
                      }}
                    >
                      Voltar
                    </Button>
                  </div>

                  {!paymentData ? (
                    <>
                      {/* Payment Method Selection */}
                      <div className="space-y-6">
                        <div>
                          <Label className="text-base font-semibold mb-4 block">
                            Escolha a forma de pagamento
                          </Label>
                          <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                            <div className="space-y-3">
                              <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                                <RadioGroupItem value="pix" id="pix" />
                                <Label htmlFor="pix" className="flex items-center gap-3 cursor-pointer flex-1">
                                  <Smartphone className="w-5 h-5 text-blue-600" />
                                  <div>
                                    <div className="font-semibold">PIX</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Aprovação instantânea</div>
                                  </div>
                                </Label>
                              </div>

                              <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                                <RadioGroupItem value="credit" id="credit" />
                                <Label htmlFor="credit" className="flex items-center gap-3 cursor-pointer flex-1">
                                  <CreditCard className="w-5 h-5 text-purple-600" />
                                  <div>
                                    <div className="font-semibold">Cartão de Crédito</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Parcelamento disponível</div>
                                  </div>
                                </Label>
                              </div>

                              <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                                <RadioGroupItem value="debit" id="debit" />
                                <Label htmlFor="debit" className="flex items-center gap-3 cursor-pointer flex-1">
                                  <CreditCard className="w-5 h-5 text-green-600" />
                                  <div>
                                    <div className="font-semibold">Cartão de Débito</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Débito em conta</div>
                                  </div>
                                </Label>
                              </div>

                              <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                                <RadioGroupItem value="boleto" id="boleto" />
                                <Label htmlFor="boleto" className="flex items-center gap-3 cursor-pointer flex-1">
                                  <FileText className="w-5 h-5 text-orange-600" />
                                  <div>
                                    <div className="font-semibold">Boleto Bancário</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Aprovação em 1-2 dias úteis</div>
                                  </div>
                                </Label>
                              </div>
                            </div>
                          </RadioGroup>
                        </div>

                        {/* Summary */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Plano Premium</span>
                            <span className="font-semibold">{plans.find(p => p.id === selectedPlan)?.name}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Período</span>
                            <span className="font-semibold">{plans.find(p => p.id === selectedPlan)?.period}</span>
                          </div>
                          <div className="border-t border-blue-200 dark:border-blue-800 pt-2 mt-2">
                            <div className="flex justify-between font-bold text-lg">
                              <span>Total</span>
                              <span className="text-blue-600 dark:text-blue-400">
                                R$ {plans.find(p => p.id === selectedPlan)?.price.toFixed(2).replace('.', ',')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <Button
                          onClick={handleCreatePayment}
                          disabled={loading}
                          className="w-full py-6 text-lg bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                              Processando...
                            </>
                          ) : (
                            'Confirmar Pagamento'
                          )}
                        </Button>
                      </div>
                    </>
                  ) : paymentData.status === 'approved' ? (
                    /* Payment Approved */
                    <div className="text-center py-8 space-y-6">
                      <div className="w-20 h-20 mx-auto rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-2">
                          Pagamento Confirmado!
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          Bem-vindo ao ClaraMente Premium
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* Payment Instructions */
                    <div className="space-y-6">
                      {paymentMethod === 'pix' && (
                        <>
                          <div className="text-center space-y-4">
                            <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 px-4 py-2 rounded-full text-sm font-semibold">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Aguardando pagamento
                            </div>

                            <h3 className="text-xl font-bold">Pague com PIX</h3>
                            <p className="text-gray-600 dark:text-gray-400">
                              Escaneie o QR Code ou copie o código PIX
                            </p>

                            {/* QR Code Placeholder */}
                            <div className="bg-white p-6 rounded-lg inline-block">
                              <div className="w-48 h-48 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                                <QrCode className="w-24 h-24 text-gray-400" />
                              </div>
                            </div>

                            {/* PIX Info */}
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg space-y-3">
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                Chave PIX (Telefone):
                              </div>
                              <div className="font-mono font-bold text-lg">
                                {paymentData.pixPhone}
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                Valor: <span className="font-bold text-blue-600">R$ {paymentData.amount.toFixed(2).replace('.', ',')}</span>
                              </div>
                            </div>

                            {/* Copy Button */}
                            <Button
                              onClick={copyPixCode}
                              variant="outline"
                              className="w-full"
                            >
                              <Copy className="w-4 h-4 mr-2" />
                              Copiar código PIX
                            </Button>

                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              O pagamento será confirmado automaticamente em alguns segundos
                            </p>
                          </div>
                        </>
                      )}

                      {paymentMethod === 'credit' && (
                        <div className="text-center space-y-4 py-8">
                          <CreditCard className="w-16 h-16 mx-auto text-purple-600" />
                          <h3 className="text-xl font-bold">Cartão de Crédito</h3>
                          <p className="text-gray-600 dark:text-gray-400">
                            Você será redirecionado para a página segura de pagamento
                          </p>
                          <Button className="bg-purple-600 hover:bg-purple-700">
                            Ir para pagamento
                          </Button>
                        </div>
                      )}

                      {paymentMethod === 'debit' && (
                        <div className="text-center space-y-4 py-8">
                          <CreditCard className="w-16 h-16 mx-auto text-green-600" />
                          <h3 className="text-xl font-bold">Cartão de Débito</h3>
                          <p className="text-gray-600 dark:text-gray-400">
                            Você será redirecionado para a página segura de pagamento
                          </p>
                          <Button className="bg-green-600 hover:bg-green-700">
                            Ir para pagamento
                          </Button>
                        </div>
                      )}

                      {paymentMethod === 'boleto' && (
                        <div className="text-center space-y-4 py-8">
                          <FileText className="w-16 h-16 mx-auto text-orange-600" />
                          <h3 className="text-xl font-bold">Boleto Bancário</h3>
                          <p className="text-gray-600 dark:text-gray-400">
                            Seu boleto será gerado e enviado por e-mail
                          </p>
                          <Button className="bg-orange-600 hover:bg-orange-700">
                            Gerar boleto
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Success Message */}
            <Card className="p-8 sm:p-12 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                <Check className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Bem-vindo ao Premium!</h2>
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-6">
                Você agora tem acesso a todos os recursos exclusivos do ClaraMente
              </p>
              <Button
                onClick={() => router.push("/")}
                size="lg"
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
              >
                Começar a usar
              </Button>
            </Card>

            {/* Settings */}
            <Card className="p-6 sm:p-8 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <h2 className="text-2xl font-bold mb-6">Configurações Premium</h2>
              
              <div className="space-y-6">
                {/* Notifications Toggle */}
                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <Label htmlFor="notifications" className="text-base font-semibold cursor-pointer">
                        Notificações no Celular
                      </Label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Receba lembretes para suas sessões
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="notifications"
                    checked={notificationsEnabled}
                    onCheckedChange={(checked) => {
                      setNotificationsEnabled(checked)
                      if (checked && "Notification" in window) {
                        Notification.requestPermission()
                      }
                    }}
                  />
                </div>

                {/* Extended Focus */}
                <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    <div>
                      <Label className="text-base font-semibold">
                        Foco Estendido
                      </Label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Sessões de até 120 minutos disponíveis
                      </p>
                    </div>
                  </div>
                  <div className="text-green-600 dark:text-green-400 font-semibold">
                    Ativo
                  </div>
                </div>

                {/* Premium Sounds */}
                <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    <div>
                      <Label className="text-base font-semibold">
                        Sons Premium
                      </Label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        20+ sons ambientes de alta qualidade
                      </p>
                    </div>
                  </div>
                  <div className="text-green-600 dark:text-green-400 font-semibold">
                    Ativo
                  </div>
                </div>
              </div>
            </Card>

            {/* Subscription Info */}
            <Card className="p-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border-blue-100 dark:border-slate-700">
              <h3 className="font-semibold mb-4">Informações da Assinatura</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Plano</span>
                  <span className="font-semibold">Premium {plans.find(p => p.id === selectedPlan)?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Valor</span>
                  <span className="font-semibold">R$ {plans.find(p => p.id === selectedPlan)?.price.toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Status</span>
                  <span className="text-green-600 dark:text-green-400 font-semibold">Ativo</span>
                </div>
                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                  <Button variant="outline" className="w-full" size="sm">
                    Gerenciar Assinatura
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
