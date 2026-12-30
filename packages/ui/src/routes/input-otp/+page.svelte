<script lang="ts">
	import { Field, FieldDescription, FieldError, FieldLabel } from '#lib/field/index.js';
	import { InputOtp } from '#lib/input-otp/index.js';

	let code = $state('');
	let completed = $state<string[]>([]);
	let wrong = $state('000000');
	let strict = $state('');
	let sent = $state('');
</script>

<h1>Input OTP</h1>

<form
	onsubmit={(event) => {
		event.preventDefault();
		sent = new URLSearchParams(
			[...new FormData(event.currentTarget)].map(([name, value]) => [name, String(value)])
		).toString();
	}}
>
	<Field required>
		<FieldLabel>Verification code</FieldLabel>
		<InputOtp
			groups={[3, 3]}
			name="code"
			bind:value={code}
			oncomplete={(full) => completed.push(full)}
		/>
		<FieldDescription>We sent it to your phone.</FieldDescription>
	</Field>
	<!-- Not an <output>: a form reset rewrites the text of those too. -->
	<p>
		Value: <span data-testid="value">{code}</span>. Completed:
		<span data-testid="completed">{completed.join(' ')}</span>
	</p>
	<div class="buttons">
		<button>Submit</button>
		<button type="reset">Reset</button>
		<button type="button" onclick={() => (code = '654321')}>Set 654321</button>
	</div>

	<Field>
		<FieldLabel>PIN</FieldLabel>
		<InputOtp groups={[4]} name="pin" value="12" />
	</Field>

	<Field>
		<FieldLabel>Invite code</FieldLabel>
		<InputOtp groups={[2, 2, 2]} allow="alphanumeric" autocomplete="off" class="mine" />
		<FieldDescription>Letters and digits.</FieldDescription>
	</Field>

	<Field invalid={wrong === '000000' ? ['This code has expired.'] : []}>
		<FieldLabel>Expired code</FieldLabel>
		<InputOtp groups={[6]} bind:value={wrong} />
		<FieldError />
	</Field>

	<Field disabled>
		<FieldLabel>Locked code</FieldLabel>
		<InputOtp groups={[3, 3]} name="locked" value="123456" />
	</Field>

	<Field>
		<FieldLabel>Cleared when full</FieldLabel>
		<InputOtp groups={[3]} allow="letters" bind:value={strict} oncomplete={() => (strict = '')} />
	</Field>
</form>
<div class="rtl" dir="rtl">
	<Field>
		<FieldLabel>رمز التحقق</FieldLabel>
		<InputOtp groups={[3, 3]} value="1234" />
	</Field>
</div>
<p>Sent: <span data-testid="sent">{sent}</span></p>

<style>
	form {
		display: grid;
		gap: calc(var(--ui-space) * 6);
		max-width: 28rem;
	}
	p {
		margin: 0;
	}
	.rtl {
		max-width: 28rem;
		margin-block: calc(var(--ui-space) * 6);
	}
	.buttons {
		display: flex;
		gap: calc(var(--ui-space) * 2);
	}
</style>
