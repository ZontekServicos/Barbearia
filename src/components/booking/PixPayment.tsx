import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { cardSurfaceFlat } from '@/components/ui/card'
import { Copy, MessageCircle, QrCode } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/services/api'
import type { PixView } from '@/services/public-booking'

/**
 * Seção de pagamento via Pix.
 *
 * Tudo vem pronto do backend: payload, QR e valor. Esta tela não calcula
 * dinheiro nem monta BR Code — só desenha e copia.
 *
 * O CTA "Já fiz o Pix" só abre uma conversa. Nada aqui muda o estado
 * do pagamento. No Pix estático quem confirma é
 * a barbearia conferindo o extrato; no dinâmico, a notificação do provedor.
 */

/**
 * Copia para a área de transferência com alternativa quando a API não está
 * disponível.
 *
 * `navigator.clipboard` exige contexto seguro e pode ser bloqueado; em HTTP
 * local ou WebView antiga ela simplesmente não existe. A alternativa é um
 * `textarea` fora da tela com `execCommand`, que ainda funciona nesses casos.
 * Falhando os dois, o valor continua visível para copiar à mão — e a tela diz
 * isso em vez de mentir que copiou.
 */
async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Bloqueada: cai na alternativa abaixo.
  }
  try {
    const field = document.createElement('textarea')
    field.value = value
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(field)
    return copied
  } catch {
    return false
  }
}

/** Botão que confirma o que aconteceu, inclusive quando não deu. */
function CopyButton({
  label,
  copiedLabel,
  value,
  variant = 'outline',
}: {
  label: string
  copiedLabel: string
  value: string
  variant?: 'default' | 'outline'
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function handle() {
    const copied = await copyText(value)
    setState(copied ? 'copied' : 'failed')
    setTimeout(() => setState('idle'), 2500)
  }

  return (
    <div>
      <Button variant={variant} className="w-full h-11" onClick={() => void handle()}>
        <Copy className="h-4 w-4 mr-2" />
        {state === 'copied' ? copiedLabel : label}
      </Button>
      {state === 'failed' && (
        <p role="status" className="mt-2 text-xs text-[var(--muted-foreground)]">
          Não foi possível copiar automaticamente. Selecione o texto acima e copie.
        </p>
      )}
      {state === 'copied' && (
        <p role="status" className="sr-only">
          {copiedLabel}
        </p>
      )}
    </div>
  )
}

/**
 * "Já fiz o Pix": registra no backend ANTES de abrir o WhatsApp.
 *
 * A ordem importa. Abrindo primeiro, uma falha no registro deixaria a pessoa com
 * a impressão de ter avisado enquanto o horário seguia vencendo pelo prazo de
 * pagamento. Então: POST, e só com ele bem-sucedido o WhatsApp abre.
 *
 * A tela pai mantém a declaração e o link manual depois de retirar este
 * componente junto com o QR. Assim o fallback sobrevive à atualização.
 */
function ReportButton({ onReport }: { onReport: () => Promise<void> }) {
  const [state, setState] = useState<'idle' | 'sending'>('idle')
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)

  async function handle() {
    if (inFlight.current) return
    inFlight.current = true
    setState('sending')
    setError(null)
    try {
      await onReport()
      setState('idle')
    } catch (err) {
      // Não afirmamos que o pagamento foi informado quando não foi.
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível informar o pagamento agora.',
      )
      setState('idle')
    } finally {
      inFlight.current = false
    }
  }

  return (
    <div className="space-y-2">
      <Button
        className="w-full min-h-11 h-auto whitespace-normal gap-2 text-center"
        onClick={() => void handle()}
        disabled={state === 'sending'}
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span>{state === 'sending' ? 'Informando...' : 'Já fiz o Pix — confirmar pelo WhatsApp'}</span>
      </Button>
      {error && (
        <p role="alert" className="text-xs text-[var(--error)]">
          {error} Tente novamente.
        </p>
      )}
    </div>
  )
}

export default function PixPayment({
  pix,
  amountFormatted,
  paidUrl,
  onReport,
}: {
  pix: PixView
  amountFormatted: string
  /** "Já fiz o Pix". Vem pronto do servidor; nulo = botão não aparece. */
  paidUrl?: string | null
  /** Registra a declaração no backend. Sem ela o botão não aparece. */
  onReport?: () => Promise<void>
}) {
  return (
    <section
      aria-labelledby="pix-heading"
      className={cn(cardSurfaceFlat, 'border-[var(--primary)]/30 p-4 space-y-4')}
    >
      <header className="text-center">
        <h2
          id="pix-heading"
          className="font-display text-sm font-semibold tracking-[0.18em] uppercase text-[var(--primary)]"
        >
          Pague via Pix
        </h2>
        <p className="mt-1 font-display text-2xl font-bold tracking-tight">
          R$ {amountFormatted}
        </p>
      </header>

      {/*
        QR gerado no backend a partir do BR Code. Vem como SVG e escala pelo
        CSS, então fica nítido de 360px ao desktop sem imagem rasterizada.

        `dangerouslySetInnerHTML` com SVG da nossa própria API: o conteúdo é
        gerado pelo servidor a partir de dados do banco, não de entrada de
        usuário — não há caminho por onde alguém injetar markup aqui.
      */}
      <figure className="mx-auto w-full max-w-[220px]">
        <div
          role="img"
          aria-label="QR Code para pagamento via Pix"
          className="rounded-xl bg-white p-3 [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: pix.qrCodeSvg }}
        />
        <figcaption className="mt-2 flex items-center justify-center gap-1.5 text-xs text-[var(--muted-foreground)]">
          <QrCode className="h-3.5 w-3.5" />
          Escaneie no aplicativo do seu banco
        </figcaption>
      </figure>

      {/*
        Recebedor em linha própria.

        É o TITULAR da chave Pix, não a marca. Os dois podem divergir — e durante
        os testes divergem de propósito —, então juntá-los numa linha só levaria o
        cliente a achar que está pagando para "Italo Cortes" quando o nome que vai
        aparecer no aplicativo do banco dele é outro. Ver a divergência ANTES de
        pagar evita o pagamento abortado por desconfiança.
      */}
      {pix.receiverName && (
        <div className="rounded-lg border border-[var(--border)]/60 px-3 py-2">
          <p className="text-xs text-[var(--muted-foreground)]">Recebedor</p>
          <p className="text-sm font-medium text-[var(--foreground)]">{pix.receiverName}</p>
        </div>
      )}

      {/* Chave só existe no Pix estático da barbearia. */}
      {pix.key && (
        <div className="space-y-2">
          <p className="text-xs text-[var(--muted-foreground)]">Chave Pix</p>
          <p className="font-mono text-sm break-all rounded-lg bg-black/30 px-3 py-2 text-[var(--foreground)]">
            {pix.keyMasked ?? pix.key}
          </p>
          <CopyButton
            label="Copiar chave Pix"
            copiedLabel="Chave Pix copiada"
            value={pix.key}
            variant="default"
          />
        </div>
      )}

      {/* Copia e Cola: o BR Code inteiro, sempre disponível. */}
      <div className="space-y-2">
        <p className="text-xs text-[var(--muted-foreground)]">Pix Copia e Cola</p>
        <p className="font-mono text-[11px] leading-relaxed break-all rounded-lg bg-black/30 px-3 py-2 text-[var(--muted-foreground)] max-h-24 overflow-y-auto">
          {pix.copyPaste}
        </p>
        <CopyButton
          label="Copiar código Pix"
          copiedLabel="Código Pix copiado"
          value={pix.copyPaste}
          variant={pix.key ? 'outline' : 'default'}
        />
      </div>

      {/*
        A promessa muda conforme quem confirma. Dizer "é automático" num Pix
        estático seria mentira, e é o tipo de mentira que faz a pessoa não
        avisar a barbearia e perder o horário.
      */}
      <div className="border-t border-[var(--border)]/60 pt-3 space-y-3">
        <p className="text-sm text-[var(--foreground)]">
          {pix.requiresManualConfirmation
            ? paidUrl
              ? 'Após realizar o Pix, envie a confirmação pelo WhatsApp. O agendamento será confirmado após a barbearia verificar o recebimento.'
              : 'Após o pagamento, aguarde a confirmação da barbearia.'
            : 'A confirmação é automática assim que o pagamento é processado. Você não precisa avisar ninguém.'}
        </p>

        {/*
          "Já fiz o Pix" — SOMENTE comunicação.

          Não marca pagamento, não confirma agendamento e não chama rota
          administrativa nenhuma: é um link para o WhatsApp, montado no servidor.
          Quem confirma continua sendo a barbearia depois de ver o extrato, e é
          por isso que a mensagem PEDE a conferência em vez de anunciá-la.

          O comprovante não vai daqui: a pessoa anexa a imagem dentro do
          WhatsApp, se quiser, depois que a conversa abrir.
        */}
        {pix.source === 'STATIC_PIX' && pix.requiresManualConfirmation && paidUrl && onReport && (
          <ReportButton onReport={onReport} />
        )}
      </div>
    </section>
  )
}
