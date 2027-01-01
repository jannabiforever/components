<!-- Written by tests/rules.spec.ts. Run `pnpm rules` instead of editing. -->

# What `effectPress` does

The code is in `src/lib/rules.ts`. `→` names the new state. Without it, the state stays. `-` cannot happen.

|  | `idle` | `pending` | `destroyed` |
| --- | --- | --- | --- |
| `user:press-ignore` | runs the Effect → pending | drops the press, and stops its native action if the running press did | does nothing |
| `user:press-restart` | runs the Effect → pending | interrupts what runs, and runs the Effect without waiting for its cleanup | does nothing |
| `app:cancel` | does nothing | interrupts what runs | interrupts what runs |
| `effect:finished` | - | does nothing → idle | does nothing |
| `app:destroyed` | does nothing → destroyed | interrupts what runs → destroyed | - |

| State | |
| --- | --- |
| `idle` | Nothing is running. |
| `pending` | At least one Effect has not finished. Its cleanup counts as running. |
| `destroyed` | The component is gone. |

| Signal | When |
| --- | --- |
| `user:press-ignore` | A press, with `whilePending: 'ignore'`. |
| `user:press-restart` | A press, with `whilePending: 'restart'`. |
| `app:cancel` | The app called `cancel()`. |
| `effect:finished` | The last Effect finished, failed or was interrupted, and its cleanup is done. |
| `app:destroyed` | The component that called `effectPress` was destroyed. |

- `pending` is true until every Effect has finished, also after the component is gone.
- An Effect made with `Effect.uninterruptible` runs to its end whatever interrupts it.
- A defect goes to `reportError`. An interruption is not an error.
