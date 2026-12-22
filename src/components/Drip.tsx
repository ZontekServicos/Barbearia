/**
 * Tinta escorrendo — o divisor entre seções da landing.
 *
 * Substitui a linha de 1px em degradê que separava as seções. A logo tem tinta
 * pingando da coroa e das letras; repetir esse gesto nas divisórias é o que faz
 * a página inteira parecer pintada, e não só decorada num canto.
 *
 * Por que `preserveAspectRatio="xMidYMin slice"` e não `none`: com `none` o SVG
 * esticaria no eixo X para preencher a largura e os pingos — que são cápsulas
 * estreitas com ponta redonda — virariam manchas ovais achatadas. Com `slice` a
 * proporção é mantida e as bordas são cortadas em telas estreitas, que para
 * ornamento é o comportamento certo.
 *
 * Decoração: `aria-hidden` e sem área de clique. Herda `currentColor`.
 */

/** [x, largura, comprimento] de cada escorrido. */
const DRIPS: Array<[number, number, number]> = [
  [14, 6.7, 28.2], [107.6, 5.8, 17.6], [239.4, 4.6, 11], [312.3, 4.4, 15.8],
  [385.7, 3.6, 15.8], [462.6, 6.1, 12.4], [520.3, 4.1, 21.6], [603.3, 7, 28.7],
  [688.5, 3.5, 26.7], [800.9, 5.2, 24.8], [876.9, 8, 29.5], [992.2, 8.2, 13.3],
  [1087.8, 7, 28.6], [1171.1, 3.8, 23.9], [1231.4, 6.9, 7.2], [1319.8, 5.6, 10.2],
  [1410.2, 5.8, 17], [1533.9, 7.8, 31],
]

const BAR = 3

export function Drip({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1600 40"
      preserveAspectRatio="xMidYMin slice"
      className={`pointer-events-none select-none w-full h-10 ${className}`}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="0" y="0" width="1600" height={BAR} />
      {DRIPS.map(([x, w, length]) => (
        <g key={x}>
          {/* Corpo do escorrido: cápsula do travessão até a ponta. */}
          <rect x={x - w / 2} y={BAR - 1} width={w} height={length} rx={w / 2} />
          {/* Gota acumulada na ponta, um pouco mais larga que o corpo. */}
          <circle cx={x} cy={BAR - 1 + length} r={w * 0.72} />
        </g>
      ))}
    </svg>
  )
}
