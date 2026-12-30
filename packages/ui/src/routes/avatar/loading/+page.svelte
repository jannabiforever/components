<script lang="ts">
	// Used by the tests, which decide what /avatar-test/ serves.
	import { Avatar } from '#lib/avatar/index.js';

	let person = $state.raw({ src: '/avatar-test/a.svg' as string | null, alt: 'Ada' });
</script>

<h1>Avatar loading</h1>

<Avatar {...person} fallback="AL" data-testid="avatar" />

<button onclick={() => (person = { ...person })}>Same src again</button>
<button onclick={() => (person = { ...person, src: '/avatar-test/b.svg' })}>Other src</button>
<button onclick={() => (person = { ...person, src: '/avatar-test/missing.svg' })}>
	Missing src
</button>
<button onclick={() => (person = { ...person, src: '' })}>Empty src</button>
<button onclick={() => (person = { ...person, src: null })}>No src</button>
<button onclick={() => (person = { ...person, alt: '' })}>Decorative</button>
