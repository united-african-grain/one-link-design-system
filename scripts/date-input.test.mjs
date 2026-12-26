// The shared calendar: its weeks, its limits, and the value each kind of field gets back.
//   npm test
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const src = readFileSync(new URL('../project/components/inputs/DateInput.jsx', import.meta.url), 'utf8').replace(/^import[^\n]*$/gm, '').replace(/^export\s+/gm, '');
const h = (type, props, ...children) => (typeof type === 'function' && type.name !== 'Icon' ? type({ ...props, children: children.flat() }) : { type, props: props || {}, children: children.flat() });
const T = Function('React', 'useState', 'useRef', 'useEffect', 'useInteraction', 'Icon', 'Input', 'textStyle', `${transformSync(src, { loader: 'jsx' }).code}\nreturn { CalendarPanel, calendarDays, calendarMove, calendarOpen, lusakaNow };`)(
  { createElement: h, Fragment: 'fragment' }, (v) => [v, () => {}], () => ({}), () => {}, () => ({ hover: false, focusVisible: false, handlers: {} }), 'Icon', 'Input', () => ({}));
const flat = (n) => (n && typeof n === 'object' ? [n, ...(n.children || []).flatMap(flat)] : []);
const NOW = '2026-12-26T14:05';
/** The panel's buttons by name, and what each one picks. */
function panel(props) {
  const picked = [];
  const all = flat(T.CalendarPanel({ now: NOW, onPick: (v, done) => picked.push([v, done]), ...props })).filter((n) => n.type === 'button');
  const find = (name) => all.find((b) => b.props['aria-label'] === name || b.children.flat().includes(name));
  return { find, pick: (name) => { find(name).props.onClick(); return picked.at(-1); } };
}

describe('the calendar', () => {
  test('a month is six weeks from Monday', () => {
    const d = T.calendarDays('2026-12');
    assert.equal(d.length, 42);
    assert.equal(d.indexOf('2026-12-01'), 1, '1 December 2026 is a Tuesday');
    assert.equal(T.calendarDays('2027-02').filter(Boolean).length, 28);
    assert.equal(T.calendarDays('2028-02').filter(Boolean).at(-1), '2028-02-29');
  });
  test('months move over the year end', () => {
    assert.equal(T.calendarMove('2026-12', 1), '2027-01');
    assert.equal(T.calendarMove('2026-01', -1), '2025-12');
    assert.equal(T.calendarMove('2026-05', -12), '2025-05');
  });
  test('a limit is inclusive, and a month is open when any of its days is', () => {
    assert.equal(T.calendarOpen('2026-12-26', undefined, '2026-12-26'), true);
    assert.equal(T.calendarOpen('2026-12-27', undefined, '2026-12-26'), false);
    assert.equal(T.calendarOpen('2026-12', '2026-12-26'), true);
    assert.equal(T.calendarOpen('2026-11', '2026-12-26'), false);
  });
  test('the clock is Lusaka, not the computer', () => assert.equal(T.lusakaNow(new Date('2026-12-26T22:30:00Z')), '2026-12-27T00:30'));
  test('each kind gives back the browser\'s own value', () => {
    assert.deepEqual(panel({ value: '2026-12-10' }).pick('Friday 11 December 2026'), ['2026-12-11', true]);
    assert.deepEqual(panel({ kind: 'month', value: '2026-11' }).pick('March 2026'), ['2026-03', true]);
    assert.deepEqual(panel({ kind: 'time', value: '14:05' }).pick('Hour 09'), ['09:05', false]);
    assert.deepEqual(panel({ kind: 'datetime-local', value: '2026-12-24T09:40' }).pick('Friday 11 December 2026'), ['2026-12-11T09:40', false]);
  });
  test('a day picked before a time takes the time now, never midnight', () => assert.deepEqual(panel({ kind: 'datetime-local' }).pick('Friday 11 December 2026'), ['2026-12-11T14:05', false]));
  test('days outside the limits cannot be pressed, Today included', () => {
    const p = panel({ value: '2026-12-10', max: '2026-12-20' });
    assert.equal(p.find('Monday 21 December 2026').props.disabled, true);
    assert.equal(p.find('Sunday 20 December 2026').props.disabled, false);
    assert.equal(p.find('Today').props.disabled, true);
  });
  test('Clear is left out when the field is required', () => {
    assert.equal(panel({ value: '2026-12-10', required: true }).find('Clear'), undefined);
    assert.deepEqual(panel({ value: '2026-12-10' }).pick('Clear'), ['', true]);
  });
});
