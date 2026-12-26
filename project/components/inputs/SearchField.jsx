import React, { useState } from 'react';
import { Icon } from '../core/Icon.jsx';
import { FOCUS_RING } from './Field.jsx';

/** Search field: drawn as Input (36px, radius 10, white, 1px border; brand border and 3px halo on focus). Shows a "/" keyboard hint (2px 4px, radius 4, #0000000d, body-4-strong secondary). Plain text input, so no native clear button. */
export function SearchField({ placeholder = 'Search trades, tickets, counterparties', value, onChange, hint = '/', maxWidth = 400, style, ...rest }) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  return (
    <label onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 36, padding: '0 12px', borderRadius: 'var(--radius-xs)', background: 'var(--elevated)', width: '100%', maxWidth, boxSizing: 'border-box', cursor: 'text',
      boxShadow: focus ? FOCUS_RING : `inset 0 0 0 1px ${hover ? 'var(--content-quaternary)' : 'var(--border)'}`, transition: 'background var(--dur-default) var(--ease-default), box-shadow var(--dur-default) var(--ease-default)', ...style }}>
      <Icon name="search" size={16} color="var(--content-secondary)" />
      <input className="ol-search" type="text" role="searchbox" enterKeyHint="search" value={value} onChange={onChange} placeholder={placeholder} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{ flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent', color: 'var(--content-primary)', font: 'var(--font-body-3)', letterSpacing: 'var(--body-3-tracking)', fontFeatureSettings: 'var(--features-text)', padding: 0 }} {...rest} />
      <style>{'.ol-search::placeholder{color:color-mix(in srgb, var(--content-primary) 30%, transparent)}'}</style>
      {hint ? <kbd style={{ flex: 'none', padding: '2px 4px', borderRadius: 'var(--radius-4xs)', background: 'var(--hover-overlay-darker)', color: 'var(--content-secondary)', font: 'var(--font-body-4-strong)', letterSpacing: 'var(--body-4-tracking)', fontFeatureSettings: 'var(--features-text)' }}>{hint}</kbd> : null}
    </label>
  );
}
