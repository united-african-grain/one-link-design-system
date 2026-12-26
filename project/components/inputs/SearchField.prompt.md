Global search field for the header (max 400px).

```jsx
<SearchField value={q} onChange={e => setQ(e.target.value)} />
```

Drawn as `Input`: white, 1px border, 36px. A field is never a grey fill in a signed-in page; grey means it cannot be changed.
