import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || ""
})

export async function POST(request: NextRequest) {
  try {
    const { message, context } = await request.json()

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Mensagem inválida" },
        { status: 400 }
      )
    }

    const systemPrompt = `Você é um assistente inteligente do ClaraMente, um app de foco mental e mindfulness.

FUNCIONALIDADES DO APP:
1. **Timer de Foco**: Pomodoro (25min), 52/17 (52min), e modo personalizado
2. **Missão do Dia**: Definir objetivos claros para cada sessão
3. **Diário de Foco**: Registrar sentimentos, distrações e aprendizados
4. **Sincronização com Calendário**: Bloquear distrações durante eventos
5. **Respiração Guiada**: Técnicas 4-7-8, Box Breathing e Calm
6. **Jardim Mental**: Gamificação com árvores plantadas a cada sessão
7. **Sons Ambientes**: Chuva, floresta, café e silêncio
8. **Check-in de Tarefas**: Marcar o que foi feito após cada sessão

RECURSOS PREMIUM (R$ 9,90/semana, R$ 29,90/mês, R$ 99,90/ano):
- Sessões de até 120 minutos (vs 60 minutos gratuito)
- Notificações no celular quando sessão termina
- 20+ sons ambientes premium
- Notificações antes de eventos do calendário

CONTEXTO DO USUÁRIO:
- Premium: ${context.isPremium ? "Sim" : "Não"}
- Total de sessões: ${context.totalSessions}
- Tem missão do dia: ${context.hasDailyMission ? "Sim" : "Não"}
- Tarefas registradas: ${context.tasksCount}
- Registros no diário: ${context.entriesCount}

INSTRUÇÕES:
- Seja amigável, prestativo e motivador
- Responda em português brasileiro
- Use emojis quando apropriado
- Seja conciso mas completo
- Se o usuário perguntar sobre recursos premium, explique os benefícios
- Incentive o uso das funcionalidades do app
- Dê dicas práticas de foco e produtividade
- Se não souber algo específico, seja honesto mas ofereça alternativas

Responda à mensagem do usuário de forma útil e engajadora.`

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      temperature: 0.7,
      max_tokens: 500
    })

    const response = completion.choices[0]?.message?.content || "Desculpe, não consegui processar sua mensagem."

    return NextResponse.json({ response })
  } catch (error) {
    console.error("Erro no chat:", error)
    return NextResponse.json(
      { error: "Erro ao processar mensagem" },
      { status: 500 }
    )
  }
}
