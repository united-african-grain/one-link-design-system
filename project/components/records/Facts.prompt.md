Use `Facts` wherever a record shows labels with their values. Never lay out a label and value list by hand: the gap, the type and the blank line come from here.

```jsx
<Facts items={[{ label: 'Destination', value: 'Zimbabwe' }, { label: 'Export permit', value: 'EP-0093' }, { label: 'Note', value: 'Deliver before noon.', wide: true }]} />
<Facts min={140} items={[{ label: 'Loaded', value: '34.20 MT' }, { label: 'Offloaded', value: '34.02 MT' }]} />
<Facts stack items={[{ label: 'Driver', value: 'M. Banda' }, { label: 'Truck', value: 'BAE 4471 ZM' }]} />
```

`RecordHighlights` opens the record with its key fields; `Facts` carries the rest, inside the sections under it. For a figure with its label on one line and the value at the right edge, use `SummaryList`.
