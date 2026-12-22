import * as React from 'react'
import { cn } from '@/lib/utils'

export type BadgeVariant = 'default' | 'confirmed' | 'completed' | 'failed' | 'blocked' | 'warning' | 'pending'

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[var(--secondary)] text-[var(--foreground)]',
  confirmed: 'bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30',
  completed: 'bg-success/15 text-success border border-success/30',
  /*
   * Um só tom para todo desfecho que não aconteceu — cancelado, recusado,
   * expirado, não compareceu.
   *
   * Antes eram dois (`cancelled` em vermelho, `missed` em laranja) com a mesma
   * função. Com três tokens semânticos no lugar de nove tons crus, os dois
   * passaram a renderizar igual, e manter dois nomes para a mesma aparência é
   * convite a divergirem de novo. Quem separa os casos é o rótulo, que sempre
   * acompanha a cor.
   */
  failed: 'bg-danger/15 text-danger border border-danger/30',
  blocked: 'bg-danger/25 text-danger border border-danger/45',
  warning: 'bg-warning/15 text-warning border border-warning/30',
  // Aguardando decisão: dourado sem preenchimento, para não parecer confirmado.
  pending: 'bg-transparent text-[var(--primary)] border border-dashed border-[var(--primary)]/50',
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}

import type { AppointmentStatus } from '@/services/booking'
export type { AppointmentStatus } from '@/services/booking'

/**
 * Status vem do backend em maiúsculas. Rótulo textual sempre acompanha a cor —
 * ninguém depende só do tom para entender a situação.
 */
export const statusConfig: Record<AppointmentStatus, { label: string; variant: BadgeVariant }> = {
  PENDING: { label: 'Aguardando', variant: 'pending' },
  AWAITING_PAYMENT: { label: 'Aguardando pagamento', variant: 'pending' },
  CONFIRMED: { label: 'Confirmado', variant: 'confirmed' },
  COMPLETED: { label: 'Concluído', variant: 'completed' },
  CANCELLED: { label: 'Cancelado', variant: 'failed' },
  NO_SHOW: { label: 'Não compareceu', variant: 'failed' },
  REJECTED: { label: 'Recusado', variant: 'failed' },
  EXPIRED: { label: 'Expirado', variant: 'failed' },
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}
