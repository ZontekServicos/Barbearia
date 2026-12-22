import { existsSync } from 'node:fs'

if (existsSync('.env')) {
  process.loadEnvFile('.env')
}

const { prisma, disconnectPrisma } = await import('../src/config/prisma.js')
const { isProduction } = await import('../src/config/env.js')
const { normalizePhone } = await import('../src/utils/phone.js')
const { hashPassword } = await import('../src/modules/auth/password.service.js')
const { generateTemporaryPassword } = await import('../src/utils/crypto.js')
const { replaceWeekdayOpenings } = await import('../src/modules/booking/opening.service.js')

/**
 * Seed de desenvolvimento: popula alguns clientes para que a tela de
 * administração tenha o que listar. Idempotente e bloqueado em produção.
 */
const DEMO_USERS = [
  { fullName: 'João Silva', phone: '(71) 99999-1111', status: 'ACTIVE' as const },
  { fullName: 'Lucas Santos', phone: '(71) 99999-2222', status: 'ACTIVE' as const },
  { fullName: 'Pedro Lima', phone: '(71) 99999-3333', status: 'PENDING' as const },
  { fullName: 'Rafael Costa', phone: '(71) 99999-4444', status: 'PENDING' as const },
  { fullName: 'Diego Rocha', phone: '(71) 99999-7777', status: 'BLOCKED' as const },
]

/**
 * Catálogo da Italo Cortes. Preço em centavos — dinheiro nunca em ponto
 * flutuante.
 *
 * DURAÇÃO ESTIMADA em quatro serviços: Luzes e Reflexo, Nevou, Sobrancelha e
 * Pé do Cabelo vieram com preço e sem tempo. Os valores abaixo são uma
 * estimativa de cadeira, não um dado informado, e governam quanto da agenda
 * cada um ocupa — confira em Serviços antes de abrir ao público, porque um
 * tempo curto demais faz a agenda vender horário que não existe.
 */
const DEMO_SERVICES = [
  { name: 'Corte', description: 'Corte masculino clássico e moderno', priceCents: 2500, durationMinutes: 25, active: true },
  { name: 'Corte Completo', description: 'Corte com acabamento completo', priceCents: 3500, durationMinutes: 25, active: true },
  { name: 'Corte Completo com Barba e Pigmentação', description: 'Corte, barba e pigmentação', priceCents: 4000, durationMinutes: 30, active: true },
  // Duração estimada: processo químico, mais longo que um corte.
  { name: 'Luzes e Reflexo', description: 'Mechas e reflexo', priceCents: 8000, durationMinutes: 90, active: true },
  // Duração estimada: descoloração global.
  { name: 'Nevou', description: 'Descoloração global', priceCents: 12000, durationMinutes: 120, active: true },
  // Duração estimada: acabamento rápido.
  { name: 'Sobrancelha', description: 'Design e acabamento', priceCents: 1000, durationMinutes: 10, active: true },
  { name: 'Pé do Cabelo', description: 'Acabamento da nuca e laterais', priceCents: 1000, durationMinutes: 10, active: true },
]

/**
 * Expediente inicial de desenvolvimento, em `schedule_openings`.
 *
 * Antes isto populava `business_hours`, que ficou morta quando a abertura
 * manual entrou: nenhum código de produção lê aquela tabela, então um banco
 * semeado nascia com a agenda fechada e a página pública sem horário nenhum —
 * e quem estivesse desenvolvendo concluiria que a disponibilidade quebrou.
 *
 * Mesmo padrão do `ensure-week`: só escreve se NÃO houver nenhuma faixa, para
 * não desfazer ajuste manual de quem está testando.
 */
const DEMO_WEEK = [
  { weekday: 2, ranges: [{ opensAt: '09:00', closesAt: '19:00' }] },
  { weekday: 3, ranges: [{ opensAt: '09:00', closesAt: '19:00' }] },
  { weekday: 4, ranges: [{ opensAt: '09:00', closesAt: '19:00' }] },
  { weekday: 5, ranges: [{ opensAt: '09:00', closesAt: '20:00' }] },
  { weekday: 6, ranges: [{ opensAt: '08:00', closesAt: '18:00' }] },
]

async function main() {
  if (isProduction) {
    console.error('Seed bloqueado: NODE_ENV=production.')
    process.exitCode = 1
    return
  }

  // Senha dos clientes de demonstração. Vem do ambiente ou é sorteada a cada
  // execução — nunca um valor fixo no código, mesmo sendo seed de dev. O seed
  // já recusa NODE_ENV=production algumas linhas acima.
  const demoPassword =
    process.env.SEED_DEMO_PASSWORD ?? generateTemporaryPassword()
  const passwordHash = await hashPassword(demoPassword)

  for (const demo of DEMO_USERS) {
    const phone = normalizePhone(demo.phone)
    await prisma.user.upsert({
      where: { phone },
      update: {},
      create: {
        phone,
        fullName: demo.fullName,
        role: 'CUSTOMER',
        status: demo.status,
        passwordHash,
        passwordUpdatedAt: new Date(),
      },
    })
  }

  /*
   * Serviços: reconcilia o catálogo com DEMO_SERVICES.
   *
   * Antes isto só criava o que faltava, e nunca tocava no que já existia. Com a
   * troca de catálogo da Italo Cortes isso deixaria "Corte" com o preço antigo
   * e manteria "Barba", "Corte + Barba" e "Hidratação Capilar" à venda — um
   * banco de desenvolvimento que não corresponde mais à tabela de preços.
   *
   * Reconciliar aqui é seguro porque o seed é bloqueado em produção (confira o
   * `isProduction` acima). EM PRODUÇÃO O CATÁLOGO SE MUDA PELA TELA de
   * Serviços; este arquivo nunca chega lá.
   *
   * Serviço fora da lista é DESATIVADO, nunca apagado: agendamentos passados
   * apontam para ele, e remover a linha levaria junto o histórico.
   */
  for (const service of DEMO_SERVICES) {
    const existing = await prisma.service.findFirst({ where: { name: service.name } })
    if (existing) await prisma.service.update({ where: { id: existing.id }, data: service })
    else await prisma.service.create({ data: service })
  }
  const retired = await prisma.service.updateMany({
    where: { name: { notIn: DEMO_SERVICES.map(service => service.name) }, active: true },
    data: { active: false },
  })
  if (retired.count > 0) {
    console.log(`Serviços fora do catálogo atual desativados: ${retired.count}.`)
  }

  if ((await prisma.scheduleOpening.count()) === 0) {
    for (const day of DEMO_WEEK) await replaceWeekdayOpenings(day)
  }

  const [users, services, hours] = await Promise.all([
    prisma.user.count(),
    prisma.service.count(),
    prisma.scheduleOpening.count(),
  ])
  console.log(
    `Seed concluído. Usuários: ${users} · Serviços: ${services} · Faixas de abertura: ${hours}.`,
  )
  console.log("Credencial de demonstração não é exibida. Para login local, informe SEED_DEMO_PASSWORD antes do seed.")
}

try {
  await main()
} catch (error) {
  console.error('Falha no seed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await disconnectPrisma()
}
