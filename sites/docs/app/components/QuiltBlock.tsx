/**
 * Classic quilt blocks, drawn as SVG.
 *
 * Every illustration on the site is pieced from these: the hero quilt, the
 * section markers in the sidebar, and the little patch on each package card.
 * Colors are CSS custom properties (`--fabric-*`), so a block re-dyes itself
 * for dark mode without re-rendering.
 */

import type {JSX} from 'preact';
import {useId} from 'preact/hooks';

export const FABRICS = [
  'peach',
  'rose',
  'lavender',
  'mint',
  'sky',
  'butter',
  'sage',
  'lilac',
] as const;

export type Fabric = (typeof FABRICS)[number] | 'cream';

export const PATTERNS = [
  'pinwheel',
  'hourglass',
  'diamond',
  'nine-patch',
  'log-cabin',
  'star',
  'flying-geese',
  'four-patch',
  'half-square',
] as const;

export type Pattern = (typeof PATTERNS)[number];

export interface QuiltBlockProps {
  pattern: Pattern | string;
  /** Background, then up to three accent fabrics. */
  colors?: Fabric[];
  /** Overlay tiny polka dots on the background fabric. */
  dots?: boolean;
  stitches?: boolean;
  size?: number | string;
  class?: string;
  title?: string;
  style?: JSX.CSSProperties;
}

const fill = (fabric: Fabric) => `var(--fabric-${fabric})`;

export function QuiltBlock({
  pattern,
  colors = ['cream', 'peach', 'lavender', 'mint'],
  dots = false,
  stitches = true,
  size,
  class: className,
  title,
  style,
}: QuiltBlockProps) {
  const id = useId();
  const [bg = 'cream', a = 'peach', b = 'lavender', c = 'mint'] = colors;
  const dotsId = `dots-${id}`;

  return (
    <svg
      viewBox="0 0 60 60"
      width={size}
      height={size}
      class={['QuiltBlock', className].filter(Boolean).join(' ')}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      style={style}
    >
      {title && <title>{title}</title>}
      {dots && (
        <defs>
          <pattern
            id={dotsId}
            width="7.5"
            height="7.5"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3.75" cy="3.75" r="1" fill="var(--fabric-dot)" />
          </pattern>
        </defs>
      )}
      <rect width="60" height="60" fill={fill(bg)} />
      {dots && <rect width="60" height="60" fill={`url(#${dotsId})`} />}
      <Pieces pattern={pattern} a={a} b={b} c={c} bg={bg} />
      {stitches && (
        <rect
          x="3"
          y="3"
          width="54"
          height="54"
          rx="1.5"
          fill="none"
          class="QuiltBlock-stitches"
        />
      )}
    </svg>
  );
}

function Pieces({
  pattern,
  a,
  b,
  c,
  bg,
}: {
  pattern: string;
  a: Fabric;
  b: Fabric;
  c: Fabric;
  bg: Fabric;
}) {
  switch (pattern) {
    case 'pinwheel':
      return (
        <>
          <polygon points="0,0 30,0 30,30" fill={fill(a)} />
          <polygon points="60,0 60,30 30,30" fill={fill(b)} />
          <polygon points="60,60 30,60 30,30" fill={fill(a)} />
          <polygon points="0,60 0,30 30,30" fill={fill(b)} />
        </>
      );

    case 'hourglass':
      return (
        <>
          <polygon points="0,0 60,0 30,30" fill={fill(a)} />
          <polygon points="0,60 60,60 30,30" fill={fill(a)} />
          <polygon points="0,0 0,60 30,30" fill={fill(b)} />
        </>
      );

    case 'diamond':
      return (
        <>
          <polygon points="30,0 60,30 30,60 0,30" fill={fill(a)} />
          <rect x="17" y="17" width="26" height="26" fill={fill(b)} />
          <polygon points="30,21 39,30 30,39 21,30" fill={fill(c)} />
        </>
      );

    case 'nine-patch':
      return (
        <>
          {[0, 1, 2].flatMap((row) =>
            [0, 1, 2].map((column) =>
              (row + column) % 2 === 0 ? (
                <rect
                  key={`${row}-${column}`}
                  x={column * 20}
                  y={row * 20}
                  width="20"
                  height="20"
                  fill={fill(row === 1 && column === 1 ? b : a)}
                />
              ) : null,
            ),
          )}
        </>
      );

    case 'log-cabin': {
      const rings: Fabric[] = [a, bg, b, bg, c];
      return (
        <>
          {rings.map((fabric, index) => {
            const inset = index * 6;
            return (
              <rect
                key={index}
                x={inset}
                y={inset}
                width={60 - inset * 2}
                height={60 - inset * 2}
                fill={fill(fabric)}
              />
            );
          })}
          <rect x="24" y="24" width="12" height="12" fill={fill(a)} />
        </>
      );
    }

    case 'star':
      return (
        <>
          <polygon points="20,20 30,3 40,20" fill={fill(a)} />
          <polygon points="40,20 57,30 40,40" fill={fill(a)} />
          <polygon points="20,40 30,57 40,40" fill={fill(a)} />
          <polygon points="20,20 3,30 20,40" fill={fill(a)} />
          <rect x="20" y="20" width="20" height="20" fill={fill(b)} />
          <circle cx="30" cy="30" r="4.5" fill={fill(c)} />
        </>
      );

    case 'flying-geese':
      return (
        <>
          {[0, 1, 2].map((row) => (
            <polygon
              key={row}
              points={`0,${row * 20 + 20} 30,${row * 20} 60,${row * 20 + 20}`}
              fill={fill(row % 2 === 0 ? a : b)}
            />
          ))}
        </>
      );

    case 'four-patch':
      return (
        <>
          <rect width="30" height="30" fill={fill(a)} />
          <rect x="30" y="30" width="30" height="30" fill={fill(b)} />
        </>
      );

    case 'half-square':
    default:
      return (
        <>
          <polygon points="0,0 60,0 0,60" fill={fill(a)} />
          <polygon points="60,60 60,24 24,60" fill={fill(b)} />
        </>
      );
  }
}

/** A stable block for any string — the same package always gets the same patch. */
export function blockFor(seed: string): {
  pattern: Pattern;
  colors: Fabric[];
  dots: boolean;
} {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index++) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  hash >>>= 0;

  const pick = <T,>(list: readonly T[], shift: number) =>
    list[(hash >>> shift) % list.length]!;

  const a = pick(FABRICS, 0);
  const b =
    FABRICS[(FABRICS.indexOf(a) + 3 + ((hash >>> 7) % 3)) % FABRICS.length]!;
  const c = FABRICS[(FABRICS.indexOf(a) + 6) % FABRICS.length]!;

  return {
    pattern: pick(PATTERNS, 11),
    colors: ['cream', a, b, c],
    dots: ((hash >>> 17) & 1) === 1,
  };
}

/** A whole quilt: blocks pieced into a grid, with a binding around the edge. */
export function Quilt({
  columns,
  rows,
  seed = 'quilt',
  class: className,
}: {
  columns: number;
  rows: number;
  seed?: string;
  class?: string;
}) {
  const blocks = Array.from({length: columns * rows}, (_, index) =>
    blockFor(`${seed}:${index}`),
  );

  return (
    <div
      class={['Quilt', className].filter(Boolean).join(' ')}
      style={{'--quilt-columns': columns} as JSX.CSSProperties}
      aria-hidden="true"
    >
      {blocks.map((block, index) => (
        <QuiltBlock
          key={index}
          pattern={block.pattern}
          colors={block.colors}
          dots={block.dots}
          class="Quilt-block"
          style={
            {
              '--quilt-delay': `${(index % columns) * 60 + Math.floor(index / columns) * 90}ms`,
            } as JSX.CSSProperties
          }
        />
      ))}
    </div>
  );
}
