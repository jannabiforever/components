<!-- Written by packages/ui/tests/avatar-rules.spec.ts. Run that instead of editing. -->

# Avatar rules

```mermaid
stateDiagram-v2
    [*] --> loading: src
    [*] --> empty: no src
    loading --> loaded: load
    loading --> failed: error
    loaded --> failed: error
    failed --> loaded: load
```

A new `src` starts over from the top, whatever the state. New data with the same `src` does not.

| State | Shows | On `load` | On `error` |
| --- | --- | --- | --- |
| empty | fallback | ignored | ignored |
| loading | fallback, with the image painting over it | loaded | failed |
| loaded | image | ignored | failed |
| failed | fallback | loaded | ignored |

## What the browser does on its own

| Browser | Avatar |
| --- | --- |
| Loads a server-rendered image before the page's code runs, so its `load` or `error` is missed. | Asks the image for its result when it attaches. |
| Keeps showing the previous image while a new `src` loads, which can be another person. | Needs a new `<img>` for each `src`, with `{#key}`. |
| Reports an error for `src=""`. | Treats it as no `src`, and makes no `<img>`. |
| Loads again when `srcset` picks another file. | Lets `loaded` and `failed` change into each other. |
