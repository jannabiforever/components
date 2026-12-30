<script lang="ts">
	import {
		Accordion,
		AccordionItem,
		useMultipleAccordion,
		useSingleAccordion,
		useSingleRequiredAccordion
	} from '#lib/accordion/index.js';

	const faq = useSingleAccordion<'shipping' | 'returns' | 'support'>({
		headingLevel: 3,
		value: 'shipping'
	});
	const settings = useMultipleAccordion<'alerts' | 'privacy' | 'billing'>({
		headingLevel: 3,
		value: ['alerts']
	});
	const plan = useSingleRequiredAccordion<'free' | 'pro'>({ headingLevel: 3, value: 'free' });
</script>

<h1>Accordion</h1>

<div class="demos">
	<section>
		<h2>One at a time</h2>
		<Accordion>
			<AccordionItem of={faq} value="shipping" title="What are the shipping options?">
				Standard takes 5 to 7 days, express takes 2 to 3 days, and overnight arrives the next day.
			</AccordionItem>
			<AccordionItem of={faq} value="returns" title="What is the return policy?">
				Send items back within 30 days. They must be unused and in their original packaging.
			</AccordionItem>
			<AccordionItem of={faq} value="support" title="How do I contact support?">
				Write to us by email, or use the live chat.
			</AccordionItem>
		</Accordion>
	</section>

	<section>
		<h2>Any number, bordered, one disabled</h2>
		<Accordion variant="bordered">
			<AccordionItem of={settings} value="alerts" title="Notifications">
				Choose which emails and push messages you get.
			</AccordionItem>
			<AccordionItem of={settings} value="privacy" title="Privacy">
				Choose who can see your profile.
			</AccordionItem>
			<AccordionItem of={settings} value="billing" title="Billing" disabled>
				Only the owner can open this.
			</AccordionItem>
		</Accordion>
	</section>

	<section>
		<h2>Always one open</h2>
		<Accordion variant="bordered">
			<AccordionItem of={plan} value="free" title="Free">One project.</AccordionItem>
			<AccordionItem of={plan} value="pro">
				{#snippet title()}Pro <small>recommended</small>{/snippet}
				Any number of projects.
			</AccordionItem>
		</Accordion>
	</section>
</div>

<style>
	.demos {
		display: grid;
		gap: calc(var(--ui-space) * 10);
		max-width: 28rem;
	}
	h2 {
		font-size: var(--ui-text-md);
	}
	small {
		color: var(--ui-muted-foreground);
	}
</style>
