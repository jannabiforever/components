<!-- Written by ui/tests/data-table.rules.spec.ts, which says how. Do not edit. -->

# Data table

Rows are filtered, then sorted, then cut into pages.

## A press on a header

Only one column sorts at a time. `none` is the order of the data.

| `sortCycle` | From `none`, or another column | From `asc` | From `desc` |
| --- | --- | --- | --- |
| asc, desc | asc | desc | asc |
| desc, asc | desc | desc | asc |
| asc, desc, none | asc | desc | none |
| desc, asc, none | desc | none | asc |

## Rows without a value

`null`, `undefined`, `''`, `NaN` and an invalid date are empty. The data here is b, (empty), a. Rows that compare as equal keep the order of the data, in both directions.

| `emptyValues` | `asc` | `desc` |
| --- | --- | --- |
| first | (empty), a, b | (empty), b, a |
| last | a, b, (empty) | b, a, (empty) |

## Select all

`selectAll` decides which rows it is about: `page` is the rows on this page, `filtered` is every row that passes the filters. Pressing it selects them, or unselects them if all are selected. No other row changes.

| Of these rows, selected are | It shows |
| --- | --- |
| none | none |
| a part | some |
| every one | all |
| there are no rows | none |

## What else changes

| When | Choice | Then |
| --- | --- | --- |
| A filter is set | `afterFilter: first-page` | Page 1 |
| A filter is set | `afterFilter: same-page` | The page stays, or is the last one if there are fewer |
| The sort is set | `afterSort: first-page` | Page 1 |
| The sort is set | `afterSort: same-page` | The page stays |
| A filter hides a selected row | `hiddenSelection: keep` | It stays selected and is counted |
| A filter hides a selected row | `hiddenSelection: drop` | It is unselected, also when it comes back |
| The page or sort changes | always | Selection stays |
| A selected row leaves the data | always | It is not counted, but is selected if it comes back |
| A column is hidden | always | Its sort and filter stay |
| The last visible column is hidden | always | Nothing |
