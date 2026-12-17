// The record search field (UAG-435): its exact words, what it marks, what a screen reader hears, and the states of its list.
//
//   npm test

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const COMPONENTS = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'project/components');
const read = (p) => readFileSync(join(COMPONENTS, p), 'utf8');
const stub = (name) => Object.defineProperty(function () { return null; }, 'name', { value: name });

function load(names) {
  const src = read('inputs/RecordSearch.jsx').replace(/^import[^\n]*$/gm, '').replace(/^export\s+/gm, '');
  const code = transformSync(src, { loader: 'jsx', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment' }).code;
  const own = new Set(['RecordSearchLine']);
  const React = { Fragment: 'Fragment', createElement: (type, props, ...children) => (typeof type === 'function' && own.has(type.name) ? { type: 'line', props: {}, children: type(props) }
    : { type: typeof type === 'function' ? type.name : type, props: props || {}, children: children.flat() }) };
  const deps = { React, textStyle: () => ({}), Icon: stub('Icon'), Button: stub('Button'), Dialog: stub('Dialog'), useEffect: () => {}, useRef: () => ({ current: null }), useState: (v) => [typeof v === 'function' ? v() : v, () => {}] };
  return Function(...Object.keys(deps), `${code}\nreturn { ${names.join(', ')} };`)(...Object.values(deps));
}
const tree = (n) => (n && typeof n === 'object' ? [n, ...[n.children || []].flat().flatMap(tree)] : []);
const said = (n) => tree(n).flatMap((x) => [x.children || []].flat().filter((c) => typeof c === 'string')).join('');
const DS = load(['RECORD_SEARCH_WORDS', 'recordSearchNone', 'recordSearchSaid', 'recordSearchParts', 'RecordSearchList', 'RecordSearchChosen', 'RecordSearchSheet', 'RecordSearch']);
const row = (over = {}) => ({ key: 'a1b2c3', main: 'SYN4702', detail: 'Mulungushi Mills, Soya beans, delivered, Balance 290.00 MT', open: true, ...over });
const bold = (line, typed) => DS.recordSearchParts(line, typed).filter((p) => p.hit).map((p) => p.text);

describe('[UAG-435] RecordSearch: the words', () => {
  test('[UAG-435] the sentences are the card\'s, word for word', () => {
    assert.deepEqual(DS.RECORD_SEARCH_WORDS, { more: 'More records match. Keep typing to narrow.', closest: 'Closest names', failed: 'Search is not working. Try again.', again: 'Try again', open: 'Open', choose: 'Choose this one', page: 'Open full page' });
    assert.equal(DS.recordSearchNone('customer', ' lakeveiw '), "No customer matches 'lakeveiw'.");
    assert.equal(DS.recordSearchNone('sales contract', ''), 'There is no sales contract to choose.');
  });

  test('[UAG-435] a screen reader hears how many there are, that more match, and that names are only close', () => {
    assert.equal(DS.recordSearchSaid('customer', 'mul', { results: [row()] }), '1 result.');
    assert.equal(DS.recordSearchSaid('customer', 'mul', { results: [row(), row()], more: true }), '2 results. More records match. Keep typing to narrow.');
    assert.equal(DS.recordSearchSaid('customer', 'mulu', { results: [] }), "No customer matches 'mulu'.");
    assert.equal(DS.recordSearchSaid('customer', 'mulungishi', { results: [row()], closest: true }), "No customer matches 'mulungishi'. 1 closest name.");
  });
});

describe('[UAG-435] RecordSearch: the part that matched is bold', () => {
  test('[UAG-435] spaces and dashes in a number are stepped over', () => {
    assert.deepEqual(bold('BAP 9229', 'bap9229'), ['BAP 9229']);
    assert.deepEqual(bold('SYN4702', 'syn-47'), ['SYN47']);
    assert.deepEqual(DS.recordSearchParts('Kafue Estates', 'est').map((p) => p.text), ['Kafue ', 'Est', 'ates']);
  });
  test('[UAG-435] one or two letters are marked only where a word starts', () => {
    assert.deepEqual(bold('Mulungushi Mills', 'mi'), ['Mi']);
    assert.deepEqual(bold('Mulungushi Mills', 'il'), []);
  });
  test('[UAG-435] a quantity is never marked: it is never searched', () => {
    assert.deepEqual(bold(row().detail, '290'), []);
    assert.deepEqual(bold(row().detail, 'soya'), ['Soya']);
  });
});

describe('[UAG-435] RecordSearch: the list', () => {
  const list = (props) => DS.RecordSearchList({ id: 'l', word: 'customer', ...props });
  test('[UAG-435] a row can be picked; it has Open only when this login has the page', () => {
    const el = list({ answer: { results: [row(), row({ main: 'BAP 9229', open: false })] } });
    assert.equal(tree(el).filter((n) => n.props.role === 'row').length, 2);
    assert.deepEqual(tree(el).filter((n) => n.type === 'button').map((n) => n.props['aria-label']), ['Open SYN4702']);
  });
  test('[UAG-435] the handle is never on screen', () => {
    const el = list({ answer: { results: [row()] } });
    assert.doesNotMatch(said(el), /a1b2c3/);
    assert.doesNotMatch(JSON.stringify(tree(el).map((n) => ({ ...n.props, key: undefined }))), /a1b2c3/);
  });
  test('[UAG-435] more, closest, none and failed each say their sentence and only theirs', () => {
    assert.match(said(list({ answer: { results: [row()], more: true } })), /More records match\. Keep typing to narrow\./);
    assert.doesNotMatch(said(list({ answer: { results: [row()] } })), /More records|Closest|No customer/);
    assert.match(said(list({ typed: 'mulungishi', answer: { results: [row()], closest: true } })), /No customer matches 'mulungishi'\.Closest names/);
    const failed = list({ failed: true, answer: { results: [row()] } });
    assert.match(said(failed), /Search is not working\. Try again\./);
    assert.equal(tree(failed).some((n) => n.props.role === 'row'), false);
    assert.ok(tree(failed).some((n) => n.type === 'Button' && said(n) === 'Try again'));
  });
});

describe('[UAG-435] RecordSearch: chosen, and opened to check', () => {
  test('[UAG-435] a chosen record is a link in a new tab with an x; with no page it is plain text', () => {
    const link = tree(DS.RecordSearchChosen({ text: 'SYN4702', href: '/c', word: 'sales contract' }));
    assert.equal(link.find((n) => n.type === 'a').props.target, '_blank');
    assert.equal(link.find((n) => n.type === 'button').props['aria-label'], 'Clear sales contract');
    assert.equal(tree(DS.RecordSearchChosen({ text: 'BAP 9229' })).some((n) => n.type === 'a'), false);
  });
  test('[UAG-435] the sheet is the side sheet, with Choose this one, and Open full page only when there is one', () => {
    const buttons = (record) => tree(DS.RecordSearchSheet({ record }).props.footer).filter((n) => n.type === 'Button').map(said);
    assert.equal(DS.RecordSearchSheet({ record: { ...row(), facts: [] } }).props.side, true);
    assert.deepEqual(buttons({ ...row(), facts: [], href: '/c' }), ['Open full page', 'Choose this one']);
    assert.deepEqual(buttons({ ...row(), facts: [] }), ['Choose this one']);
  });
  test('[UAG-435] the field is a combobox over a grid, and a picked record takes its place', () => {
    const box = tree(DS.RecordSearch({ word: 'customer', hint: 'Type a name' })).find((n) => n.type === 'input');
    assert.equal(box.props.role, 'combobox');
    assert.equal(box.props['aria-haspopup'], 'grid');
    assert.equal(box.props.placeholder, 'Type a name');
    assert.equal(DS.RecordSearch({ value: { text: 'SYN4702' } }).type, 'RecordSearchChosen');
  });
});
