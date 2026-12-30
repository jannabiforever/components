<script lang="ts">
	import { Icon } from '#lib/icon/index.js';
	import { Tabs, TabsContent, TabsList, TabsTrigger, useTabs } from '#lib/tabs/index.js';

	const basic = useTabs<'account' | 'password'>('account');
	const line = useTabs<'overview' | 'analytics' | 'reports'>('overview');
	const side = useTabs<'account' | 'password' | 'alerts'>('account', () => ({
		orientation: 'vertical'
	}));
	const sideLine = useTabs<'account' | 'password' | 'alerts'>('password', () => ({
		orientation: 'vertical'
	}));
	const limited = useTabs<'home' | 'locked'>('home', () => ({ disabledItems: 'reach' }));
	const icons = useTabs<'search' | 'calendar'>('search');
	const arabic = useTabs<'account' | 'password'>('account');
</script>

<h1>Tabs</h1>
<div class="demos">
	<section>
		<h2>Default</h2>
		<Tabs of={basic}>
			<TabsList of={basic} aria-label="Default">
				<TabsTrigger of={basic} value="account">Account</TabsTrigger>
				<TabsTrigger of={basic} value="password">Password</TabsTrigger>
			</TabsList>
			<TabsContent of={basic} value="account">Change your name here.</TabsContent>
			<TabsContent of={basic} value="password">Change your password here.</TabsContent>
		</Tabs>
	</section>

	<section>
		<h2>Line</h2>
		<Tabs of={line}>
			<TabsList of={line} variant="line" aria-label="Line">
				<TabsTrigger of={line} value="overview">Overview</TabsTrigger>
				<TabsTrigger of={line} value="analytics">Analytics</TabsTrigger>
				<TabsTrigger of={line} value="reports">Reports</TabsTrigger>
			</TabsList>
			<TabsContent of={line} value="overview">Everything at a glance.</TabsContent>
			<TabsContent of={line} value="analytics">Visits and trends.</TabsContent>
			<TabsContent of={line} value="reports">Reports to download.</TabsContent>
		</Tabs>
	</section>

	{#each [{ of: side, variant: 'filled' }, { of: sideLine, variant: 'line' }] as const as { of, variant } (variant)}
		<section>
			<h2>Vertical, {variant}</h2>
			<Tabs {of}>
				<TabsList {of} {variant} aria-label="Vertical, {variant}">
					<TabsTrigger {of} value="account">Account</TabsTrigger>
					<TabsTrigger {of} value="password">Password</TabsTrigger>
					<TabsTrigger {of} value="alerts">Notifications</TabsTrigger>
				</TabsList>
				<TabsContent {of} value="account">Change your name here.</TabsContent>
				<TabsContent {of} value="password">Change your password here.</TabsContent>
				<TabsContent {of} value="alerts">Choose what to hear about.</TabsContent>
			</Tabs>
		</section>
	{/each}

	<section>
		<h2>Disabled</h2>
		<Tabs of={limited}>
			<TabsList of={limited} aria-label="Disabled">
				<TabsTrigger of={limited} value="home">Home</TabsTrigger>
				<TabsTrigger of={limited} value="locked" disabled>Locked</TabsTrigger>
			</TabsList>
			<TabsContent of={limited} value="home">Arrow keys can reach the locked tab.</TabsContent>
			<TabsContent of={limited} value="locked">Never shown.</TabsContent>
		</Tabs>
	</section>

	<section>
		<h2>Icons</h2>
		<Tabs of={icons}>
			<TabsList of={icons} aria-label="Icons">
				<TabsTrigger of={icons} value="search"><Icon name="search" /> Search</TabsTrigger>
				<TabsTrigger of={icons} value="calendar"><Icon name="calendar" /> Calendar</TabsTrigger>
			</TabsList>
			<TabsContent of={icons} value="search">Find anything.</TabsContent>
			<TabsContent of={icons} value="calendar">Your week.</TabsContent>
		</Tabs>
	</section>

	<section dir="rtl" lang="ar">
		<h2>الحساب</h2>
		<Tabs of={arabic}>
			<TabsList of={arabic} aria-label="الحساب">
				<TabsTrigger of={arabic} value="account">الحساب</TabsTrigger>
				<TabsTrigger of={arabic} value="password">كلمة المرور</TabsTrigger>
			</TabsList>
			<TabsContent of={arabic} value="account">غيّر اسمك هنا.</TabsContent>
			<TabsContent of={arabic} value="password">غيّر كلمة المرور هنا.</TabsContent>
		</Tabs>
	</section>
</div>

<style>
	.demos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr));
		gap: calc(var(--ui-space) * 8);
	}
	h2 {
		font-size: var(--ui-text-sm);
		color: var(--ui-muted-foreground);
	}
</style>
