// Facts: a record's labels and values, one gap and one type style on every screen. The twin of the web app's dl[olFacts].
//   npm test
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const src = readFileSync(new URL('../project/components/records/Facts.jsx', import.meta.url), 'utf8').replace(/^import[^\n]*$/gm, '').replace(/^export\s+/gm, '');
const code = transformSync(src, { loader: 'jsx', jsx: 'transform' }).code;
const React = { createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat() }) };
const Facts = Function('React', 'textStyle', `${code}\nreturn Facts;`)(React, (variant, o = {}) => ({ font: variant, tone: o.tone }));

describe('Facts', () => {
  test('is a real description list: each label is a dt with its dd, in the order given', () => {
    const el = Facts({ items: [{ label: 'Driver', value: 'M. Banda' }, { label: 'Truck', value: 'BAE 4471 ZM' }] });
    assert.equal(el.type, 'dl');
    assert.deepEqual(el.children.map((d) => d.children.map((c) => [c.type, c.children[0]])), [[['dt', 'Driver'], ['dd', 'M. Banda']], [['dt', 'Truck'], ['dd', 'BAE 4471 ZM']]]);
  });
  test('a blank value keeps its line and gets no word of its own (UX-09)', () => {
    const dd = Facts({ items: [{ label: 'Driver phone' }] }).children[0].children[1];
    assert.equal(dd.props.style.minHeight, 20);
    assert.equal(dd.children[0], undefined);
  });
  test('columns never get wider than the screen; stack is one column; wide takes the row', () => {
    assert.equal(Facts({ min: 140 }).props.style.gridTemplateColumns, 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))');
    assert.equal(Facts({ stack: true }).props.style.gridTemplateColumns, 'minmax(0, 1fr)');
    assert.equal(Facts({ items: [{ label: 'Note', value: 'x', wide: true }] }).children[0].props.style.gridColumn, '1 / -1');
  });
});
