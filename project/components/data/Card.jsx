import React from 'react';
import { Icon } from '../core/Icon.jsx';
import { textStyle } from '../core/Text.jsx';
import { useInteraction } from '../core/Interaction.jsx';

/** Section of a page: no box. A 1px line stands over its title, darker than the lines between rows, so it reads as the start of a section; the content starts on the title's edge.
    An `interactive` card is pressed as a whole, so it keeps the box that says so: white, radius 20, shadow minimal-soft, `padding`.
    `phone` is a section of the phone app: the title at heading-4 with 16px above it and its line under it, and `flush` starts rows that carry their own space right under the line.
    With commodityColor (and optional commodityColor2 for the right side), hover fades in radial washes from each side plus a conic border (400ms in / 160ms out) and press scales 0.99. */
export function Card({ title, meta, headerRight, footer, commodityColor, commodityColor2, interactive = false, phone = false, flush = false, closed = false, padding = 16, gap = 12, width, onClick, children, style }) {
  const { hover, down, handlers } = useInteraction({ inert: !interactive });
  const boxed = interactive;
  const head = !!(title || meta || headerRight);
  const c = commodityColor;
  const c2 = commodityColor2 || commodityColor;
  const hoverable = interactive && c && !closed;
  const on = hoverable && hover;
  const mix = (col, pct) => `color-mix(in oklab, ${col} ${pct}%, transparent)`;
  return (
    <div onClick={onClick} {...handlers}
      style={{ position: 'relative', isolation: 'isolate', ...(boxed ? { background: 'var(--elevated)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-minimal-soft)', padding, gap } : null), display: 'flex', flexDirection: 'column', minWidth: 0, width, boxSizing: 'border-box', cursor: onClick ? 'pointer' : 'default', outline: 'none',
        transform: down && interactive ? 'scale(var(--scale-press-card))' : 'scale(1)', transition: 'transform var(--dur-default) ease', ...style }}>
      {c ? (
        <span aria-hidden style={{ position: 'absolute', inset: 0, zIndex: -1, border: '1px solid transparent', borderRadius: 'inherit', pointerEvents: 'none',
          background: [
            `radial-gradient(42% 105% at 8% 50%, ${mix(c, 9)}, transparent) padding-box`,
            `radial-gradient(42% 105% at 92% 50%, ${mix(c2, 9)}, transparent) padding-box`,
            'linear-gradient(var(--elevated), var(--elevated)) padding-box',
            `conic-gradient(from 180deg, var(--border-light), ${mix(c, 38)} 25%, ${mix(c, 68)} 46%, ${mix(c2, 68)} 54%, ${mix(c2, 38)} 75%, var(--border-light)) border-box`,
          ].join(', '),
          opacity: on ? 1 : 0, transition: `opacity ${on ? 'var(--dur-card-in)' : 'var(--dur-card-out)'} var(--ease-card)` }} />
      ) : null}
      {head ? (
        <div data-card-head="" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 12px', position: 'relative', ...(boxed ? null : phone ? { minHeight: 37, paddingBottom: 8, marginTop: 16, boxSizing: 'border-box', boxShadow: 'inset 0 -1px 0 var(--border)' }
          : { minHeight: 42, paddingTop: 16, paddingBottom: 4, boxSizing: 'border-box', boxShadow: 'inset 0 1px 0 color-mix(in srgb, var(--content-primary) 24%, transparent)' }) }}>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {title ? <span style={{ ...textStyle(phone && !boxed ? 'heading-4' : 'body-1', { strong: true, tone: closed ? 'quaternary' : 'primary' }), textWrap: 'pretty' }}>{title}</span> : null}
            {meta ? <span style={{ ...textStyle('body-3', { tone: 'secondary' }), display: 'block', fontVariantNumeric: 'tabular-nums' }}><MetaParts meta={meta} /></span> : null}
          </div>
          {headerRight ? <div style={{ flex: 'none' }}>{headerRight}</div> : null}
        </div>
      ) : null}
      <div data-card-body="" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap, paddingTop: boxed || !head || flush ? 0 : phone ? 12 : 16 }}>{children}</div>
      {footer ? <div style={{ position: 'relative', paddingTop: boxed ? 0 : 12, ...textStyle('body-3', { tone: 'tertiary' }) }}><MetaParts meta={footer} split={false} /></div> : null}
    </div>
  );
}

/** 3px content-quaternary dot separator for meta lines, 6px either side. */
export function Dot({ style }) { return <span aria-hidden style={{ width: 3, height: 3, margin: '0 6px', borderRadius: '50%', background: 'var(--content-quaternary)', display: 'inline-block', verticalAlign: 'middle', flex: 'none', ...style }} />; }

/** Meta segments joined by Dots. Accepts an array, or a string that is split on " · ". Other nodes render as given. */
export function MetaParts({ meta, split = true }) {
  const parts = Array.isArray(meta) ? meta.filter((m) => m != null && m !== '') : (split && typeof meta === 'string' && meta.indexOf(' · ') >= 0 ? meta.split(' · ') : null);
  if (!parts) return <>{meta}</>;
  return <>{parts.map((m, i) => <React.Fragment key={i}>{i > 0 ? <Dot /> : null}<span>{m}</span></React.Fragment>)}</>;
}

/** 36px card row: leading tile, name, share underline, secondary figure, trailing chips/buttons. On a very narrow card the trailing group wraps under the row, right-aligned.
    stacked puts sub on its own line under name (a setup or list row: "Switch change: Weight source" over "Scanned slip to Weighbridge, waiting for Owen"); both wrap and neither is cut with an ellipsis. Off by default, so a row without it is drawn exactly as before. */
export function CardRow({ leading, name, sub, bar, figure, trailing, closed = false, stacked = false, style }) {
  return (
    <div data-card-row style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 8, minHeight: 36, ...style }}>
      {leading}
      <div style={{ flex: '1 1 0px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {stacked ? (
          <div data-card-row-stacked style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <span style={{ ...textStyle('body-3', { tone: closed ? 'quaternary' : 'primary' }), overflowWrap: 'anywhere' }}>{name}</span>
            {sub ? <span style={{ ...textStyle('body-3', { tone: 'secondary' }), overflowWrap: 'anywhere' }}>{sub}</span> : null}
          </div>
        ) : (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 }}>
          <span style={{ ...textStyle('body-3', { tone: closed ? 'quaternary' : 'primary' }), overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
          {sub ? <span style={{ ...textStyle('body-3', { tone: 'secondary' }), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub}</span> : null}
        </div>
        )}
        {bar}
      </div>
      {figure ? <span style={{ ...textStyle('body-3', { tone: 'secondary', tabular: true }), whiteSpace: 'nowrap' }}>{figure}</span> : null}
      {trailing ? <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 'none', marginLeft: 'auto' }}>{trailing}</div> : null}
    </div>
  );
}
