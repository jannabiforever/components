import type { AllowedCharacters, SlotGroups } from '@jannabiforever/headless-ui/input-otp';
import type { HTMLInputAttributes } from 'svelte/elements';

/** What `groups` and `allow` decide, or what cannot show in a slot. */
type Fixed =
	| 'type'
	| 'dir'
	| 'pattern'
	| 'inputmode'
	| 'maxlength'
	| 'minlength'
	| 'size'
	| 'placeholder'
	| 'defaultValue'
	| 'children';

/** `class` and `style` go on the outer element, everything else on the `<input>`. */
export interface InputOtpProps extends Omit<HTMLInputAttributes, Fixed | 'value' | 'bind:value'> {
	/** Slots per group: `[3, 3]` is a code of six, split in the middle. */
	groups: SlotGroups;
	/** Any other character is dropped. `digits` unless set. */
	allow?: AllowedCharacters | undefined;
	/** A form reset goes back to the first value. */
	value?: string | undefined;
	/** Called when the user fills the last slot, not when your code sets `value`. */
	oncomplete?: ((code: string) => void) | undefined;
}
