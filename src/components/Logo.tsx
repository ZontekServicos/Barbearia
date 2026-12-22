/**
 * Marca gráfica do app, em vetor.
 *
 * Antes era um monograma "EC" — as iniciais da marca anterior — desenhado em
 * Playfair Display. Ambas as coisas morreram com o rebranding: as iniciais
 * porque estão erradas, a serifada porque saiu do projeto.
 *
 * O desenho agora ecoa o emblema de `/brand/app-icon.png` (bigode e navalhas
 * cruzadas) para os dois conviverem na mesma tela. É propositalmente geométrico
 * e sem detalhe fino: o maior uso desta marca é no rodapé, a 16px, onde asas e
 * filigranas viram borrão.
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
      <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" />

      {/* Bigode: duas pontas espelhadas a partir do centro. */}
      <path
        d="M20 14.6c-1.1-1.6-2.8-2.6-4.7-2.6-2.5 0-4.3 1.5-4.3 1.5s1.2 3.6 4.4 3.6c2 0 3.5-1 4.6-2.5z"
        fill="currentColor"
      />
      <path
        d="M20 14.6c1.1-1.6 2.8-2.6 4.7-2.6 2.5 0 4.3 1.5 4.3 1.5s-1.2 3.6-4.4 3.6c-2 0-3.5-1-4.6-2.5z"
        fill="currentColor"
      />

      {/* Navalhas cruzadas. */}
      <path d="M13.2 29.4 24 19.2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M26.8 29.4 16 19.2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />

      {/* Brilho no ponto de cruzamento. */}
      <circle cx="20" cy="22.2" r="1.5" fill="currentColor" />
    </svg>
  )
}
