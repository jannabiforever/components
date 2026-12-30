<!-- Written by tests/list-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# List rules

Shared by everything that offers options. An option is *active* when keys act on it, and *chosen* when it is part of the value.

## Moving

Where the active option goes in A, B, C, D, with B disabled.

| Move | Key, focus on the list | Key, focus in a text field | stop: none | stop: A | stop: C | stop: D | wrap: none | wrap: A | wrap: C | wrap: D |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| next | ArrowDown | ArrowDown | A | C | D | D | A | C | D | A |
| previous | ArrowUp | ArrowUp | D | A | A | C | D | D | A | C |
| first | Home | stays with the text | A | A | A | A | A | A | A | A |
| last | End | stays with the text | D | D | D | D | D | D | D | D |
| pagenext | PageDown | PageDown | D | D | D | D | D | D | D | D |
| pageprevious | PageUp | PageUp | D | A | A | A | D | A | A | A |

`stop` and `wrap` say what happens at the ends. There is no default. A page is 10 options and never wraps.

## Typing

Only with focus on the list. Letters less than 1000 ms apart make one search. The options are Apple, Apricot, Banana, 한라봉, 허니듀, Éclair.

| Active | Typed | Becomes active |
| --- | --- | --- |
| none | a | Apple |
| Apple | a | Apricot |
| Apricot | a | Apple |
| Apple | aa | Apricot |
| Apple | ap | Apple |
| Apple | apr | Apricot |
| Apple | x | stays |
| none | ㅎ | 한라봉 |
| none | ㅎㅓ | 허니듀 |
| none | e | Éclair |

Space is a letter in the middle of a search, and chooses otherwise.

## Choosing

| Kind | Value | Choose | New value |
| --- | --- | --- | --- |
| one, again: `keep` | A | A | A |
| one, again: `keep` | A | C | C |
| one, again: `clear` | A | A | none |
| one, again: `clear` | A | C | C |
| many | A, D | A | D |
| many | A, D | C | A, D, C |

## What the browser would do on its own

| Browser | Here |
| --- | --- |
| Pressing an option moves focus to it, or to the page. | Focus stays on the element that handles the keys. |
| Arrow keys, Home, End and Space scroll the page. | They act on the list. |
| `scrollIntoView` also scrolls the page. | Only the list scrolls to the active option. |
| WebKit reports a move by 0 pixels when the list scrolls under a still pointer. | The option under it does not become active. |
| Enter and arrow keys reach the page while Korean or Japanese text is being composed. | They are left to the input method. |
