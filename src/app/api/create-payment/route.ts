import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name, paymentMethod, plan, amount } = body

    // Simula criação de pagamento
    // Em produção, você integraria com Mercado Pago API
    const paymentId = `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    // Determina o valor baseado no plano
    const planAmount = amount || 29.90
    
    // Dados do PIX para pagamento
    const pixData = {
      id: paymentId,
      status: 'pending',
      amount: planAmount,
      plan: plan || 'monthly',
      description: `ClaraMente Premium - ${plan === 'weekly' ? 'Semanal' : plan === 'yearly' ? 'Anual' : 'Mensal'}`,
      payer: { email, name },
      paymentMethod,
      // PIX Copia e Cola (simulado - em produção viria da API do Mercado Pago)
      pixCode: '00020126580014br.gov.bcb.pix013644999589988520400005303986540509.905802BR5925CLARAMETE PREMIUM6009SAO PAULO62070503***63041D3D',
      pixQRCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutos
      pixPhone: '(44) 99958-9988'
    }

    return NextResponse.json({
      success: true,
      payment: pixData
    })
  } catch (error) {
    console.error('Erro ao criar pagamento:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao processar pagamento' },
      { status: 500 }
    )
  }
}
