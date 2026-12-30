<!-- Written by tests/direction.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Reading direction

The code is in `src/lib/direction`.

| Direction | `start` is | `end` is | ArrowLeft points to | ArrowRight points to |
| --- | --- | --- | --- | --- |
| `ltr` | left | right | start | end |
| `rtl` | right | left | end | start |

## Which direction applies

| Situation | `useDirection()` | `directionOf(element)` |
| --- | --- | --- |
| Inside a `DirectionProvider` | the nearest one | the same |
| No provider | `ltr` | what the browser applies |
| A `dir` attribute or CSS `direction` of your own | does not see it | sees it |
| `dir="auto"` | does not see it | what the browser picked from the text |
| On the server | works | needs an element, so browser only |
