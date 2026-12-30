<!-- Written by tests/collapsible-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Collapsible rules

| State | Signal | Next state | Next state if disabled |
| --- | --- | --- | --- |
| closed | `user:press` | open | ignored |
| closed | `browser:reveal` | open | ignored |
| open | `user:press` | closed | ignored |
| open | `browser:reveal` | ignored | ignored |

## Who changes it

| Who | Cause | When |
| --- | --- | --- |
| User | `user:press` | The trigger was clicked, tapped, or pressed with Enter, Space or a screen reader. |
| Browser | `browser:reveal` | Find in page, or a link to an element inside, reached the closed content. Browsers without `hidden="until-found"` never do this. |
| App | | It assigned `open`. This also works while disabled, and `onopenchange` does not run. |

While it is disabled and closed, the browser does not search the content.

## Left to the browser

- If it closes while focus is inside it, the focus is lost. Pressing the trigger avoids this in browsers that focus a clicked button, which Safari does not.
