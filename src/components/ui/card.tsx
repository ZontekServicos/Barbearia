import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Toda superfície do app nasce aqui.
 *
 * Antes desta consolidação o mesmo cartão estava escrito à mão em 43 lugares,
 * na forma `border border-[var(--primary)]/20 bg-[var(--surface-bronze)]
 * shadow-[0_4px_14px_rgba(0,0,0,0.35)] rounded-2xl`, e já tinha derivado: a
 * opacidade da borda aparecia como /20, /25, /30 e /35 sem critério, e alguns
 * cartões tinham perdido a sombra pelo caminho. Qualquer ajuste de superfície
 * exigia 43 edições e acertar todas.
 *
 * Importante: o fundo do cartão é `--surface-bronze`, não `--card`. Os dois
 * existem e não são intercambiáveis — `--card` é o cromo (barra lateral,
 * cabeçalho fixo, modal), `--surface-bronze` é o conteúdo. Trocar um pelo
 * outro é o tipo de erro que passa na revisão porque a diferença é de poucos
 * pontos de luminância.
 *
 * As constantes são exportadas como string, e não só como componente, porque
 * boa parte desses cartões é `<li>`, `<Link>`, `<button>`, `<form>` ou `<dl>`.
 * Forçá-los a `<div>` quebraria semântica de lista, navegação ou formulário.
 * É o mesmo arranjo de `button.tsx`.
 *
 * `cn` aplica `tailwind-merge`: quem consome sobrescreve pelo `className` sem
 * briga de especificidade — `rounded-xl` vence o `rounded-2xl` daqui, e
 * `border-[var(--primary)]/35` vence o /20.
 */

const BRONZE = 'bg-[var(--surface-bronze)]'
const EDGE = 'border border-[var(--primary)]/20'
const LIFT = 'shadow-[0_4px_14px_rgba(0,0,0,0.35)]'
const LIFT_HIGH = 'shadow-[0_12px_36px_rgba(0,0,0,0.45)]'

/** Cartão padrão: o que 43 lugares estavam reescrevendo. */
export const cardSurface = `rounded-2xl ${EDGE} ${BRONZE} ${LIFT}`

/** Cartão sem elevação — usado dentro de outro cartão, onde a sombra sujaria. */
export const cardSurfaceFlat = `rounded-2xl ${EDGE} ${BRONZE}`

/** Cartão em destaque: login, status de conta, o cartão que a tela existe para mostrar. */
export const cardSurfaceRaised = `rounded-2xl ${EDGE} ${BRONZE} ${LIFT_HIGH}`

/** Estado vazio: borda tracejada, sem sombra — não é um objeto, é a ausência de um. */
export const emptySurface = `rounded-2xl border border-dashed border-[var(--primary)]/25 ${BRONZE}`

/**
 * Só a pele: fundo, cor de borda e elevação — sem raio e sem espessura de borda.
 *
 * Para quem já define a própria forma: célula de grade, botão de horário com
 * `border-2`, seção que o pai já arredondou. Usar `cardSurface` nesses lugares
 * parece funcionar e não funciona — o `tailwind-merge` deixa o `rounded-2xl` e o
 * `border` daqui vencerem o `rounded-xl` e o `border-2` de lá, porque chegam
 * depois. A forma é de quem desenha; esta constante empresta só a cor.
 */
export const cardFill = `border-[var(--primary)]/20 ${BRONZE} ${LIFT}`
export const cardFillFlat = `border-[var(--primary)]/20 ${BRONZE}`

/** Pele apagada: o cartão de um serviço desativado, que existe mas saiu do catálogo. */
export const cardFillMuted = 'border-[var(--border)]/50 bg-[var(--card)]/50'

/**
 * Painel flutuante sobre o conteúdo: modal, banner de cookies, toast.
 * Usa `--card` porque flutua sobre o conteúdo em vez de fazer parte dele.
 */
export const panelSurface =
  'rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_4px_24px_rgba(0,0,0,0.45)] text-[var(--card-foreground)]'

/** Cromo opaco de navegação: barra lateral, gaveta. Sem raio — encosta na borda da tela. */
export const chromeSurface = 'bg-[var(--card)] text-[var(--card-foreground)]'

/** Cromo translúcido: cabeçalho fixo e barra inferior, que deixam o conteúdo passar por baixo. */
export const chromeBlurSurface = 'bg-[var(--card)]/90 backdrop-blur text-[var(--card-foreground)]'

/** Linha de lista: pertence a um cartão, então não carrega elevação própria. */
export const rowSurface = 'rounded-xl border border-[var(--border)] bg-[var(--card)]/60'

/**
 * Vidro sobre a foto, exclusivo da landing: o fundo precisa ser translúcido
 * para a fotografia do salão aparecer, o que nenhuma das superfícies opacas
 * acima permite.
 */
export const glassSurface =
  'rounded-2xl border border-[var(--primary)]/25 bg-[rgba(38,31,18,0.5)] backdrop-blur-md shadow-[0_4px_18px_rgba(0,0,0,0.45)]'

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(cardSurface, className)} {...props} />
  )
)
Card.displayName = 'Card'

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
  )
)
CardHeader.displayName = 'CardHeader'

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn('font-display font-semibold leading-none tracking-tight', className)} {...props} />
  )
)
CardTitle.displayName = 'CardTitle'

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
  )
)
CardContent.displayName = 'CardContent'

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex items-center p-6 pt-0', className)} {...props} />
  )
)
CardFooter.displayName = 'CardFooter'

export { Card, CardHeader, CardTitle, CardContent, CardFooter }
