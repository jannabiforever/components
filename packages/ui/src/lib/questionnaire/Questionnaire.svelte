<script lang="ts" generics="Qs extends Questions, Off extends QuestionName<Qs> = never">
	import {
		createQuestionnaire,
		type QuestionName,
		type Questions
	} from '@jannabiforever/headless-ui/questionnaire';
	import { Button } from '../button/index.js';
	import type { QuestionnaireLabels, QuestionnaireProps } from './types.js';

	let {
		questions,
		disabled = [],
		active = $bindable(),
		replies = $bindable({}),
		onsubmit,
		shortcuts,
		errors,
		skippedAnswer = 'clear',
		activeDisabled = 'next',
		labels,
		class: className,
		...rest
	}: QuestionnaireProps<Qs, Off> = $props();

	const uid = $props.id();
	const words: QuestionnaireLabels = $derived({
		progress: (current, total) => `Question ${current} of ${total}`,
		previous: 'Previous',
		skip: 'Skip',
		next: 'Next',
		submit: 'Submit',
		skipped: 'Skipped',
		required: 'Answer this question to go on.',
		unanswered: 'Answer or skip this question to go on.',
		...labels
	});

	const quiz = createQuestionnaire<Qs, Off>(() => ({
		uid,
		questions,
		disabled,
		active,
		onactivechange: (next) => (active = next),
		replies,
		onreplieschange: (next) => (replies = next),
		shortcuts,
		errors,
		skippedAnswer,
		activeDisabled,
		requiredMessage: words.required,
		unansweredMessage: words.unanswered,
		onsubmit
	}));
	const question = $derived(quiz.question);
	const progress = $derived(words.progress(quiz.current, quiz.total));
</script>

<form {...rest} class={['questionnaire', className]} {@attach quiz.form}>
	{#if question}
		<div class="top">
			<span
				role="progressbar"
				aria-label={progress}
				aria-valuemin={0}
				aria-valuemax={quiz.total}
				aria-valuenow={quiz.current}
				aria-valuetext={progress}>{progress}</span
			>
			<span role="status">{quiz.status === 'skipped' ? words.skipped : ''}</span>
		</div>
		{#key question.name}
			<fieldset {...quiz.fieldset}>
				<legend id={quiz.titleId}>{question.title}</legend>
				{#if question.description}
					<p id={quiz.descriptionId} class="muted">{question.description}</p>
				{/if}
				<div class="answers">
					{#each quiz.choices as choice (choice.value)}
						<label class="choice">
							<input {...choice.input} />
							<span class="words">
								<span id={choice.labelId}>{choice.label}</span>
								{#if choice.description}
									<span id={choice.descriptionId} class="muted">{choice.description}</span>
								{/if}
							</span>
							{#if choice.shortcut}<kbd aria-hidden="true">{choice.shortcut}</kbd>{/if}
						</label>
					{/each}
					{#if question.text}
						<label class="text">
							<!-- The input has the same words as its name. -->
							{#if question.choices}<span aria-hidden="true">{question.text.label}</span>{/if}
							<input {...quiz.text} />
						</label>
					{/if}
				</div>
				{#if quiz.error}<p id={quiz.errorId} class="error">{quiz.error}</p>{/if}
			</fieldset>
		{/key}
	{/if}
	<div class="actions">
		{#if quiz.shows.previous}
			<Button variant="outline" onpress={quiz.previous}>{words.previous}</Button>
		{/if}
		<span class="space"></span>
		{#if quiz.shows.skip}
			<Button variant="ghost" onpress={quiz.skip}>{words.skip}</Button>
		{/if}
		{#if quiz.shows.next}
			<Button aria-keyshortcuts="Control+Enter Meta+Enter" onpress={quiz.next}>{words.next}</Button>
		{:else}
			<Button type="submit" aria-keyshortcuts="Control+Enter Meta+Enter">{words.submit}</Button>
		{/if}
	</div>
</form>

<style>
	.questionnaire {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 4);
		font-size: var(--ui-text-sm);
		line-height: 1.5;
	}
	.top {
		display: flex;
		justify-content: space-between;
		gap: calc(var(--ui-space) * 2);
		color: var(--ui-muted-foreground);
		font-variant-numeric: tabular-nums;
	}

	fieldset {
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-sm);
	}
	fieldset:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 6px;
	}
	legend {
		padding: 0;
		font-size: var(--ui-text-lg);
		font-weight: 600;
		line-height: 1.4;
		text-wrap: balance;
	}
	p {
		margin: 0;
	}
	.muted {
		color: var(--ui-muted-foreground);
	}
	legend + p {
		margin-block-start: var(--ui-space);
	}
	.error {
		margin-block-start: calc(var(--ui-space) * 3);
		color: var(--ui-destructive);
	}

	.answers {
		display: grid;
		gap: calc(var(--ui-space) * 2);
		margin-block-start: calc(var(--ui-space) * 4);
	}
	.choice {
		display: flex;
		align-items: flex-start;
		gap: calc(var(--ui-space) * 3);
		padding: calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		transition:
			border-color var(--ui-duration) var(--ui-ease),
			background-color var(--ui-duration) var(--ui-ease);
	}
	fieldset:has(.error) .choice {
		border-color: var(--ui-destructive);
	}
	.choice:has(input:checked) {
		border-color: var(--ui-primary);
		background: var(--ui-accent);
	}
	.choice:has(input:focus-visible) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.choice:has(input:disabled) {
		opacity: 0.5;
	}
	@media (hover: hover) {
		.choice:hover:not(:has(input:disabled)) {
			background: var(--ui-accent);
		}
	}
	.choice input {
		flex: none;
		inline-size: 1rem;
		block-size: 1rem;
		/* In the middle of the first line. */
		margin: calc((1lh - 1rem) / 2) 0;
		accent-color: var(--ui-primary);
		/* The whole row shows it. */
		outline: none;
	}
	.words {
		display: grid;
		flex: 1;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.words > :first-child {
		font-weight: 500;
	}
	kbd {
		flex: none;
		min-inline-size: 1lh;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-sm);
		background: var(--ui-background);
		color: var(--ui-muted-foreground);
		font-family: inherit;
		font-size: var(--ui-text-xs);
		text-align: center;
	}

	.text {
		display: grid;
		gap: var(--ui-space);
		font-weight: 500;
	}
	.text input {
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: var(--ui-control-md);
		margin: 0;
		padding: 0 calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: transparent;
		color: inherit;
		font: inherit;
		font-weight: 400;
		/* iOS zooms the page when focusing text smaller than 1rem. */
		font-size: var(--ui-text-md);
	}
	@media (min-width: 48rem) {
		.text input {
			font-size: var(--ui-text-sm);
		}
	}
	.text input::placeholder {
		color: var(--ui-muted-foreground);
		opacity: 1;
	}
	.text input:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.text input[aria-invalid='true'] {
		border-color: var(--ui-destructive);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 2);
	}
	.space {
		flex: 1;
	}
</style>
