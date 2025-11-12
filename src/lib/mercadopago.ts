// Configuração do Mercado Pago
export const MERCADOPAGO_PUBLIC_KEY = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY || ''

export interface PaymentData {
  amount: number
  description: string
  payer: {
    email: string
    name: string
  }
}

export interface PixPaymentResponse {
  id: string
  status: string
  qr_code: string
  qr_code_base64: string
  ticket_url?: string
}
