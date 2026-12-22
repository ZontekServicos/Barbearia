# Material da identidade anterior

Três peças do manual de marca da ErickCorttes: um mockup da landing
(`Front.png`), uma prancha de ícone (`icone.png`) e um divisor (`dividir.png`).

Estavam em `public/brand/`, que o Vite copia inteira para o `dist`. Nenhuma era
referenciada por uma linha de código sequer, mas as três eram servidas: qualquer
pessoa podia abrir `/brand/Front.png` e ver a landing da marca antiga, com
"ERICKCORTTES BARBEARIA" em corpo grande, hospedada no domínio da Italo Cortes.
Somavam 3,7 MB em todo deploy.

Foram movidas para cá em vez de apagadas: continuam sendo material de design do
dono, e `docs/` não vai para o build.
