# Ordem de correção final — lançamento Italo Cortes

Data: 2026-12-22. Branch: `main`. Base: `ba6048f`. Topo: `63f9a5a`.
Intervalo auditável: `git log --oneline ba6048f..63f9a5a` — 9 commits, 58 arquivos, +817 / −313.

Este relatório existe para que a validação seja feita contra evidência, não
contra descrição. Cada item abaixo traz o comando que o confirma.

## Commits

| Commit | Assunto | Arquivos |
|---|---|---|
| `4505a9a` | padroniza o token de erro em `--error` | 23 (+86 / −83) |
| `2b664ba` | `card.tsx` passa a ser o único lugar que define superfície | 23 (+169 / −70) |
| `8834228` | remove a logo antiga, troca para Anton, cria o respingo | 6 (+214 / −57) |
| `86b6b22` | para de servir 3,7 MB de material da marca anterior | 7 (+22) |
| `1199117` | torna o catálogo de serviços alcançável em produção | 4 (+223 / −45) |
| `4f28368` | título e descrição da página na marca nova | 4 (+6 / −6) |
| `58df7ad` | repinta a paleta com as cores medidas na logo | 1 (+23 / −18) |
| `744a17b` | logo real na hero e a marca nova no enxoval | 15 (+67 / −78) |
| `63f9a5a` | pingos de tinta entre as seções, respingo em três cores | 2 (+57 / −6) |

Os três últimos são posteriores à chegada da arte definitiva e só existem por
causa dela.

## 1. Identidade visual e branding

**Logo.** A logo real entrou como `public/brand/logo-italo-cortes.jpg`
(621 × 660, 109.210 bytes). A fonte veio em 1600 × 1600 com moldura preta
morta em volta; o arquivo publicado é o recorte da caixa delimitadora da arte
(`88, 40, 1540, 1583`) reduzido e salvo em JPEG q82.

Na hero ela aparece com `mix-blend-screen`. O canvas da arte é `#010101`, que
em modo *screen* vira transparente e deixa a foto do salão aparecer por trás
do respingo — sem isso, um quadrado preto cobriria o herói. É por esse motivo
que o wrapper do conteúdo **não** declara `z-10`: um z-index ali abriria
contexto de empilhamento e tiraria a foto, que é `-z-10` na raiz, da conta da
mesclagem. Há comentário no arquivo explicando, porque é exatamente o tipo de
classe que alguém devolve achando que está consertando.

Como o nome está dentro dos pixels, existe um `<h1 className="sr-only">` ao
lado: a página mostra a arte e ainda assim anuncia o negócio para busca e para
leitor de tela.

**Remoção da marca anterior.** As iniciais EC já não existiam; o que ainda
existia era pior e passou despercebido na auditoria: `Logo.tsx` desenhava
bigode e navalhas, que é o emblema do ErickCorttes, e nove lugares serviam
`/brand/app-icon.png`, o ícone da marca anterior. O componente agora desenha
os dois motivos da logo nova — a coroa ornamentada e as tesouras cruzadas — e
os nove `<img>` viraram `<Logo>`, de modo que a marca toma a cor da paleta em
vez de vir assada num PNG. `favicon.svg` é o mesmo desenho e `site.json`
aponta o ícone para ele.

```
grep -rn 'app-icon\|logo-principal' src index.html .figma public   # 0
grep -rni 'erickcorttes' src index.html                            # 2, ambos comentários que explicam a remoção
ls public/brand                                                    # favicon.svg, interior.jpg, logo-italo-cortes.jpg
```

`app-icon.png` e `favicon.png` foram para `docs/brand-legacy/`, ao lado dos
três arquivos já estacionados lá. Nada os referencia e `public/` é servido.

**Tipografia.** Playfair Display saiu. Os títulos usam Anton
(`--font-display`), carregada junto com Inter no topo de `index.css`.

```
grep -rni playfair src index.html   # 3 linhas, todas comentário explicando a troca
```

Anton tem peso único: `font-bold` não produz efeito nela, e isso está anotado
no CSS para ninguém perder tempo.

**Paleta.** Uma troca de paleta já tinha sido feita a olho. Com a arte em mãos
os valores passaram a ser medidos: a fonte 1600 × 1600 foi amostrada pixel a
pixel e os percentis foram direto para os tokens.

| Token | Valor | Origem medida |
|---|---|---|
| `--background` | `#050505` | canvas — 47% da arte é `#010101`–`#020202` |
| `--primary` | `#E0B04A` | mediana do ouro da coroa |
| `--primary-light` | `#F1CD83` | p98 do ouro (brilho) |
| `--primary-dark` | `#97691E` | p10 do ouro (sombra) |
| `--foreground` | `#F4F1EA` | branco quente do contorno, não branco puro |
| `--color-blood` | `#BC2017` | vermelho do respingo |

**Vermelho como marca, não como erro.** O respingo tem token próprio,
`--blood`, separado de `--error`. São coisas diferentes: uma é expressão da
marca, a outra é estado do sistema, e reusar um pelo outro teria amarrado a
cor do grafite à cor da mensagem de falha.

**Grafite.** Dois componentes, ambos `aria-hidden` e `pointer-events-none`:

- `Splatter.tsx` — discos sobrepostos (núcleo + satélites) mais elipses
  giradas fazendo as gotas lançadas. A primeira versão era um blob liso e
  lia como nuvem difusa em screenshot; foi refeita.
- `Drip.tsx` — barra pintada com dezoito escorridos de larguras e
  comprimentos diferentes, cada um terminando em gota arredondada, no mesmo
  gesto dos pingos do lettering da logo. Substituiu os quatro divisores de
  1px em degradê, que eram justamente o traço de lobby de hotel que a ordem
  mandou abandonar. `preserveAspectRatio` é `xMidYMin slice` e não `none`:
  com `none` o viewBox estica junto com o container e as pontas redondas
  achatam em oval, o que lê como gráfico de barras e não como tinta.

O respingo era vermelho nos cinco pontos. A logo joga vermelho, ouro e
branco, então o segundo estouro da hero virou ouro a /30 e o de “como
funciona” virou o branco quente a /[0.07] — presente como textura, sem
disputar com o texto. O vermelho ficou onde bate mais forte: canto superior
esquerdo da hero e chamada final.

```
grep -c '<Splatter' src/pages/Landing.tsx   # 5
grep -c '<Drip' src/pages/Landing.tsx       # 4
```

**Instagram.** `@erickcorttes` saiu. O handle novo ainda não foi informado,
então `INSTAGRAM_HANDLE` é `null` e a linha de contato não é renderizada —
preferível a publicar um link quebrado ou um placeholder. Quando o `@` chegar,
é uma constante.

## 2. Refatoração estrutural

**Superfícies.** A contagem de 75 superfícies manuais da auditoria não se
confirmou: os números reais eram 12 ocorrências de `bg-[var(--card)]` e 43 de
`bg-[var(--surface-bronze)]`. Mais relevante que a contagem foi o que ela
revelou: o `cardSurface` existente era construído sobre `--card`, que é o
padrão **minoritário**. `--card` é cromo (barras, painéis, cabeçalhos) e
`--surface-bronze` é conteúdo. A definição estava invertida e foi corrigida.

`card.tsx` hoje exporta doze superfícies nomeadas e é o único arquivo onde um
fundo de superfície é escrito.

```
grep -rn 'bg-\[var(--card)\]'            src | grep -v ui/card.tsx   # 0
grep -rn 'bg-\[var(--surface-bronze)\]'  src | grep -v ui/card.tsx   # 0
```

Três superfícies não podiam receber `cardSurface` inteiro. Em
`Availability.tsx:70`, `Schedule.tsx:182` e `Schedule.tsx:501` o chamador já
define a forma (`rounded-xl`, `border-2`), e como o `tailwind-merge` faz a
classe posterior vencer, injetar `rounded-2xl`/`border` ali **sobrescrevia** a
forma do chamador. Foi regressão real introduzida pelo codemod e pega na
revisão. Para esses casos existem `cardFill` e `cardFillFlat`, que trazem só
cor e nenhuma geometria.

**Token de erro.** `--danger` e `--destructive` deixaram de existir como
tokens; tudo é `--error`.

```
grep -rn -- '--danger\|--destructive' src   # 0
```

A **variante** `destructive` do `Button` manteve o nome e aponta para
`var(--error)`. Não é inconsistência: a variante nomeia uma *ação* (excluir,
cancelar) e o token nomeia um *estado*. Há JSDoc no arquivo dizendo isso.

## 3. Dados e operação

O `seed.ts` não resolvia o problema de quem já está em produção porque o seed
é bloqueado lá — era exatamente por isso que a tabela de preços nova não
chegava ao cliente final.

O catálogo saiu do seed e virou `server/src/modules/service/catalog.ts`, um
módulo que alimenta tanto o seed de desenvolvimento quanto um script de
sincronização que pode rodar contra o banco de produção:
`server/src/scripts/sync-catalog.ts`, registrado como `pnpm catalog:sync`.

O script é seguro por padrão: sem argumento ele **imprime o plano e não grava
nada**; só escreve com `--apply`. Casa por nome; atualiza o que existe, cria o
que falta e **desativa** (`active = false`, nunca `DELETE`) qualquer serviço
ativo fora da lista, para não perder histórico de agendamentos.

| Serviço | Preço | Duração |
|---|---|---|
| Corte | R$ 25,00 | 25 min |
| Corte Completo | R$ 35,00 | 25 min |
| Corte Completo com Barba e Pigmentação | R$ 40,00 | 30 min |
| Luzes e Reflexo | R$ 80,00 | 90 min * |
| Nevou | R$ 120,00 | 120 min * |
| Sobrancelha | R$ 10,00 | 10 min * |
| Pé do Cabelo | R$ 10,00 | 10 min * |

Preço em centavos — dinheiro nunca em ponto flutuante.

**\* VALIDAÇÃO COMERCIAL PENDENTE.** Do dono vieram preço e duração dos três
primeiros. Dos outros quatro veio só o preço; a duração é estimativa de quem
escreveu o código, marcada item a item com `// ESTIMATIVA (N): … Validar.`.
Não é detalhe cosmético: a duração decide quanto da agenda cada serviço ocupa.
Subestimada, o cliente seguinte chega e a cadeira está ocupada; superestimada,
a barbearia perde horário vendável todos os dias.

O script foi exercitado de ponta a ponta contra PostgreSQL real, em quatro
cenários:

1. seed em banco limpo → “Serviços: 7 · Faixas de abertura: 5”, os sete com
   preço e duração corretos;
2. dry-run sem divergência → “O banco já corresponde ao catálogo. Nada a
   fazer.”;
3. com um serviço estranho inserido e o preço de `Corte` adulterado para 9999,
   o plano apontou os dois e **o banco foi verificado inalterado depois**;
4. `--apply` → `Corte` de volta a 2500 e `Hidratacao Capilar` presente com
   `active = false`, desativado e não apagado.

## 4. Polimento de UX e SEO

**Copywriting.** Saíram os termos de demonstração da landing.

```
grep -niE 'demonstra|simula|agenda de exemplo' src/pages/Landing.tsx   # 0
```

O componente morto `DemoNotice` foi removido no `11caf16`.

**Metadados.** `index.html` neste projeto **não** é editável diretamente: é um
molde com marcadores (`<!-- figma:lang -->`, `<!-- figma:title -->`) que o
plugin do Figma Make preenche no build a partir de `.figma/make/site.json`.
Editar o HTML direto é sobrescrito silenciosamente no build seguinte, então a
mudança foi feita na fonte. Saída real do `dist/index.html`:

```html
<html lang="pt-BR">
<title>Italo Cortes | Barbearia de Luxo</title>
<meta name="description" content="Barbearia Italo Cortes em Salvador. Corte, barba, pigmentação, luzes e sobrancelha com agendamento online pelo celular.">
<link rel="icon" href="/brand/favicon.svg">
```

## Portões de verificação

Todos executados sobre a árvore de `63f9a5a`.

| Portão | Comando | Resultado |
|---|---|---|
| Typecheck frontend | `npx tsc --noEmit` | PASS (exit 0) |
| Typecheck backend | `npx prisma generate && npx tsc --noEmit` | PASS (exit 0) |
| Build de produção | `VITE_API_URL=/api npx vite build` | PASS — 1,84 s; `dist` 918 KB; CSS 62,33 KB; JS 526,39 KB (148,37 KB gzip) |
| Testes de autenticação | `npm run test:auth` | PASS — 28 / 28 |
| Contrato do SPA | `npm run test:spa` | PASS — 15 / 15 |
| Navegador | `npx playwright test` | PASS — 197 passaram, 1 pulado (4,3 min) |
| Backend + PostgreSQL real | `pnpm test` (WSL, PostgreSQL 18) | PASS — 414 / 414, 43 suítes de topo, 0 falhas, `EXIT=0`, 66,8 s |

A suíte de backend roda contra banco real, não contra mock. Confirmado que as
suítes de integração executaram de fato: autenticação telefone + senha,
disponibilidade administrativa, agenda, confirmação mediante pagamento,
pagamento por Pix estático, agendamento público sem login e abertura manual da
agenda.

Observação sobre o processo: depois de imprimir `EXIT=0` o `node` ficou vivo
segurando um descritor aberto, e por isso a execução *parece* travada em `ps`
muito depois de terminada. O resultado está completo em `~/backend-test.log`.
Quem for repetir a execução deve ler o log em vez de esperar o processo sair.

## Defeito encontrado e corrigido no caminho

Renomear `ERICKCORTTES BARBEARIA` para `ITALO CORTES BARBEARIA` dentro do
payload Pix em `tests/browser/booking.spec.ts` invalidou o CRC fixo do BR
Code. As duas strings têm 22 caracteres, então o prefixo de comprimento `5922`
continuou certo e nada acusou. O CRC foi recalculado com a própria função
`crc16()` do backend: **D4D7 → 6A9F**. Nenhum teste validava esse CRC, de modo
que a quebra passaria em silêncio.

## Fora destes commits, de propósito

- `server/src/modules/admin/bootstrap.service.ts` — alteração de uma linha
  trocando “Idempotente” pelo erro de grafia “Indepedente”. Não é desta
  sessão; parece acidental e foi deixada no diretório de trabalho para o dono
  decidir.
- Sete arquivos que o `git status` marca como modificados com **zero**
  diferença de conteúdo (só normalização de fim de linha):
  `src/lib/password.test.ts`, `src/lib/phone.test.ts`,
  `src/services/booking-intent.test.ts`, `src/lib/utils.ts`,
  `server/src/modules/booking/contact-handle.ts`,
  `server/src/modules/booking/public-quota.ts`,
  `server/src/config/password-migration.integration.test.ts`.
- Três documentos de auditoria não rastreados que já existiam antes desta
  sessão: `password_auth_migration_runbook.md`,
  `password_auth_security_audit.md`, `public_booking_security_audit.md`.

## Pendências do dono

Nenhuma destas foi executada: a ordem permanente desta sessão proíbe tocar no
Railway, no banco de produção e em deploy manual.

1. Definir `VITE_API_URL` no serviço de frontend do Railway. **O build falha
   sem essa variável** — é bloqueante.
2. Definir `BARBERSHOP_WHATSAPP_NUMBER=+5571986206306`.
3. Rodar `node dist/scripts/sync-catalog.js` (sem argumento, para ler o plano)
   e depois `--apply` em produção, para os sete serviços chegarem ao cliente.
4. Abrir a semana na agenda depois do deploy.
5. Informar o `@` novo do Instagram.
6. Validar as quatro durações estimadas da seção 3.
7. Preencher os `[preencher]` em `src/constants/policies.ts`.
8. `robots: { index: false }` continua em `.figma/make/site.json`, ou seja, a
   página sai do ar para busca. Perguntei duas vezes se era para liberar e não
   houve resposta, então ficou intocado. **No lançamento isso precisa virar
   `true`.**
9. Opcional: fixar `engines` nos dois `package.json`. O Node hoje está preso
   só no `.mise.toml` da raiz, e não existe `server/.mise.toml`.

## Limites desta verificação

Screenshots foram inspecionados em 430px e 1100px na landing; o espaço restante
do app foi coberto pela suíte Playwright, que inclui verificação de overflow em
360, 375, 390, 412 e 430px. Não houve teste em aparelho físico nem em
Safari/iOS. A `interior.jpg` continua sendo imagem ilustrativa gerada por IA,
não foto do estabelecimento. A validação local não substitui conferir a página
publicada depois do deploy.
