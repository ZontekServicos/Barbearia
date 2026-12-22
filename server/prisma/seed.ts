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
const { applyCatalogSync } = await import('../src/modules/service/catalog.js')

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
   * Serviços: aplica o catálogo oficial, que mora em
   * `src/modules/service/catalog.ts`.
   *
   * A lista saiu daqui de propósito. Enquanto vivia no seed, a tabela de preços
   * só existia num arquivo bloqueado em produção — o cliente final nunca via os
   * valores novos, e a única saída era redigitar sete serviços na tela de
   * administração, com centavos e minutos à mão. Agora o mesmo catálogo
   * alimenta este seed e o script `catalog:sync`, que pode rodar em produção.
   *
   * Reconcilia: atualiza o que existe, cria o que falta e DESATIVA — nunca
   * apaga — o que está ativo fora da lista, porque agendamentos passados
   * apontam para o serviço.
   */
  const catalog = await applyCatalogSync()
  if (catalog.retire.length > 0) {
    console.log(`Serviços fora do catálogo atual desativados: ${catalog.retire.length}.`)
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
