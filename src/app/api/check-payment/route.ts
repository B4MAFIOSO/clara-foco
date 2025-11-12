import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { paymentId } = body

    // Simula verificação de pagamento
    // Em produção, você consultaria a API do Mercado Pago
    
    // Para demonstração, simula aprovação após 10 segundos
    const paymentCreatedAt = parseInt(paymentId.split('-')[1])
    const now = Date.now()
    const elapsed = now - paymentCreatedAt

    let status = 'pending'
    if (elapsed > 10000) { // 10 segundos para demo
      status = 'approved'
    }

    return NextResponse.json({
      success: true,
      status,
      approved: status === 'approved'
    })
  } catch (error) {
    console.error('Erro ao verificar pagamento:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao verificar pagamento' },
      { status: 500 }
    )
  }
}
