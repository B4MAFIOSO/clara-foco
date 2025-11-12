import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name } = body

    // Gera código de 6 dígitos
    const code = Math.floor(100000 + Math.random() * 900000).toString()

    // Em produção, aqui você enviaria o email usando um serviço como:
    // - Resend
    // - SendGrid
    // - AWS SES
    // - Nodemailer
    
    console.log(`Código de verificação para ${email}: ${code}`)

    // Simulação de envio de email
    // Em produção, remova o código da resposta e envie apenas por email
    return NextResponse.json({
      success: true,
      code, // REMOVER EM PRODUÇÃO - apenas para demonstração
      message: 'Código enviado com sucesso'
    })
  } catch (error) {
    console.error('Erro ao enviar código:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao enviar código de verificação' },
      { status: 500 }
    )
  }
}
