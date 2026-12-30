<!-- Written by tests/open-delay.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Opening on hover and focus

Used by every component that opens on hover. The code is in `src/lib/open-delay`.

```mermaid
stateDiagram-v2
    [*] --> closed
    closed --> waitingtoopen: point
    closed --> open: pointwarm
    closed --> open: now
    waitingtoopen --> open: now
    waitingtoopen --> closed: release
    waitingtoopen --> open: timeup
    waitingtoopen --> closed: dismiss
    open --> waitingtoclose: release
    open --> closed: dismiss
    waitingtoclose --> open: point
    waitingtoclose --> open: pointwarm
    waitingtoclose --> open: now
    waitingtoclose --> closed: timeup
    waitingtoclose --> closed: dismiss
```

| State | Signal | Next state | Runs |
| --- | --- | --- | --- |
| closed | point | waitingtoopen |  |
| closed | pointwarm | open | `open` |
| closed | now | open | `open` |
| waitingtoopen | now | open | `open` |
| waitingtoopen | release | closed |  |
| waitingtoopen | timeup | open | `open` |
| waitingtoopen | dismiss | closed |  |
| open | release | waitingtoclose |  |
| open | dismiss | closed | `close` |
| waitingtoclose | point | open |  |
| waitingtoclose | pointwarm | open |  |
| waitingtoclose | now | open |  |
| waitingtoclose | timeup | closed | `close` |
| waitingtoclose | dismiss | closed | `close` |

A signal that is not listed for a state is ignored in it.

| State | Meaning |
| --- | --- |
| closed | Not on the screen. |
| waitingtoopen | Not on the screen. `openDelay` is running. |
| open | On the screen. |
| waitingtoclose | On the screen. `closeDelay` is running. |

| Signal | Meaning |
| --- | --- |
| point | A mouse or pen came onto the trigger or the popup. Never a touch. |
| pointwarm | The same on a trigger, while one in its group is open or closed less than `skipDelayFor` ago. |
| now | Focus that the browser shows arrived on the trigger or in the popup, or the app called `open()`. |
| release | The pointer or focus left, and neither is on the trigger or the popup any more. |
| timeup | The delay of the state is over. Leaving the state stops its delay. |
| dismiss | Escape, another one in the group opened, the trigger was removed, or the app called `close()`. |

After `dismiss`, a pointer or focus that is still there no longer counts. It has to leave and come back.

A key pressed after a mouse click can make the browser show focus that was already there. That does not open it. Neither does focus that a dialog or popover gives back as it closes.

## Escape

| On the screen | One Escape closes |
| --- | --- |
| One of these | It, and no dialog or popover around it |
| Several of these | The one that opened last |
| One, under a modal dialog that opened later | That dialog, and it as well |
| None, but one is waiting to open | Whatever Escape would close without it |
