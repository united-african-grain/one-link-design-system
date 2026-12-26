import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '../core/Icon.jsx';
import { FOCUS_RING } from './Field.jsx';
import { textStyle } from '../core/Text.jsx';
import { Button } from '../actions/Button.jsx';
import { Dialog } from '../feedback/Dialog.jsx';

export const RECORD_SEARCH_WORDS = {
  more: 'More records match. Keep typing to narrow.', closest: 'Closest names', failed: 'Search is not working. Try again.', again: 'Try again',
  open: 'Open', choose: 'Choose this one', page: 'Open full page',
};
/** The pause after the last key before a search is asked for, in ms. */
export const RECORD_SEARCH_PAUSE = 150;

/** The sentence for an empty answer: "No customer matches 'lakeveiw'.", or, with nothing typed, that there is none to choose. */
export function recordSearchNone(word, typed) {
  const text = String(typed || '').trim();
  return text ? `No ${word} matches '${text}'.` : `There is no ${word} to choose.`;
}

/** What a screen reader hears when an answer lands: how many there are, and whether there are more. */
export function recordSearchSaid(word, typed, answer) {
  if (!answer) return '';
  const n = answer.results.length;
  if (!n) return recordSearchNone(word, typed);
  if (answer.closest) return `${recordSearchNone(word, typed)} ${n} closest ${n === 1 ? 'name' : 'names'}.`;
  return `${n} ${n === 1 ? 'result' : 'results'}.${answer.more ? ` ${RECORD_SEARCH_WORDS.more}` : ''}`;
}

/** A line cut into the parts that matched and the parts that did not. Spaces and dashes inside a number are stepped over, a word of one or two
    letters counts only where a word starts, and a quantity ("Balance 290.00 MT") is never marked, because it is never searched. */
export function recordSearchParts(line, typed) {
  const text = String(line || '');
  const words = String(typed || '').toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z0-9]/g, '')).filter(Boolean);
  const hit = new Array(text.length).fill(false);
  let from = 0;
  text.split(/(, )/).forEach((piece) => {
    if (!/ MT$/.test(piece)) {
      let packed = ''; const at = [];
      for (let i = 0; i < piece.length; i++) if (/[a-z0-9]/i.test(piece[i])) { packed += piece[i].toLowerCase(); at.push(i); }
      words.forEach((w) => {
        for (let k = packed.indexOf(w); k >= 0; k = packed.indexOf(w, k + 1)) {
          const starts = at[k] === 0 || !/[a-z0-9]/i.test(piece[at[k] - 1]);
          if (w.length > 2 || starts) for (let i = at[k]; i <= at[k + w.length - 1]; i++) hit[from + i] = true;
        }
      });
    }
    from += piece.length;
  });
  const parts = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.hit === hit[i]) last.text += text[i]; else parts.push({ text: text[i], hit: hit[i] });
  }
  return parts;
}

function RecordSearchLine({ line, typed }) {
  return recordSearchParts(line, typed).map((p, i) => (p.hit ? <b key={i} style={{ fontWeight: 'var(--weight-strong)' }}>{p.text}</b> : <span key={i}>{p.text}</span>));
}

/** The list under the field: up to eight records, each with a main line, a detail line and Open, then the note that more match, the closest names,
    or the error. Drawn on its own for an artboard; RecordSearch places it. `active` is the row the arrow keys are on, `onOpenCell` true when they are on its Open. */
export function RecordSearchList({ id, word = 'record', typed = '', answer, failed = false, active = -1, onOpenCell = false, onPick, onOpen, onAgain, onHover, style }) {
  const note = { ...textStyle('body-4', { tone: 'secondary' }), padding: '8px 12px', textWrap: 'pretty' };
  return (
    <div data-record-list="" onMouseDown={(e) => e.preventDefault()} style={{ boxSizing: 'border-box', width: '100%', padding: 4, borderRadius: 'var(--radius-md)', background: 'var(--elevated)', boxShadow: 'var(--shadow-strong)', maxHeight: 440, overflowY: 'auto', ...style }}>
      {failed ? (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, padding: '8px 12px' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, ...textStyle('body-3', { color: 'var(--error-strong)' }) }}><Icon name="circle-alert" size={16} />{RECORD_SEARCH_WORDS.failed}</span>
          <Button variant="outline" size="xsmall" onClick={onAgain}>{RECORD_SEARCH_WORDS.again}</Button>
        </div>
      ) : null}
      {!failed && answer && (!answer.results.length || answer.closest) ? <div data-record-none="" style={{ ...note, ...textStyle('body-3') }}>{recordSearchNone(word, typed)}</div> : null}
      {!failed && answer && answer.closest ? <div style={{ ...textStyle('caption-1', { tone: 'secondary' }), padding: '8px 12px 4px' }}>{RECORD_SEARCH_WORDS.closest}</div> : null}
      {!failed && answer && answer.results.length ? (
        <div role="grid" id={id} aria-label={`Matching ${word} records`}>
          {answer.results.map((r, i) => (
            <div role="row" key={r.key} data-record={i === active ? 'active' : ''} aria-selected={i === active} onMouseEnter={() => onHover && onHover(i)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, borderRadius: 'var(--radius-sm)', background: i === active ? 'var(--hover-overlay-darker)' : 'transparent' }}>
              <div role="gridcell" id={`${id}-${i}`} onClick={() => onPick && onPick(r)} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 0 8px 12px', cursor: 'pointer' }}>
                <span style={{ ...textStyle('body-3', { tabular: true }), overflowWrap: 'anywhere' }}><RecordSearchLine line={r.main} typed={typed} /></span>
                {r.detail ? <span style={{ ...textStyle('body-4', { tone: 'secondary', tabular: true }), textWrap: 'pretty' }}><RecordSearchLine line={r.detail} typed={typed} /></span> : null}
              </div>
              {r.open ? (
                <div role="gridcell" id={`${id}-${i}-open`} style={{ flex: 'none', paddingRight: 8, borderRadius: 'var(--radius-xs)', boxShadow: i === active && onOpenCell ? '0 0 0 4px color-mix(in srgb, var(--buttons-brand) 25%, transparent)' : 'none' }}>
                  <button type="button" tabIndex={-1} aria-label={`${RECORD_SEARCH_WORDS.open} ${r.main}`} onClick={(e) => onOpen && onOpen(r, e.metaKey || e.ctrlKey)}
                    style={{ border: 0, background: 'transparent', minHeight: 32, padding: '0 4px', cursor: 'pointer', ...textStyle('body-3', { strong: true, tone: 'brand' }) }}>{RECORD_SEARCH_WORDS.open}</button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
      {!failed && answer && answer.more ? <div style={note}>{RECORD_SEARCH_WORDS.more}</div> : null}
    </div>
  );
}

/** The record once it is picked: its number or name, a link when this login has its page, and an x that clears it. */
export function RecordSearchChosen({ text, href, onClear, disabled = false, word = 'record' }) {
  return (
    <div role="group" data-record-chosen="" style={{ display: 'flex', alignItems: 'center', gap: 4, boxSizing: 'border-box', minHeight: 36, padding: '0 4px 0 12px', borderRadius: 'var(--radius-xs)', background: 'var(--elevated)', boxShadow: 'inset 0 0 0 1px var(--border)' }}>
      <span style={{ flex: 1, minWidth: 0, padding: '8px 0', overflowWrap: 'anywhere', ...textStyle('body-3', { tone: href ? 'brand' : 'primary', tabular: true }) }}>
        {href ? <a href={href} target="_blank" rel="noopener" style={{ color: 'inherit', textDecoration: 'none' }}>{text}</a> : text}
      </span>
      {disabled ? null : <button type="button" aria-label={`Clear ${word}`} onClick={onClear} style={{ flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, border: 0, borderRadius: 'var(--radius-max)', background: 'transparent', color: 'var(--content-secondary)', cursor: 'pointer' }}><Icon name="x" size={16} /></button>}
    </div>
  );
}

/** What Open shows, in the side sheet over the form: the record's facts, Choose this one, Open full page. */
export function RecordSearchSheet({ record, word, onChoose, onClose, contained = false }) {
  if (!record) return null;
  return (
    <Dialog side contained={contained} title={record.main} onClose={onClose}
      footer={<>{record.href ? <Button variant="outline" onClick={() => window.open(record.href, '_blank', 'noopener')}>{RECORD_SEARCH_WORDS.page}</Button> : null}<Button variant="brand" onClick={onChoose}>{RECORD_SEARCH_WORDS.choose}</Button></>}>
      <dl aria-label={word} style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)', gap: '12px 16px' }}>
        {(record.facts || []).map((f) => <React.Fragment key={f.label}><dt style={textStyle('body-3', { tone: 'secondary' })}>{f.label}</dt><dd style={{ margin: 0, overflowWrap: 'anywhere', ...textStyle('body-3', { tabular: true }) }}>{f.value}</dd></React.Fragment>)}
      </dl>
    </Dialog>
  );
}

let recordSearchSeq = 0;

/** A field that finds one record by typing part of its number, name or plate (UAG-435). On click it offers the eight likeliest; typing narrows them, and
    the last results stay until the new ones land. The twin of the web app's ol-record-search, which draws the list in the top layer, above a window. */
export function RecordSearch({ word = 'record', hint = 'Type a name', value = null, search, read, onPick, onClear, disabled = false, invalid = false, style, ...rest }) {
  const [id] = useState(() => `ol-record-search-${++recordSearchSeq}`);
  const [text, setText] = useState('');
  const [shown, setShown] = useState({ typed: '', answer: null });
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);
  const [onOpenCell, setOnOpenCell] = useState(false);
  const [sheet, setSheet] = useState(null);
  const [focus, setFocus] = useState(false);
  const turn = useRef(0);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const ask = async (typed) => {
    const mine = ++turn.current;
    setBusy(true);
    try {
      const answer = await search(typed);
      if (mine !== turn.current) return;
      setShown({ typed, answer }); setFailed(false); setActive(-1); setOnOpenCell(false);
    } catch (e) { if (mine === turn.current) setFailed(true); }
    if (mine === turn.current) setBusy(false);
  };
  const type = (typed) => { setText(typed); setOpen(true); clearTimeout(timer.current); timer.current = setTimeout(() => ask(typed), RECORD_SEARCH_PAUSE); };
  const show = () => { if (!open) { setOpen(true); ask(text); } };
  const close = () => { setOpen(false); setActive(-1); setOnOpenCell(false); };
  const reading = async (record, then) => {
    setBusy(true);
    try { then(await read(record.key)); setFailed(false); } catch (e) { setFailed(true); }
    setBusy(false);
  };
  const choose = (record) => { setSheet(null); close(); setText(''); if (onPick) onPick(record); };
  const pick = (r) => reading(r, choose);
  const openRecord = (r, newTab) => {
    if (!newTab) { reading(r, setSheet); return; }
    const tab = window.open('', '_blank');
    reading(r, (record) => { if (tab) tab.location = record.href; });
  };
  const results = (!failed && shown.answer && shown.answer.results) || [];
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); setOnOpenCell(false);
      if (!open) show(); else if (results.length) setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % results.length : (a <= 0 ? results.length : a) - 1));
    } else if (e.key === 'ArrowRight' && results[active] && results[active].open && !onOpenCell && e.currentTarget.selectionEnd === text.length) { e.preventDefault(); setOnOpenCell(true); }
    else if (e.key === 'ArrowLeft' && onOpenCell) { e.preventDefault(); setOnOpenCell(false); }
    else if (e.key === 'Enter' && open) { e.preventDefault(); if (results[active]) (onOpenCell ? openRecord(results[active], e.metaKey || e.ctrlKey) : pick(results[active])); }
    else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); }
  };

  if (value) return <RecordSearchChosen text={value.text} href={value.href} word={word} disabled={disabled} onClear={onClear} />;
  const ring = invalid ? 'inset 0 0 0 1px var(--error-strong)' : focus ? FOCUS_RING : 'inset 0 0 0 1px var(--border)';
  return (
    <div style={{ position: 'relative', minWidth: 0, ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, boxSizing: 'border-box', height: 36, padding: '0 12px', borderRadius: 'var(--radius-xs)', background: disabled ? 'var(--grouped-light)' : 'var(--elevated)', boxShadow: disabled ? 'none' : ring }}>
        <Icon name="search" size={16} color={disabled ? 'var(--content-disabled)' : 'var(--content-secondary)'} />
        <input className="ol-input" type="text" role="combobox" autoComplete="off" spellCheck={false} placeholder={hint} disabled={disabled} value={text} aria-invalid={invalid || undefined} aria-busy={busy || undefined}
          aria-expanded={open} aria-haspopup="grid" aria-autocomplete="list" aria-controls={open ? id : undefined} aria-activedescendant={open && active >= 0 ? `${id}-${active}${onOpenCell ? '-open' : ''}` : undefined}
          onChange={(e) => type(e.target.value)} onClick={show} onKeyDown={onKeyDown} onFocus={() => setFocus(true)} onBlur={() => { setFocus(false); if (!sheet) close(); }} {...rest}
          style={{ flex: 1, minWidth: 0, padding: 0, border: 0, outline: 'none', background: 'transparent', ...textStyle('body-3', { color: disabled ? 'var(--content-disabled)' : 'var(--content-primary)' }) }} />
        {busy ? <Icon name="loader-circle" size={16} spin color="var(--content-secondary)" /> : null}
      </div>
      <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>{open && !failed ? recordSearchSaid(word, shown.typed, shown.answer) : ''}</span>
      {open && (failed || shown.answer) ? (
        <RecordSearchList id={id} word={word} typed={shown.typed} answer={shown.answer} failed={failed} active={active} onOpenCell={onOpenCell} onHover={setActive} onPick={pick} onOpen={openRecord} onAgain={() => ask(text)}
          style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, zIndex: 40 }} />
      ) : null}
      <RecordSearchSheet record={sheet} word={word} onChoose={() => choose(sheet)} onClose={() => setSheet(null)} />
    </div>
  );
}
