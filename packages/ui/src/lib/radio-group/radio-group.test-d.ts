// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { Radio, RadioGroup, useRadioGroup, type RadioGroupProps } from './index.js';

declare const internals: Parameters<typeof Radio>[0];
declare const children: RadioGroupProps<string>['children'];

export function uses() {
	const plan = useRadioGroup<'free' | 'pro'>('free');
	const size = useRadioGroup<'s' | 'm'>();

	// The compiler checks markup the same way.
	RadioGroup(internals, {
		of: plan,
		children,
		onvaluechange: (value) => void (value satisfies 'free' | 'pro')
	});
	RadioGroup(internals, { of: size, children });
	Radio(internals, { of: plan, value: 'pro' });
	Radio(internals, { of: size, value: 'm' });
	// @ts-expect-error not an option
	Radio(internals, { of: plan, value: 'por' });
	// @ts-expect-error the group decides what is chosen
	Radio(internals, { of: plan, value: 'pro', checked: true });
	// @ts-expect-error the name belongs to the group
	Radio(internals, { of: plan, value: 'pro', name: 'plan' });
}
