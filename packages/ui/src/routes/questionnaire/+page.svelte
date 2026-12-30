<script lang="ts">
	import { defineQuestions, Questionnaire, type Replies } from '#lib/questionnaire/index.js';

	const project = defineQuestions([
		{
			name: 'runtime',
			type: 'single',
			title: 'Where will it run?',
			description: 'You can change this later.',
			required: true,
			choices: [
				{ value: 'node', label: 'Node.js', description: 'A server of your own' },
				{ value: 'mainframe', label: 'Mainframe', description: 'Sold out', disabled: true },
				{ value: 'edge', label: 'Edge', description: 'Close to every visitor' }
			],
			text: { label: 'Somewhere else', placeholder: 'A toaster' }
		},
		{
			name: 'tools',
			type: 'multiple',
			title: 'Which tools do you want?',
			choices: [
				{ value: 'database', label: 'Database' },
				{ value: 'tests', label: 'Tests' }
			],
			text: { label: 'Another tool', choices: 'keep' }
		},
		{
			name: 'database',
			type: 'single',
			title: 'Which database?',
			required: true,
			choices: [
				{ value: 'postgres', label: 'Postgres' },
				{ value: 'sqlite', label: 'SQLite' }
			]
		},
		{ name: 'notes', type: 'text', title: 'Anything else?', text: { label: 'Your notes' } }
	]);

	let replies = $state<Replies<typeof project>>({});
	let active = $state<(typeof project)[number]['name']>();
	let sent = $state('');
	let entries = $state('');
	let serverError = $state('');
	const wantsDatabase = $derived(replies.tools?.value?.includes('database') ?? false);

	const saved = defineQuestions([
		{
			name: 'pace',
			type: 'single',
			title: 'كيف كانت السرعة؟',
			choices: [
				{ value: 'slow', label: 'بطيئة' },
				{ value: 'good', label: 'مناسبة' }
			]
		},
		{
			name: 'topics',
			type: 'multiple',
			title: 'ما الذي أعجبك؟',
			choices: [
				{ value: 'talks', label: 'العروض' },
				{ value: 'people', label: 'الناس' }
			],
			text: { label: 'شيء آخر', choices: 'clear' }
		}
	]);
	let off = $state(false);
</script>

<h1>Questionnaire</h1>

<Questionnaire
	aria-label="Project"
	class="demo"
	questions={project}
	bind:active
	bind:replies
	disabled={wantsDatabase ? [] : ['database']}
	shortcuts="letters"
	errors={{ runtime: serverError }}
	onsubmit={(event, answers) => {
		event.preventDefault();
		if (typeof answers.runtime === 'object' && answers.runtime.text === 'moon') {
			serverError = 'We do not deliver there.';
			active = 'runtime';
			return;
		}
		serverError = '';
		sent = JSON.stringify(answers);
		entries = JSON.stringify([...new FormData(event.currentTarget as HTMLFormElement)]);
	}}
/>
<p>Sent: <output data-testid="answers">{sent}</output></p>
<p>Form data: <output data-testid="entries">{entries}</output></p>

<h2>Right to left, saved replies, number keys, Skip keeps the answer</h2>
<div dir="rtl" lang="ar">
	<Questionnaire
		aria-label="Feedback"
		class="demo"
		id="feedback"
		questions={saved}
		active="topics"
		replies={{
			pace: { status: 'answered', value: 'good' },
			topics: { status: 'answered', value: ['talks'] }
		}}
		disabled={off ? ['topics'] : []}
		shortcuts="numbers"
		skippedAnswer="keep"
		labels={{
			progress: (current, total) => `السؤال ${current} من ${total}`,
			previous: 'السابق',
			skip: 'تخطٍّ',
			next: 'التالي',
			submit: 'إرسال',
			skipped: 'تم التخطي',
			required: 'أجب عن هذا السؤال للمتابعة.',
			unanswered: 'أجب عن هذا السؤال أو تخطَّه.'
		}}
		onsubmit={(event) => event.preventDefault()}
	/>
</div>
<p>
	<button type="reset" form="feedback">Reset</button>
	<label><input type="checkbox" bind:checked={off} /> Disable topics</label>
</p>

<style>
	:global(.demo) {
		max-inline-size: 28rem;
	}
	h2 {
		margin-block-start: calc(var(--ui-space) * 12);
	}
</style>
