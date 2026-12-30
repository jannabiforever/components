<!-- Written by tests/questionnaire.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Questionnaire

The code is in `src/lib/questionnaire`.

## Status of a question

| Status | When |
| --- | --- |
| unanswered | Nothing was chosen or written, or only spaces. |
| answered | There is a choice that is not disabled, or text. |
| skipped | A person pressed Skip. Only for a question that is not required. |

What an answer does. The choices are a and b, and "mine" is written text.

| Question | Before | Chooses b | Writes "mine" | Empties the text |
| --- | --- | --- | --- | --- |
| single | unanswered | answered: b | answered: "mine" | unanswered |
| single | answered: a | answered: b | answered: "mine" | answered: a |
| single | answered: b | answered: b | answered: "mine" | answered: b |
| single | answered: "mine" | answered: b | answered: "mine" | unanswered |
| single | skipped | answered: b | answered: "mine" | unanswered |
| multiple, `text.choices: 'keep'` | unanswered | answered: b | answered: "mine" | unanswered |
| multiple, `text.choices: 'keep'` | answered: a | answered: a + b | answered: a + "mine" | answered: a |
| multiple, `text.choices: 'keep'` | answered: b | unanswered | answered: b + "mine" | answered: b |
| multiple, `text.choices: 'keep'` | answered: "mine" | answered: b + "mine" | answered: "mine" | unanswered |
| multiple, `text.choices: 'keep'` | skipped | answered: b | answered: "mine" | unanswered |
| multiple, `text.choices: 'clear'` | unanswered | answered: b | answered: "mine" | unanswered |
| multiple, `text.choices: 'clear'` | answered: a | answered: a + b | answered: "mine" | answered: a |
| multiple, `text.choices: 'clear'` | answered: b | unanswered | answered: "mine" | answered: b |
| multiple, `text.choices: 'clear'` | answered: "mine" | answered: b | answered: "mine" | unanswered |
| multiple, `text.choices: 'clear'` | skipped | answered: b | answered: "mine" | unanswered |

Choosing or writing always answers a skipped question. There is no choice for this.

## Skip

On a single question that is answered with a:

| `skippedAnswer` | After Skip | Then chooses a | Skip on a required question |
| --- | --- | --- | --- |
| `clear` | skipped | answered: a | answered: a |
| `keep` | skipped, still showing a | answered: a | answered: a |

A skipped answer is never sent, also when it still shows.

## Moving

With three questions. Question 1 is unanswered while another one is on screen, and the rest are answered.

| On screen | Its status | `previous` | `next` | `forward-if-done` | `submit` |
| --- | --- | --- | --- | --- | --- |
| 1 | unanswered | stays | shows the error of 1 | stays | shows the error of 1 |
| 1 | answered | stays | goes to 2 | goes to 2 | submits |
| 1 | skipped | stays | goes to 2 | goes to 2 | submits |
| 2 | unanswered | goes to 1 | shows the error of 2 | stays | shows the error of 1 |
| 2 | answered | goes to 1 | goes to 3 | goes to 3 | shows the error of 1 |
| 2 | skipped | goes to 1 | goes to 3 | goes to 3 | shows the error of 1 |
| 3 | unanswered | goes to 2 | shows the error of 3 | stays | shows the error of 1 |
| 3 | answered | goes to 2 | submits | stays | shows the error of 1 |
| 3 | skipped | goes to 2 | submits | stays | shows the error of 1 |

| Signal | From |
| --- | --- |
| `previous` | Previous, or the arrow key back |
| `next` | Next, Enter on an answer, or Control or Command and Enter |
| `forward-if-done` | The arrow key forward, or after Skip |
| `submit` | The form is submitted |

After moving, focus is on the question. With an error, it is on the first answer that is not disabled.

## Keys

In left-to-right text. In right-to-left text the two arrow keys swap.

| Focus on | Enter | Control or Command + Enter | Left | Right | Shortcut |
| --- | --- | --- | --- | --- | --- |
| a radio, chosen | `next` | `next` | the browser decides | the browser decides | chooses that answer, and stays |
| a radio, not chosen | nothing | `next` | the browser decides | the browser decides | chooses that answer, and stays |
| a checkbox, chosen | `next` | `next` | `previous` | `forward-if-done` | chooses that answer, and stays |
| a checkbox, not chosen | nothing | `next` | `previous` | `forward-if-done` | chooses that answer, and stays |
| a text input with text | `next` | `next` | the browser decides | the browser decides | the browser decides |
| a text input, empty | nothing | `next` | the browser decides | the browser decides | the browser decides |
| a button or the question | the browser decides | `next` | `previous` | `forward-if-done` | chooses that answer, and stays |

Every other key, and every other modifier, is left to the browser.

## Disabled questions

A disabled question is not counted, checked or sent. If it is the one on screen, of three:

| `activeDisabled` | 2 is disabled | 1 is disabled | 3 is disabled | All are disabled |
| --- | --- | --- | --- | --- |
| `next` | 3 | 2 | 2 | none |
| `previous` | 1 | 2 | 2 | none |
