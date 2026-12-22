import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Aparência de cartão: borda, fundo, raio e sombra. Definida uma vez, aqui.
 *
 * Exportada como string além do componente porque vários cartões são `<li>` ou
 * `<Link>`. Trocá-los por `<div>` quebraria a semântica da lista ou a
 * navegação, e envolvê-los exigiria reindentar o bloco inteiro sem ganho
 * nenhum. `cardSurface` dá a esses casos a mesma fonte única de verdade que o
 * componente dá aos demais — é o mesmo arranjo que `button.tsx` usa.
 *
 * `cn` aplica `tailwind-merge`, então quem consome sobrescreve pelo
 * `className`: `rounded-2xl` vence o `rounded-xl` daqui sem briga de
 * especificidade.
 */
export const cardSurface =
  'rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-[0_4px_14px_rgba(0,0,0,0.35)] text-[var(--card-foreground)]'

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
