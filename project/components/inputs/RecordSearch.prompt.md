Use `RecordSearch` wherever a person picks a record (a customer, contract line, truck, loading order). A `Select` stays right for a short fixed list, such as Collected or Delivered.

```jsx
<Field label="Customer">
  <RecordSearch word="customer" hint="Type a name" value={customer} search={findCustomers} read={readCustomer} onPick={fillForm} onClear={clearCustomer} />
</Field>
```

- On click it offers the eight likeliest records. Typing narrows them, and the last results stay until the new ones land, with the spinner in the field.
- The hint is "Type a name", "Type a number or name" or "Type a plate". No other wording.
- A row has a main line and a detail line. The part that matched is bold. A quantity is never marked, because it is never searched.
- `Open` shows the record in the side sheet over the form, with "Choose this one" and "Open full page". Ctrl or Cmd click opens a browser tab. A row without a page for this login has no Open and can still be picked.
- A picked record is a link with an x. The form clears what depends on it when the x is pressed.
- Nothing found: "No customer matches 'lakeveiw'.", with the record's own word. For names, the nearest follow under "Closest names".
- A failed search says "Search is not working. Try again." with Try again, and whatever was chosen stays.
- Keys: up and down move, Enter picks, right goes to the row's Open, Esc closes the sheet first and then the list. A screen reader hears the number of results and the row in focus.
- At 390 px the list takes the field's full width and the sheet takes the screen.
- Never put a price, terms or a stored id in a line, and never say more records match when this login may not see them.

`RecordSearchList`, `RecordSearchChosen` and `RecordSearchSheet` are the parts, for an artboard. The web app's twin is `ol-record-search`, which draws the list in the browser's top layer, so a window never cuts it off.
