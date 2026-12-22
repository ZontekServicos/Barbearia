import { existsSync } from "node:fs"
if (existsSync(".env")) process.loadEnvFile(".env")
const { disconnectPrisma } = await import("../config/prisma.js")
const { CATALOG, money, planCatalogSync, applyCatalogSync } = await import(
  "../modules/service/catalog.js"
)

/**
 * Põe o catálogo de serviços de produção em dia com a tabela de preços oficial.
 *
 * Por que existe: o catálogo mora no banco, e o seed — onde a tabela nova foi
 * escrita primeiro — é bloqueado em produção de propósito. Sem este script, a
 * única forma de o cliente final ver os preços certos seria alguém redigitar
 * sete serviços na tela de administração, com os centavos e os minutos à mão.
 *
 * SEGURO POR PADRÃO: sem argumento, só MOSTRA o que mudaria e sai. Para gravar
 * é preciso passar `--apply` explicitamente. Um script que escreve no banco de
 * produção ao ser chamado sem argumento é um acidente esperando acontecer.
 *
 *   pnpm --filter @erickcorttes/server catalog:sync            # mostra o plano
 *   pnpm --filter @erickcorttes/server catalog:sync -- --apply # grava
 *
 * Em produção, pelo build compilado:
 *
 *   node dist/scripts/sync-catalog.js
 *   node dist/scripts/sync-catalog.js --apply
 *
 * NÃO apaga serviço nenhum. O que está fora do catálogo é desativado, porque
 * agendamentos antigos apontam para ele.
 */

const apply = process.argv.includes("--apply")

try {
  const plan = apply ? await applyCatalogSync() : await planCatalogSync()

  console.log(`\nCatálogo oficial (${CATALOG.length} serviços):`)
  for (const entry of CATALOG) {
    console.log(`  ${entry.name.padEnd(42)} ${money(entry.priceCents).padStart(10)}  ${entry.durationMinutes}min`)
  }

  console.log(apply ? "\nAplicado:" : "\nPlano (nada foi gravado):")

  if (plan.create.length > 0) {
    console.log(`  criar      ${plan.create.length}: ${plan.create.join(", ")}`)
  }
  for (const item of plan.update) {
    console.log(`  atualizar  ${item.name} — ${item.changes.join("; ")}`)
  }
  if (plan.retire.length > 0) {
    console.log(`  desativar  ${plan.retire.length}: ${plan.retire.join(", ")}`)
    console.log("             (desativados, não apagados — o histórico de agendamentos depende deles)")
  }
  if (plan.unchanged.length > 0) {
    console.log(`  sem mudança ${plan.unchanged.length}`)
  }

  const pending = plan.create.length + plan.update.length + plan.retire.length
  if (pending === 0) {
    console.log("\nO banco já corresponde ao catálogo. Nada a fazer.")
  } else if (!apply) {
    console.log(`\n${pending} alteração(ões) pendente(s). Rode de novo com --apply para gravar.`)
  } else {
    console.log(`\n${pending} alteração(ões) gravada(s).`)
  }
} finally {
  await disconnectPrisma()
}
