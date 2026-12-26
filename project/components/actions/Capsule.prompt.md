Filter chip (pill, 32px). Use for periods, pipeline stages and filters with a chevron.

```jsx
<CapsuleGroup options={['Today','Week','Month','Quarter','Year','6 months']} value="Month" onChange={setPeriod} />
<Capsule count={18} selected>Contracted</Capsule>
<Capsule chevron>Season 2026</Capsule>
```

The row that switches which list is shown takes `line`: words over one line, the open view underlined. One per page. A sort, a filter or a choice in a form stays as pills.

```jsx
<CapsuleGroup line options={['All', 'Draft', 'Approved']} value="All" onChange={setView} />
```
