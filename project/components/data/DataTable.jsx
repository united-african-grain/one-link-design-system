import React, { useRef, useState } from 'react';
import { Icon } from '../core/Icon.jsx';
import { textStyle } from '../core/Text.jsx';
import { Button } from '../actions/Button.jsx';
import { useElementWidth, useInteraction, useMinWidth } from '../core/Interaction.jsx';
import { Dot, MetaParts } from './Card.jsx';

/** Restricted cell: a content-quaternary dash plus a 12px eye-off. Never looks like zero, blank or loading. */
export function RestrictedCell({ tooltip = 'Not available to Stock Control' }) {
  return <span title={tooltip} aria-label={tooltip} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--content-quaternary)', justifyContent: 'flex-end' }}><span aria-hidden>—</span><Icon name="eye-off" size={12} /></span>;
}

/** Derived cell: plain, underlined when pointed at; it opens a derivation popover. */
export function DerivedCell({ children, rows = [] }) {
  const [open, setOpen] = useState(false);
  const { hover, focusVisible, handlers } = useInteraction();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button type="button" {...handlers} onClick={() => setOpen((o) => !o)} style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', font: 'inherit', letterSpacing: 'inherit', color: 'inherit', borderBottom: `1px solid ${hover || focusVisible || open ? 'var(--content-secondary)' : 'transparent'}`, fontVariantNumeric: 'tabular-nums' }}>{children}</button>
      {open ? (
        <span style={{ position: 'absolute', right: 0, top: '100%', marginTop: 6, minWidth: 220, background: 'var(--elevated)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-strong)', padding: 16, zIndex: 30, display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'left' }}>
          {rows.map((r, i) => <span key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, ...textStyle('body-3', { tone: r.total ? 'primary' : 'secondary', strong: !!r.total }), paddingTop: r.total ? 8 : 0, borderTop: r.total ? '1px solid var(--border-light)' : 0 }}><span>{r.label}</span><span style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--content-primary)' }}>{r.value}</span></span>)}
        </span>
      ) : null}
    </span>
  );
}

/** Ref link cell: body-3-strong brand. A real link, so Tab reaches it and Enter opens it; `onOpen` is called when it is. */
export function RefCell({ children, href = '#', onOpen }) { return <a href={href} onClick={(e) => { e.preventDefault(); if (onOpen) onOpen(); }} style={{ ...textStyle('body-3', { strong: true, tone: 'brand' }), fontVariantNumeric: 'tabular-nums', textDecoration: 'none' }}>{children}</a>; }

/** A figure that opens its working: dark and plain, underlined when pointed at. Blue is kept for what goes to another page (RefCell). */
export function FigureCell({ children, onOpen }) { const { hover, focusVisible, handlers } = useInteraction(); return <button type="button" {...handlers} data-figure-cell="" onClick={onOpen} style={{ border: 0, background: 'none', margin: 0, padding: 0, cursor: 'pointer', ...textStyle('body-3', { tabular: true }), textDecoration: hover || focusVisible ? 'underline' : 'none', textDecorationColor: 'var(--content-secondary)', textDecorationThickness: 1, textUnderlineOffset: 4 }}>{children}</button>; }

/** Dense register. columns: [{key, label, align, width, render}]. rows: objects; row.correction = {reason, actor, time} adds a compensating row beneath.
    `expand(row)` returns what a row opens to (its contracts, say), or nothing for a row that does not expand (a Total):
    a chevron button leads the row, rotates when open and carries aria-expanded; the content sits under the row, indented
    past the chevron. `expanded` (row keys) makes it controlled; `onExpand(key, open)` hears each press. Left out, the
    table is drawn exactly as before.
    rowKey names the field that tells rows apart (default 'id'), or is a function of the row when no one field does.
    When its container is narrower than minWidth (default 80px per column) the table scrolls inside its own overflow-x container,
    and from 1024px its last column (the status, or the button) stays in view over the others; `keepLast={false}` for a table that is typed into. */
export function DataTable({ columns: given, rows, footer, total, page = 1, pageSize, onPage, rowKey = 'id', groupLabels, minWidth, expand, expanded, onExpand, expandLabel = 'Show details', keepLast = true, style }) {
  const [hoverI, setHoverI] = useState(-1);
  const [openKeys, setOpenKeys] = useState(() => new Set(expanded || []));
  // Controlled when `expanded` is passed; otherwise the table holds which rows are open.
  const isOpen = (k) => (expanded ? expanded.includes(k) : openKeys.has(k));
  const toggle = (k) => {
    const next = !isOpen(k);
    if (!expanded) setOpenKeys((s) => { const n = new Set(s); if (next) n.add(k); else n.delete(k); return n; });
    if (onExpand) onExpand(k, next);
  };
  const columns = expand ? [{ key: '__expand', label: '', width: '28px', render: (r, i) => {
    if (!expand(r)) return '';
    const k = keyOf(r, i);
    const open = isOpen(k);
    return <button type="button" aria-expanded={open} aria-label={typeof expandLabel === 'function' ? expandLabel(r) : expandLabel} onClick={() => toggle(k)}
      style={{ width: 28, height: 28, margin: '0 -6px', border: 0, borderRadius: 'var(--radius-xs)', background: 'transparent', color: 'var(--content-secondary)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="chevron-right" size={16} style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform var(--dur-default) var(--ease-default)' }} />
    </button>;
  } }, ...given] : given;
  const outer = useRef(null);
  const outerW = useElementWidth(outer);
  const tableMin = minWidth != null ? minWidth : columns.length * 80;
  const scroll = outerW > 0 && outerW < tableMin;
  const kept = useMinWidth(1024) && scroll && keepLast ? { position: 'sticky', right: 0, zIndex: 1, background: 'var(--elevated)', boxShadow: 'inset 0 -1px 0 var(--border-light)' } : null;
  const keyOf = (r, i) => { const k = typeof rowKey === 'function' ? rowKey(r) : r[rowKey]; return k != null ? k : i; };
  const grid = columns.map((c) => c.width || (c.align === 'right' ? 'max-content' : 'minmax(0,1fr)')).join(' ');
  // A column with `wrap` lets long words run onto more lines instead of being cut, and its rows grow from 44px.
  const wraps = columns.some((c) => c.wrap);
  // The first column's text starts, and the last one's ends, on the edge of the section's title.
  const edge = (at) => ({ ...(at === 0 ? { paddingLeft: 0 } : null), ...(at === columns.length - 1 ? { paddingRight: 0 } : null) });
  const cell = (c, r, i, at) => {
    const v = c.render ? c.render(r, i) : r[c.key];
    const fit = c.wrap ? { padding: '8px 12px', overflow: 'visible', whiteSpace: 'normal', overflowWrap: 'anywhere', textWrap: 'pretty' } : { padding: '0 12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
    return <div key={c.key} data-wrap={c.wrap || undefined} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: c.align === 'right' ? 'flex-end' : 'flex-start', minWidth: 0, textAlign: c.align || 'left', ...textStyle('body-3', { tone: c.tone || 'primary', tabular: c.align === 'right' || c.tabular }), ...fit, ...edge(at), ...(at === columns.length - 1 ? kept : null) }}>{c.wrap ? <span style={{ minWidth: 0 }}>{v}</span> : v}</div>;
  };
  return (
    <div ref={outer} data-table="" style={{ width: '100%', ...style }}>
      <style>{'[data-card-head] + [data-card-body] > [data-table]:first-child{margin-top:-16px}'}</style>
      <div data-table-scroll={scroll || undefined} style={scroll ? { overflowX: 'auto', WebkitOverflowScrolling: 'touch' } : undefined}>
      <div style={scroll ? { minWidth: tableMin } : undefined}>
      {groupLabels ? <div style={{ display: 'grid', gridTemplateColumns: grid, height: 24 }}>{groupLabels.map((g, i) => <div key={i} style={{ gridColumn: g.span ? `span ${g.span}` : undefined, padding: '0 12px', display: 'flex', alignItems: 'center', ...textStyle('caption-1', { tone: 'tertiary' }) }}>{g.label}</div>)}</div> : null}
      <div role="row" style={{ display: 'grid', gridTemplateColumns: grid, height: 36, boxShadow: 'inset 0 -1px 0 var(--border-light)' }}>
        {columns.map((c, at) => <div key={c.key} style={{ display: 'flex', alignItems: 'center', justifyContent: c.align === 'right' ? 'flex-end' : 'flex-start', padding: '0 12px', ...edge(at), ...textStyle('caption-1', { tone: 'secondary' }), whiteSpace: 'nowrap', ...(at === columns.length - 1 ? kept : null) }}>{c.label}</div>)}
      </div>
      {rows.map((r, i) => (
        <React.Fragment key={keyOf(r, i)}>
          <div role="row" onMouseEnter={() => setHoverI(i)} onMouseLeave={() => setHoverI(-1)} style={{ position: 'relative', display: 'grid', gridTemplateColumns: grid, height: wraps ? undefined : 44, minHeight: 44, boxShadow: r.correction ? 'none' : 'inset 0 -1px 0 var(--border-light)', opacity: r.closed ? 0.6 : 1 }}>
            <span aria-hidden style={{ position: 'absolute', inset: scroll ? '2px 0' : '2px -8px', borderRadius: 'var(--radius-md)', background: 'var(--grouped)', opacity: hoverI === i ? 1 : 0, transition: 'opacity var(--dur-default) var(--ease-default)', pointerEvents: 'none' }} />
            {columns.map((c, at) => cell(c, r, i, at))}
          </div>
          {expand && isOpen(keyOf(r, i)) && expand(r) ? (
            <div data-expanded-row="" style={{ padding: '4px 0 12px 40px', boxShadow: 'inset 0 -1px 0 var(--border-light)' }}>{expand(r)}</div>
          ) : null}
          {r.correction ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 32, padding: 0, boxShadow: 'inset 0 -1px 0 var(--border-light)', ...textStyle('body-4', { tone: 'secondary' }), fontVariantNumeric: 'tabular-nums' }}>
              <Icon name="rotate-ccw" size={12} /><span>{r.correction.reason}</span><span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--content-tertiary)' }}><Dot style={{ marginLeft: 0 }} /><MetaParts meta={[r.correction.actor, r.correction.time]} /></span>
            </div>
          ) : null}
        </React.Fragment>
      ))}
      </div>
      </div>
      {(footer || total) ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '12px 0 0', ...textStyle('body-3', { tone: 'tertiary' }), fontVariantNumeric: 'tabular-nums' }}>
          <span>{footer || `Showing ${rows.length} of ${total}`}</span>
          {total && pageSize ? <span style={{ display: 'flex', gap: 4 }}><Button size="xsmall" variant="ghost" icon="arrow-left" disabled={page <= 1} onClick={() => onPage && onPage(page - 1)}>Prev</Button><Button size="xsmall" variant="ghost" iconRight="arrow-right" disabled={page * pageSize >= total} onClick={() => onPage && onPage(page + 1)}>Next</Button></span> : null}
        </div>
      ) : null}
    </div>
  );
}
