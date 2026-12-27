// The look of a signed-in page: sections without boxes, one title, fields that read as fields, figures that open marked as such.
//   npm test
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { transformSync } from 'esbuild';

const read = (p) => readFileSync(new URL(`../project/${p}`, import.meta.url), 'utf8');
const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat() });
const React = { createElement: h, Fragment: 'fragment' };
const still = () => ({ hover: false, down: false, focusVisible: false, handlers: {} });
/** One component from its source, with React and the shared helpers stood in for. */
function load(path, name) {
  const src = read(`components/${path}`).replace(/^import[^\n]*$/gm, '').replace(/^export\s+/gm, '');
  const code = transformSync(src, { loader: 'jsx', jsx: 'transform' }).code;
  return Function('React', 'textStyle', 'useInteraction', 'usePrefersReducedMotion', 'Icon', 'NotSet', 'MetaParts_', `${code}\nreturn ${name};`)(React, (font, o = {}) => ({ font, ...o }), still, () => false, 'Icon', 'NotSet');
}
const flat = (n) => (n && typeof n === 'object' ? [n, ...(n.children || []).flatMap(flat)] : []);
const has = (n, attr) => flat(n).find((x) => x.props && attr in x.props);

describe('the look', () => {
  const Card = load('data/Card.jsx', 'Card');
  test('a section has no box, and a line stands over its title, darker than the lines between rows', () => {
    const el = Card({ title: 'Products', children: [] });
    for (const k of ['background', 'boxShadow', 'padding', 'borderRadius']) assert.equal(el.props.style[k], undefined, k);
    assert.equal(has(el, 'data-card-head').props.style.boxShadow, 'inset 0 1px 0 color-mix(in srgb, var(--content-primary) 24%, transparent)');
  });
  test('no figure is underlined until it is pointed at', () => {
    for (const f of ['data/Figure.jsx', 'data/DataTable.jsx', 'records/CounterpartyOverview.jsx']) {
      const src = readFileSync(new URL(`../project/components/${f}`, import.meta.url), 'utf8');
      assert.doesNotMatch(src, /dotted/, f);
      assert.match(src, /hover \|\| focusVisible/, f);
    }
  });
  test('a card pressed as a whole keeps its box and has no line', () => {
    const el = Card({ title: 'White maize', interactive: true, children: [] });
    assert.equal(el.props.style.boxShadow, 'var(--shadow-minimal-soft)');
    assert.equal(el.props.style.padding, 16);
    assert.equal(has(el, 'data-card-head').props.style.boxShadow, undefined);
  });
  test('a phone section has no box, a heading-4 title 16px clear of what is above it, and flush rows start under its line', () => {
    const el = Card({ title: 'Flagged', phone: true, children: [] });
    assert.equal(el.props.style.background, undefined);
    const head = has(el, 'data-card-head');
    assert.equal(head.props.style.marginTop, 16);
    assert.equal(head.props.style.boxShadow, 'inset 0 -1px 0 var(--border)');
    assert.equal(flat(head).find((n) => n.props.style?.font)?.props.style.font, 'heading-4');
    assert.equal(has(el, 'data-card-body').props.style.paddingTop, 12);
    assert.equal(has(Card({ title: 'Flagged', phone: true, flush: true, children: [] }), 'data-card-body').props.style.paddingTop, 0);
  });
  test('the phone app draws its sections as phone sections and boxes only a card that is pressed', () => {
    for (const f of ['ImportsApp', 'OwnerApp', 'TradingApp', 'DeliveryProof', 'FieldApp']) assert.doesNotMatch(read(`ui_kits/field_app/${f}.jsx`), /<Card(?! phone)(?![^>]* interactive)[ >]/, f);
  });
  test('a tile that opens keeps its box; one that opens nothing does not', () => {
    const KpiTile = load('data/KpiTile.jsx', 'KpiTile');
    assert.equal(KpiTile({ label: 'Rows', value: '14' }).props.style.background, 'none');
    assert.equal(KpiTile({ label: 'Rows', value: '14', onOpen() {} }).props.style.background, 'var(--elevated)');
  });
  test('the views of a list are words over one line; a sort stays as pills', () => {
    const Capsule = load('actions/Capsule.jsx', 'Capsule');
    const open = Capsule({ line: true, selected: true, children: ['All'] });
    assert.equal(open.props.style.boxShadow, 'inset 0 -2px 0 var(--content-primary)');
    assert.equal(open.props['aria-pressed'], true);
    assert.equal(Capsule({ selected: true, children: ['Newest'] }).props.style.borderRadius, 'var(--radius-max)');
  });
  test('a small button has the field corner, and the signed-out pages and top bar keep their pills', () => {
    assert.match(read('components/actions/Button.jsx'), /small: {2}\{ h: 36, r: 'var\(--radius-control\)'/);
    for (const f of ['AppShell', 'AuthShell']) assert.match(read(`components/navigation/${f}.jsx`), /'--radius-control': 'var\(--radius-max\)'/);
  });
  test('every signed-in field is drawn alike; the signed-out size keeps its own', () => {
    for (const f of ['SearchField', 'RecordSearch']) assert.match(read(`components/inputs/${f}.jsx`), /FOCUS_RING/);
    assert.match(read('components/inputs/Field.jsx'), /large \? 48 : phone \? 44 : 36/);
  });
  test('a list row is laid out once, by ListBar, and a button never squashes', () => {
    const kits = ['one_link', 'settlement', 'trading_workspace', 'imports', 'admin_workspace'].flatMap((k) => readdirSync(new URL(`../project/ui_kits/${k}`, import.meta.url)).filter((f) => f.endsWith('.jsx')).map((f) => `ui_kits/${k}/${f}`));
    for (const f of kits) assert.doesNotMatch(read(f), /justifyContent: 'space-between' \}\}>\s*(<ScrollRow>[\s\S]{0,600}?<\/ScrollRow>|<Capsule[^\n]*)\s*<SearchField/, f);
    assert.match(read('components/actions/Button.jsx'), /flexShrink: 0/);
  });
  test('every component file is in the loader, after what it composes', () => {
    const files = JSON.parse(read('components/_loader.js').match(/var FILES = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));
    const on = (d) => readdirSync(new URL(`../project/components/${d}`, import.meta.url)).filter((f) => f.endsWith('.jsx')).map((f) => `${d}/${f}`);
    assert.deepEqual(['actions', 'core', 'data', 'feedback', 'inputs', 'navigation', 'records'].flatMap(on).filter((f) => !files.includes(f)), []);
    for (const f of ['SearchField', 'RecordSearch']) assert.ok(files.indexOf('inputs/Field.jsx') < files.indexOf(`inputs/${f}.jsx`), f);
  });
  test('no signed-in part is set in the condensed face', () => {
    for (const f of ['data/Card', 'data/DataTable', 'data/Figure', 'data/KpiTile', 'data/ChartCard', 'records/ActionPanel', 'records/CalculationDetails', 'records/ImportPreview', 'records/PermitHeadroom', 'records/ReconcilePanel', 'records/RecordHighlights', 'navigation/Tabs', 'feedback/SeverityTag']) {
      assert.doesNotMatch(read(`components/${f}.jsx`), /\d-condensed/, f);
    }
  });
});
