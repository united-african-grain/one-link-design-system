import React from 'react';
import { textStyle } from '../core/Text.jsx';

/** The facts of a record: a label over its value, in as many columns as fit. One gap and one type style on every
    screen. `min` is the narrowest a column may get; `stack` keeps one fact under another (a narrow side panel); a
    fact marked `wide` takes the whole row. A value that does not exist is left blank and keeps its line (UX-09).
    The twin of the web app's dl[olFacts]. */
export function Facts({ items = [], min = 180, stack = false, style }) {
  return (
    <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: stack ? 'minmax(0, 1fr)' : `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))`, gap: stack ? 12 : '16px 24px', minWidth: 0, ...style }}>
      {items.map((f, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, gridColumn: f.wide ? '1 / -1' : undefined }}>
          <dt style={textStyle('body-4', { tone: 'secondary' })}>{f.label}</dt>
          <dd style={{ margin: 0, minHeight: 20, ...textStyle('body-3'), fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
