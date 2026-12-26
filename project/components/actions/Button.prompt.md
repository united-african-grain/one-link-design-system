Standard button in 7 variants and 4 sizes. Any button that starts work shows `loading` until the work lands.

```jsx
<Button variant="brand" icon="plus">New trade</Button>
<Button variant="primary" size="large" loading>Approve</Button>
<Button variant="outline" size="xsmall">Review</Button>
<Button variant="critical-ghost">Decline</Button>
```

Hover mixes 10% white into filled buttons and 5% black into light fills; press scales to 0.97; keyboard focus (not pointer focus) is a 4px ring at 25%; press also responds to touch and Space/Enter. Disabled = grouped-light fill, tertiary label.

A small button has the field's corner (`--radius-control`, 10px) so it lines up with the fields beside it. The signed-out pages and the top bar set that value to `--radius-max` and keep their pills.
