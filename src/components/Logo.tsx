/**
 * Marca gráfica do app, em vetor: coroa sobre tesoura cruzada.
 *
 * Os dois elementos vêm da logo (`public/brand/logo-italo-cortes.jpg`). Antes
 * daqui passaram duas marcas erradas: um monograma "EC" em Playfair, da marca
 * anterior, e depois bigode com navalhas — que era o emblema do ErickCorttes,
 * não da Italo Cortes. A logo nova não tem bigode, nem navalha, nem asas.
 *
 * Propositalmente geométrico e sem filigrana: o maior uso desta marca é no
 * rodapé e nos cabeçalhos, entre 16 e 40px, onde o detalhe da coroa real vira
 * borrão. Para o herói existe a imagem; aqui existe o sinal reconhecível.
 *
 * Herda `currentColor`, então quem usa define a cor pelo `text-*`.
 */
export function Logo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Coroa: cinco pontas, aro sólido. */}
      <path
        d="M8.2 10.6 12.6 15.4 16.4 7.8 20 13.2 23.6 7.8 27.4 15.4 31.8 10.6 30.2 20.4 9.8 20.4z"
        fill="currentColor"
      />
      <rect x="9.2" y="21.6" width="21.6" height="3.2" rx="1" fill="currentColor" />

      {/* Tesoura cruzada: lâminas em X e dois cabos. */}
      <path d="M13.4 27.2 25.6 37.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M26.6 27.2 14.4 37.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="13.6" cy="36.2" r="2.1" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="26.4" cy="36.2" r="2.1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
