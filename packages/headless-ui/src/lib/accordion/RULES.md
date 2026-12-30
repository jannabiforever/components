<!-- Written by tests/accordion-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Accordion rules

What a signal on item A does to the open items. B stands for any other item.

## single

At most one item is open.

| Open | Signal on A | Open after |
| --- | --- | --- |
| none | `user:press` | A |
| none | `browser:reveal` | A |
| A | `user:press` | none |
| A | `browser:reveal` | ignored |
| B | `user:press` | A |
| B | `browser:reveal` | A |

## singleRequired

Exactly one item is always open.

| Open | Signal on A | Open after |
| --- | --- | --- |
| A | `user:press` | ignored |
| A | `browser:reveal` | ignored |
| B | `user:press` | A |
| B | `browser:reveal` | A |

## multiple

Any number of items can be open.

| Open | Signal on A | Open after |
| --- | --- | --- |
| none | `user:press` | A |
| none | `browser:reveal` | A |
| A | `user:press` | none |
| A | `browser:reveal` | ignored |
| B | `user:press` | B, A |
| B | `browser:reveal` | B, A |
| A, B | `user:press` | B |
| A, B | `browser:reveal` | ignored |

## Who changes it

| Who | Cause | When |
| --- | --- | --- |
| User | `user:press` | The trigger was clicked, tapped, or pressed with Enter, Space or a screen reader. |
| Browser | `browser:reveal` | Find in page, or a link to an element inside, reached a closed item. Browsers without `hidden="until-found"` never do this. |
| App | | It assigned `value`. Any item can open or close, also a disabled one, and `onvaluechange` does not run. |

A disabled item ignores every signal, and the browser does not search it while it is closed.

## Left to the browser

- Tab goes through every trigger. Arrow keys do nothing.
- If an item closes while focus is inside it, the focus is lost. Pressing its trigger avoids this in browsers that focus a clicked button, which Safari does not.
