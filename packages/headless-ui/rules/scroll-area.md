<!-- Written by tests/scroll-area-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Scroll area

When a bar is on screen, for each `bars`. Each direction has its own bar and is looked at alone.

| `bars` | Content fits | Content scrolls | … and `pointer-inside` | … and `pointer-on-bar` | … and `scrolling` | … and `dragging` |
| --- | --- | --- | --- | --- | --- | --- |
| `always` | shown | shown | shown | shown | shown | shown |
| `auto` | hidden | shown | shown | shown | shown | shown |
| `hover` | hidden | hidden | shown | hidden | shown | shown |
| `scroll` | hidden | hidden | hidden | shown | shown | shown |

One reason is enough, and the bar goes when none is left.

| Reason | When |
| --- | --- |
| `pointer-inside` | The pointer is anywhere in the scroll area. |
| `pointer-on-bar` | The pointer is where the bar is. |
| `scrolling` | It scrolled less than 800 ms ago, by any means. |
| `dragging` | The thumb or track is held down. |

A bar that is always there shows no thumb while the content fits.
