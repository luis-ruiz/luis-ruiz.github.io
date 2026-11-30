// Ejes del monograma LR, derivados del dibujo real.
//
// Generado por scripts/trace-centerlines.mjs — no editar a mano.
// El trazo original mide 908×1019 con líneas de 20 px de grosor.

export const LOGO_VIEWBOX = { width: 908, height: 1019 } as const;
export const LOGO_STROKE = 20;

/** El punto del encuentro, que se apoya cuando arranca el acento. */
export const LOGO_DOT = { cx: 422, cy: 706, r: 17 } as const;

export interface LogoStroke {
  /** Path en el espacio del viewBox. */
  d: string;
  /** El acento se pinta en rojo desde el primer píxel. */
  accent: boolean;
}

/** Ordenados de mayor a menor: la marca se escribe de lo grande a lo pequeño. */
export const LOGO_STROKES: LogoStroke[] = [
  { d: 'M425 166L655 166L694 170L725 178L760 194L789 216L822 250L843 286L852 317L855 369L847 408L833 443L808 479L781 504L742 525L735 534L738 547L876 772L894 805', accent: false },
  { d: 'M379 705L133 705L119 704L117 701L113 0', accent: false },
  { d: 'M422 705L422 261L524 261L524 457L422 457', accent: false },
  { d: 'M12 20L13 800L0 800', accent: false },
  { d: 'M524 551L525 756L522 803L84 804L11 801', accent: false },
  { d: 'M535 259L650 260L698 272L711 280L733 302L741 315L748 337L750 361L746 386L737 406L716 431L701 441L647 456L587 459L569 456L524 457', accent: false },
  { d: 'M626 549L636 557L778 802L891 804', accent: false },
  { d: 'M587 458L590 477L623 534L625 551L422 550', accent: false },
  { d: 'M422 744L421 1018', accent: true },
];
