// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type {
	HTMLAttributes,
	HTMLButtonAttributes,
	HTMLInputAttributes,
	HTMLLabelAttributes,
	HTMLSelectAttributes,
	HTMLTextareaAttributes
} from 'svelte/elements';
import { buttonControl, elementControl, fieldLabel, inputControl, type Invalid } from './index.js';

declare const inputRest: HTMLInputAttributes;
declare const buttonRest: HTMLButtonAttributes;
declare const labelRest: HTMLLabelAttributes;

// A component can hand over its own props and spread the result.
const input = inputControl(() => inputRest).props;
input satisfies HTMLInputAttributes;
input satisfies HTMLSelectAttributes;
input satisfies HTMLTextareaAttributes;
fieldLabel(() => labelRest).props satisfies HTMLLabelAttributes;

const select = buttonControl({ role: 'combobox', labelClick: 'focus' }, () => buttonRest).props;
select satisfies HTMLButtonAttributes;
void select['aria-required'];
// @ts-expect-error a button has no `required` attribute
void select.required;

const slider = elementControl({ role: 'slider', labelClick: 'focus' }, () => ({})).props;
slider satisfies HTMLAttributes<HTMLElement>;
void slider['aria-invalid'];
// @ts-expect-error ARIA does not allow aria-required on a slider
void slider['aria-required'];
// @ts-expect-error `disabled` does nothing on a div
void slider.disabled;

const group = elementControl({ role: 'group', labelClick: 'focus' }, () => ({})).props;
// @ts-expect-error ARIA does not allow aria-invalid on a group
void group['aria-invalid'];

// @ts-expect-error what a click on the label does must be stated
buttonControl({ role: 'switch' }, () => buttonRest);
// @ts-expect-error a slider cannot be a button
buttonControl({ role: 'slider', labelClick: 'focus' }, () => buttonRest);
// @ts-expect-error not a role a control can have
elementControl({ role: 'dialog', labelClick: 'focus' }, () => ({}));

const issue: { readonly message: string; readonly path?: readonly PropertyKey[] } = { message: '' };
[issue] satisfies Invalid;
['Too short', undefined] satisfies Invalid;
// @ts-expect-error a bare string could mean a message or a flag; put it in a list
'Too short' satisfies Invalid;
