A date, a month, a time, or a date and time. One calendar for all four, so a day is picked the same way on every screen.

```jsx
<Field label="Date paid" required><DateInput required max={today} value={day} onChange={setDay} /></Field>
<Field label="Month"><DateInput kind="month" value={month} onChange={setMonth} /></Field>
```

- The field is still typed into, and its value is the browser's own (`2026-12-26`). Only the panel is ours.
- Monday first. Today is Lusaka's today, ringed; the chosen day is filled.
- Pressing the month over the days shows the year's twelve months, for a date far from today.
- Days outside `min` and `max` are shown and cannot be pressed. Clear is left out when the field is required.
- A touch screen keeps the phone's own picker.
