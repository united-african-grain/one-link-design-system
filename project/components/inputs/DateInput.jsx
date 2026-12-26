import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '../core/Icon.jsx';
import { Input } from './Field.jsx';
import { textStyle } from '../core/Text.jsx';
import { useInteraction } from '../core/Interaction.jsx';

export const CALENDAR_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const CALENDAR_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const two = (n) => String(n).padStart(2, '0');

/** Six weeks of a month, Monday first: 'YYYY-MM-DD' for a day of the month, null for a square outside it. Always 42, so the panel never changes height. */
export function calendarDays(month) {
  const [y, m] = month.split('-').map(Number);
  const before = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: 42 }, (_, i) => { const d = i - before + 1; return d >= 1 && d <= last ? `${y}-${two(m)}-${two(d)}` : null; });
}

/** A month moved by whole months: ('2026-12', 1) is '2027-01'. */
export function calendarMove(month, by) {
  const [y, m] = month.split('-').map(Number);
  const at = y * 12 + (m - 1) + by;
  return `${String(Math.floor(at / 12)).padStart(4, '0')}-${two((at % 12) + 1)}`;
}

/** Whether a day or a month lies inside the field's limits. Both sides are cut to the same length, so a month is open when any of its days is. */
export function calendarOpen(value, min, max) {
  return (!min || value >= min.slice(0, value.length)) && (!max || value <= max.slice(0, value.length));
}

/** The time in Lusaka, whatever the computer is set to: '2026-12-26T14:05'. */
export function lusakaNow(at = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Lusaka', dateStyle: 'short', timeStyle: 'short' }).format(at).replace(' ', 'T');
}

function Square({ selected, current, disabled, children, style, ...rest }) {
  const { hover, focusVisible, handlers } = useInteraction();
  return (
    <button type="button" disabled={disabled} aria-pressed={selected} aria-current={current ? 'date' : undefined} {...handlers} {...rest}
      style={{ height: 36, padding: 0, border: 0, borderRadius: 'var(--radius-xs)', cursor: disabled ? 'not-allowed' : 'pointer', background: selected ? 'var(--buttons-primary)' : hover && !disabled ? 'var(--hover-overlay-darker)' : 'transparent',
        boxShadow: focusVisible ? '0 0 0 3px color-mix(in srgb, var(--content-accent-brand) 25%, transparent)' : current && !selected ? 'inset 0 0 0 1px var(--border)' : 'none',
        ...textStyle('body-3', { strong: selected || current, tabular: true, color: disabled ? 'var(--content-disabled)' : selected ? 'var(--surface)' : 'var(--content-primary)' }), ...style }}>{children}</button>
  );
}

function TimeColumn({ label, count, value, now, onPick }) {
  const list = useRef(null);
  // Opens with the chosen time in the middle of the column, or the time now when none is chosen.
  useEffect(() => { list.current.scrollTop = +(value || now) * 36 - 108; }, []);
  return (
    <div role="group" aria-label={label} style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
      <span style={{ textAlign: 'center', ...textStyle('caption-1', { tone: 'secondary' }) }}>{label}</span>
      <div ref={list} style={{ display: 'flex', flexDirection: 'column', width: 56, height: 252, overflowY: 'auto', scrollbarWidth: 'thin' }}>
        {Array.from({ length: count }, (_, i) => two(i)).map((v) => <Square key={v} selected={v === value} aria-label={`${label} ${v}`} onClick={() => onPick(v)} style={{ flex: 'none' }}>{v}</Square>)}
      </div>
    </div>
  );
}

/** The panel under a date field: a month of days (kind date), a year of months (month), hours and minutes (time), or days beside hours and
    minutes (datetime-local). A day picked before a time takes the time now, never midnight. The value is the browser's own: '2026-12-26', '2026-12', '14:05', '2026-12-26T14:05'. */
export function CalendarPanel({ kind = 'date', value = '', min, max, now = lusakaNow(), required = false, onPick, style }) {
  const [today, clock] = now.split('T');
  const day = kind === 'time' ? '' : value.split('T')[0];
  const time = kind === 'time' ? value : value.split('T')[1] || '';
  const [month, setMonth] = useState((day || today).slice(0, 7));
  const [months, setMonths] = useState(kind === 'month');
  const pickTime = (h, m) => onPick(kind === 'time' ? `${h}:${m}` : `${day || today}T${h}:${m}`, false);
  const [hour, minute] = (time || ':').split(':');
  const nav = (name, by, label) => <Square aria-label={label} onClick={() => setMonth(calendarMove(month, by))} style={{ width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={name} size={16} color="var(--content-secondary)" /></Square>;
  const current = kind === 'month' ? today.slice(0, 7) : today;
  return (
    <div role="dialog" aria-label={kind === 'time' ? 'Choose a time' : kind === 'month' ? 'Choose a month' : 'Choose a date'} style={{ boxSizing: 'border-box', display: 'inline-flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 'var(--radius-md)', background: 'var(--elevated)', boxShadow: 'var(--shadow-strong)', ...style }}>
      <div style={{ display: 'flex', gap: 12 }}>
        {kind === 'time' ? null : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 252 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {kind === 'month'
                ? <span aria-live="polite" style={{ flex: 1, padding: '0 8px', ...textStyle('body-3', { strong: true, tabular: true }) }}>{month.slice(0, 4)}</span>
                : <span style={{ flex: 1 }}><Square aria-expanded={months} onClick={() => setMonths(!months)} style={{ height: 32, padding: '0 8px', display: 'inline-flex', alignItems: 'center', gap: 4, ...textStyle('body-3', { strong: true, tabular: true }) }}>{months ? month.slice(0, 4) : `${CALENDAR_MONTHS[+month.slice(5) - 1]} ${month.slice(0, 4)}`}<Icon name={months ? 'chevron-up' : 'chevron-down'} size={14} color="var(--content-secondary)" /></Square></span>}
              {nav('chevron-left', months ? -12 : -1, months ? 'Previous year' : 'Previous month')}
              {nav('chevron-right', months ? 12 : 1, months ? 'Next year' : 'Next month')}
            </div>
            {months ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 4, minHeight: 240, alignContent: 'space-evenly' }}>
                {CALENDAR_MONTHS.map((name, i) => { const v = `${month.slice(0, 4)}-${two(i + 1)}`; return (
                  <Square key={name} selected={v === day.slice(0, 7)} current={v === today.slice(0, 7)} disabled={!calendarOpen(v, min, max)} aria-label={`${name} ${month.slice(0, 4)}`}
                    onClick={() => { if (kind === 'month') onPick(v, true); else { setMonth(v); setMonths(false); } }}>{name.slice(0, 3)}</Square>); })}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 36px)' }}>
                {CALENDAR_DAYS.map((d) => <span key={d} aria-hidden style={{ height: 24, textAlign: 'center', ...textStyle('caption-1', { tone: 'secondary' }) }}>{d.slice(0, 2)}</span>)}
                {calendarDays(month).map((v, i) => (v ? <Square key={v} selected={v === day} current={v === today} disabled={!calendarOpen(v, min, max)} aria-label={`${CALENDAR_DAYS[i % 7]} ${+v.slice(8)} ${CALENDAR_MONTHS[+v.slice(5, 7) - 1]} ${v.slice(0, 4)}`}
                  onClick={() => onPick(kind === 'date' ? v : `${v}T${time || clock}`, kind === 'date')}>{+v.slice(8)}</Square> : <span key={i} style={{ height: 36 }} />))}
              </div>
            )}
          </div>
        )}
        {kind === 'time' || kind === 'datetime-local' ? (
          <div style={{ display: 'flex', gap: 4, paddingLeft: kind === 'time' ? 0 : 12, boxShadow: kind === 'time' ? 'none' : 'inset 1px 0 0 var(--border)' }}>
            <TimeColumn label="Hour" count={24} value={hour} now={clock.slice(0, 2)} onPick={(h) => pickTime(h, minute || '00')} />
            <TimeColumn label="Minute" count={60} value={minute} now={clock.slice(3)} onPick={(m) => pickTime(hour || '00', m)} />
          </div>
        ) : null}
      </div>
      {kind === 'time' && required ? null : (
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, boxShadow: 'inset 0 1px 0 var(--border)' }}>
          {kind === 'time' ? <span /> : <Square disabled={!calendarOpen(current, min, max)} onClick={() => onPick(kind === 'datetime-local' ? `${today}T${time || clock}` : current, kind !== 'datetime-local')} style={{ height: 32, padding: '0 8px', ...textStyle('body-3', { strong: true }) }}>{kind === 'month' ? 'This month' : 'Today'}</Square>}
          {required ? null : <Square disabled={!value} onClick={() => onPick('', true)} style={{ height: 32, padding: '0 8px' }}>Clear</Square>}
        </div>
      )}
    </div>
  );
}

/** A date, month, time, or date and time field: an Input that is typed into as before, with one calendar for all four. The value stays the
    browser's own, and a touch screen keeps the phone's own picker. The twin of input[olInput] with that type. */
export function DateInput({ kind = 'date', value = '', onChange, min, max, now, required, disabled, readOnly, style, ...rest }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const press = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('pointerdown', press); document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('pointerdown', press); document.removeEventListener('keydown', key, true); };
  }, [open]);
  return (
    <span ref={box} style={{ position: 'relative', display: 'block', minWidth: 0, ...style }}>
      <style>{".ol-date-box input::-webkit-calendar-picker-indicator{opacity:0}"}</style>
      <span className="ol-date-box" onClick={(e) => { if (window.matchMedia('(pointer: coarse)').matches) return; e.preventDefault(); if (!disabled && !readOnly) setOpen(true); }}>
        <Input {...rest} type={kind} value={value} min={min} max={max} required={required} disabled={disabled} readOnly={readOnly} aria-haspopup="dialog" onChange={(e) => onChange && onChange(e.target.value)} />
      </span>
      <Icon name={kind === 'time' ? 'clock' : 'calendar'} size={16} color={disabled ? 'var(--content-disabled)' : 'var(--content-secondary)'} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
      {open ? <CalendarPanel key={value.slice(0, 7)} kind={kind} value={value} min={min} max={max} now={now} required={required} onPick={(v, done) => { if (onChange) onChange(v); if (done) setOpen(false); }} style={{ position: 'absolute', zIndex: 10, top: 'calc(100% + 4px)', left: 0 }} /> : null}
    </span>
  );
}
