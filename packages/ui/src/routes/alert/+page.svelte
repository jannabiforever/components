<script lang="ts">
	import { Alert, AlertDescription, AlertTitle } from '#lib/alert/index.js';

	let saved = $state(0);
	let failed = $state(false);
</script>

{#snippet info()}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
		<circle cx="12" cy="12" r="10" />
		<path d="M12 16v-4M12 8h.01" />
	</svg>
{/snippet}

<main>
	<h1>Alert</h1>

	<Alert announce="off" icon={info} data-testid="basic">
		<AlertTitle>Heads up!</AlertTitle>
		<AlertDescription>
			You can add components to your app. <a href="#basic">Read more</a>
		</AlertDescription>
	</Alert>

	<Alert announce="off" variant="destructive" icon={info} data-testid="destructive">
		<AlertTitle>Payment failed</AlertTitle>
		<AlertDescription>
			<p>Your card was declined.</p>
			<p>Check the number and try again.</p>
		</AlertDescription>
	</Alert>

	<Alert announce="off" icon={info} data-testid="action">
		<AlertTitle>Dark mode is available</AlertTitle>
		<AlertDescription>Turn it on in your profile settings.</AlertDescription>
		{#snippet action()}
			<button type="button">Enable</button>
		{/snippet}
	</Alert>

	<Alert announce="off" data-testid="plain">Only a line of text.</Alert>

	<div dir="rtl">
		<Alert announce="off" icon={info} data-testid="rtl">
			<AlertTitle>تنبيه</AlertTitle>
			<AlertDescription>يمكنك إضافة المكونات إلى تطبيقك.</AlertDescription>
			{#snippet action()}
				<button type="button">تفعيل</button>
			{/snippet}
		</Alert>
	</div>

	<h2>Announcements</h2>
	<p>
		<button type="button" onclick={() => saved++}>Save</button>
		<button type="button" onclick={() => (failed = !failed)}>Toggle error</button>
	</p>
	<Alert announce="polite" data-testid="polite">
		<AlertTitle>{saved === 0 ? 'Not saved yet' : `Saved ${saved} times`}</AlertTitle>
	</Alert>
	{#if failed}
		<Alert announce="assertive" variant="destructive" icon={info} data-testid="assertive">
			<AlertTitle>Connection lost</AlertTitle>
			{#snippet action()}
				<button type="button">Retry</button>
			{/snippet}
		</Alert>
	{/if}
</main>

<style>
	main {
		display: grid;
		gap: 1rem;
		max-inline-size: 32rem;
		margin-inline: auto;
		padding: 1rem;
	}
</style>
