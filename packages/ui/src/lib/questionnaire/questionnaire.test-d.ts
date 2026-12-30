// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { defineQuestions, type QuestionnaireProps } from './index.js';

const questions = defineQuestions([
	{
		name: 'plan',
		type: 'single',
		title: 'Plan?',
		required: true,
		choices: [
			{ value: 'free', label: 'Free' },
			{ value: 'pro', label: 'Pro' }
		]
	},
	{ name: 'notes', type: 'text', title: 'Notes?', text: { label: 'Notes' } }
]);

/** Stands in for the component, which infers its types the same way. */
declare function use<
	Qs extends readonly [(typeof questions)[0], (typeof questions)[1]],
	Off extends Qs[number]['name'] = never
>(props: QuestionnaireProps<Qs, Off>): void;

use({ questions, onsubmit: (_, answers) => answers.plan.toUpperCase() });
use({
	questions,
	disabled: Math.random() > 0.5 ? [] : ['plan'],
	// @ts-expect-error a question that can be disabled may have no answer
	onsubmit: (_, answers) => answers.plan.toUpperCase()
});
// @ts-expect-error not a question
use({ questions, active: 'colour' });
// @ts-expect-error not a question
use({ questions, disabled: ['colour'] });
// @ts-expect-error not a question
use({ questions, errors: { colour: 'Wrong' } });
// @ts-expect-error a required question cannot be skipped
use({ questions, replies: { plan: { status: 'skipped' } } });
// @ts-expect-error the questionnaire renders everything inside
use({ questions, children: () => {} });
