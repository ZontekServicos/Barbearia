import { prisma } from "../../config/prisma.js"

/**
 * O catálogo oficial da Italo Cortes, em um lugar só.
 *
 * Mora aqui, e não no seed, porque o seed é bloqueado em produção — era por
 * isso que a tabela de preços nova não chegava ao cliente final. O mesmo
 * catálogo alimenta o seed de desenvolvimento e o script de sincronização que
 * pode rodar contra o banco de produção.
 *
 * Preço em centavos: dinheiro nunca em ponto flutuante.
 */

export type CatalogEntry = {
  name: string
  description: string
  priceCents: number
  durationMinutes: number
}

/**
 * DURAÇÃO ESTIMADA em quatro itens, marcados abaixo.
 *
 * Preço e duração vieram do dono para Corte (25min), Corte Completo (25min) e
 * Corte Completo com Barba e Pigmentação (30min). Para os outros quatro só veio
 * o preço, e a duração aqui é estimativa de quem escreveu o código.
 *
 * Não é detalhe cosmético: a duração é o que decide quanto da agenda cada
 * serviço ocupa. Subestimada, o cliente seguinte chega e a cadeira está
 * ocupada; superestimada, a barbearia perde horário vendável todo dia.
 *
 * VALIDAÇÃO COMERCIAL PENDENTE nos quatro.
 */
export const CATALOG: CatalogEntry[] = [
  { name: "Corte", description: "Corte masculino clássico e moderno", priceCents: 2500, durationMinutes: 25 },
  { name: "Corte Completo", description: "Corte com acabamento completo", priceCents: 3500, durationMinutes: 25 },
  { name: "Corte Completo com Barba e Pigmentação", description: "Corte, barba e pigmentação", priceCents: 4000, durationMinutes: 30 },
  // ESTIMATIVA (90): processo químico, bem mais longo que um corte. Validar.
  { name: "Luzes e Reflexo", description: "Mechas e reflexo", priceCents: 8000, durationMinutes: 90 },
  // ESTIMATIVA (120): descoloração global. Validar.
  { name: "Nevou", description: "Descoloração global", priceCents: 12000, durationMinutes: 120 },
  // ESTIMATIVA (10): acabamento rápido. Validar.
  { name: "Sobrancelha", description: "Design e acabamento", priceCents: 1000, durationMinutes: 10 },
  // ESTIMATIVA (10): acabamento rápido. Validar.
  { name: "Pé do Cabelo", description: "Acabamento da nuca e laterais", priceCents: 1000, durationMinutes: 10 },
]

export type CatalogPlan = {
  create: string[]
  update: Array<{ name: string; changes: string[] }>
  retire: string[]
  unchanged: string[]
}

/** Centavos em reais legíveis. O plano é lido por quem vai decidir gravar em produção. */
export function money(cents: number): string {
  return `R$ ${(cents / 100).toFixed(2).replace(".", ",")}`
}

function describeChanges(
  existing: { description: string; priceCents: number; durationMinutes: number; active: boolean },
  wanted: CatalogEntry,
): string[] {
  const changes: string[] = []
  if (existing.priceCents !== wanted.priceCents) {
    changes.push(`preço ${money(existing.priceCents)} → ${money(wanted.priceCents)}`)
  }
  if (existing.durationMinutes !== wanted.durationMinutes) {
    changes.push(`duração ${existing.durationMinutes}min → ${wanted.durationMinutes}min`)
  }
  if (existing.description !== wanted.description) changes.push("descrição")
  if (!existing.active) changes.push("reativar")
  return changes
}

/**
 * Compara o banco com o catálogo e descreve o que precisaria mudar, sem mudar
 * nada. É o que o script mostra antes de pedir confirmação.
 */
export async function planCatalogSync(): Promise<CatalogPlan> {
  const plan: CatalogPlan = { create: [], update: [], retire: [], unchanged: [] }

  for (const wanted of CATALOG) {
    const existing = await prisma.service.findFirst({ where: { name: wanted.name } })
    if (!existing) {
      plan.create.push(wanted.name)
      continue
    }
    const changes = describeChanges(existing, wanted)
    if (changes.length > 0) plan.update.push({ name: wanted.name, changes })
    else plan.unchanged.push(wanted.name)
  }

  const retire = await prisma.service.findMany({
    where: { name: { notIn: CATALOG.map(entry => entry.name) }, active: true },
    select: { name: true },
  })
  plan.retire = retire.map(service => service.name)

  return plan
}

/**
 * Aplica o catálogo.
 *
 * Reconcilia em vez de só inserir: atualiza o que existe pelo nome, cria o que
 * falta e DESATIVA — nunca apaga — o que está ativo fora da lista. A diferença
 * importa: agendamentos passados referenciam o serviço, e apagar a linha levaria
 * o histórico junto (ou falharia na chave estrangeira, no melhor caso).
 *
 * Idempotente: rodar duas vezes seguidas deixa o banco no mesmo estado.
 *
 * Casa pelo NOME, que não é chave única no banco. É o único identificador
 * estável que temos entre código e banco; se alguém renomear um serviço pela
 * tela de administração, a próxima execução vai recriar o nome antigo e
 * desativar o renomeado. Conferir o plano antes de aplicar cobre esse caso.
 */
export async function applyCatalogSync(): Promise<CatalogPlan> {
  const plan = await planCatalogSync()

  for (const wanted of CATALOG) {
    const existing = await prisma.service.findFirst({ where: { name: wanted.name } })
    if (existing) {
      await prisma.service.update({
        where: { id: existing.id },
        data: { ...wanted, active: true },
      })
    } else {
      await prisma.service.create({ data: { ...wanted, active: true } })
    }
  }

  await prisma.service.updateMany({
    where: { name: { notIn: CATALOG.map(entry => entry.name) }, active: true },
    data: { active: false },
  })

  return plan
}
