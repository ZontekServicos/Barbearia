/**
 * Respingo de tinta — o elemento de graffiti da identidade Street/Luxury.
 *
 * É decoração, e decoração que some: `aria-hidden` e `pointer-events-none`,
 * para não aparecer no leitor de tela nem roubar clique do que está embaixo.
 *
 * Usa `--blood`, o vermelho DE MARCA, e nunca `--error`. São cores diferentes
 * de propósito: se o enfeite usasse o vermelho de estado, o olho do cliente
 * aprenderia em duas telas que vermelho não quer dizer nada, e o aviso de
 * "pagamento recusado" perderia a força junto. A nota longa está em
 * `src/index.css`, no bloco `@theme`.
 *
 * Como é desenhado: uma massa central de discos sobrepostos de raios diferentes
 * (é a sobreposição que produz o contorno irregular — um único blob suave lê
 * como nuvem, não como tinta), mais gotas satélite espalhadas e algumas elipses
 * alongadas, giradas para fora do centro, que são os pingos arremessados.
 *
 * Quem usa posiciona e dimensiona pelo `className`; a cor vem de `currentColor`,
 * então `text-[var(--blood)]/55` controla opacidade sem mexer aqui.
 */

type SplatterProps = {
  className?: string
  /** Três arranjos para que dois respingos próximos não fiquem idênticos. */
  variant?: 'a' | 'b' | 'c'
}

type Disc = [cx: number, cy: number, r: number]
type Fling = [cx: number, cy: number, rx: number, ry: number, deg: number]

const SHAPES: Record<'a' | 'b' | 'c', { core: Disc[]; sat: Disc[]; fling: Fling[] }> = {
  a: {
    core: [[103.2, 108.5, 25.5], [117.5, 111.1, 21.8], [103.3, 105.7, 18.2], [85.9, 114.8, 18.6], [107.7, 121.1, 29.3], [95.9, 100.2, 29.7]],
    sat: [[191.2, 131, 4.3], [135, 143.3, 4.5], [126, 57.3, 6.4], [64.6, 56.8, 6.2], [146.9, 122.4, 3.7], [77.1, 45.3, 4.5], [47.1, 70.5, 4.4], [127.3, 27, 4], [41.3, 72.8, 8.6], [97.5, 47.4, 9.4], [153.2, 149.2, 7.7], [145.1, 161.6, 2.5], [63.3, 31.1, 6.4]],
    fling: [[152.2, 58, 11.2, 3.5, 315], [42, 70.4, 12, 4.1, 209], [26.5, 117.9, 7.4, 3.7, 171], [49.7, 31.8, 11.9, 2.9, 233]],
  },
  b: {
    core: [[91.9, 116.4, 17.3], [100.8, 106, 18.5], [123.6, 112.2, 18.7], [105.2, 115.2, 28.3], [115.2, 110.7, 24.1], [120.8, 90.8, 28.2]],
    sat: [[93.4, 169.2, 4.8], [176.4, 41.4, 3.3], [129.6, 154.2, 3.9], [30.3, 112.1, 4.1], [170.4, 106.7, 4.9], [17.8, 66.4, 7.2], [28.8, 97.6, 7.1], [192.1, 135.7, 7.9], [166.1, 43.5, 5.1], [66.5, 133.3, 6.8], [147.3, 122.4, 3.7], [137, 157, 2.6], [155.5, 105.1, 2.9], [76.6, 137.8, 8.6], [67.1, 71.9, 4]],
    fling: [[65.7, 161, 7.7, 3.9, 125], [177.2, 101.9, 9.9, 2.6, 358], [159.2, 145.5, 8.6, 3.9, 37], [134.5, 152.4, 12.7, 3.4, 58], [150.4, 164.8, 7.2, 3.4, 53]],
  },
  c: {
    core: [[127.2, 102, 26.1], [104.3, 114.5, 19.2], [106.9, 91.3, 27.1], [102.2, 110.1, 27.5], [113, 87.5, 19.9], [95.8, 104, 17.4]],
    sat: [[71.2, 15.6, 5.5], [194.8, 67.5, 9.2], [69.2, 145.8, 3.9], [122.6, 155.5, 6.8], [177.2, 52.8, 5.7], [55.3, 33.9, 2.8], [55.5, 26.3, 7.9], [105.1, 36.2, 3.5], [119.8, 46.2, 8], [168.2, 93.6, 5.1], [183, 77.9, 3.4]],
    fling: [[147.3, 148.4, 12.4, 3.9, 46], [157, 173, 12.9, 3.6, 53], [60.6, 165.8, 7.8, 2.4, 126]],
  },
}

export function Splatter({ className = '', variant = 'a' }: SplatterProps) {
  const { core, sat, fling } = SHAPES[variant]
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 210 210"
      className={`pointer-events-none select-none ${className}`}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      {[...core, ...sat].map(([cx, cy, r]) => (
        <circle key={`c${cx}-${cy}-${r}`} cx={cx} cy={cy} r={r} />
      ))}
      {fling.map(([cx, cy, rx, ry, deg]) => (
        <ellipse key={`f${cx}-${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${deg} ${cx} ${cy})`} />
      ))}
    </svg>
  )
}
