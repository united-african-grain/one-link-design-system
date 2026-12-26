Headline KPI with delta and derivation. Every figure is derived. Show the derivation line under headline figures.

```jsx
<Figure label="Your position right now" value="K125M" size="display-4" derivation="physical K80M · in-transit K45M"
  derivationRows={[{label:'Physical stock',value:'K80M'},{label:'In transit',value:'K45M'},{label:'Position',value:'K125M',total:true}]} />
<Figure label="Blended margin" value="K11.8M" delta="9.4%" />
```
