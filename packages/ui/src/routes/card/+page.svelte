<script lang="ts">
	import {
		Card,
		CardAction,
		CardContent,
		CardDescription,
		CardFooter,
		CardHeader,
		CardTitle
	} from '#lib/card/index.js';

	const cover = `data:image/svg+xml,${encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#7c9cbf"/><circle cx="12" cy="3" r="1.2" fill="#f4e3b2"/><path d="M0 9l5-5 4 4 2-2 5 3z" fill="#3f5f7f"/></svg>'
	)}`;
</script>

<h1>Card</h1>
<div class="demos">
	<Card data-testid="default">
		<CardHeader>
			<CardTitle level={2}>Log in to your account</CardTitle>
			<CardDescription>Enter your email below to log in.</CardDescription>
			<CardAction><a href="#sign-up">Sign up</a></CardAction>
		</CardHeader>
		<CardContent>The form goes here.</CardContent>
		<CardFooter><button type="button">Log in</button></CardFooter>
	</Card>

	<Card size="sm" data-testid="small">
		<CardHeader>
			<CardTitle level="none">Scheduled reports</CardTitle>
			<CardDescription>Weekly snapshots, sent by email.</CardDescription>
		</CardHeader>
		<CardContent>The small size has tighter spacing.</CardContent>
	</Card>

	<Card data-testid="flush">
		<CardHeader divided>
			<CardTitle level={2}>Members</CardTitle>
		</CardHeader>
		<CardContent flush>
			<ul>
				<li>Ada</li>
				<li>Grace</li>
			</ul>
		</CardContent>
		<CardFooter divided><button type="button">Invite</button></CardFooter>
	</Card>

	<Card data-testid="image">
		<img src={cover} alt="Hills at noon" />
		<CardHeader>
			<CardTitle level={2}>Design meetup</CardTitle>
			<CardDescription>A talk on component APIs.</CardDescription>
		</CardHeader>
	</Card>

	<Card dir="rtl" lang="ar" data-testid="rtl">
		<CardHeader>
			<CardTitle level={2}>تسجيل الدخول</CardTitle>
			<CardDescription>أدخل بريدك الإلكتروني.</CardDescription>
			<CardAction><a href="#sign-up-ar">إنشاء حساب</a></CardAction>
		</CardHeader>
	</Card>
</div>

<style>
	.demos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr));
		align-items: start;
		gap: calc(var(--ui-space) * 6);
	}
	a {
		color: inherit;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		padding: calc(var(--ui-space) * 2) calc(var(--ui-space) * 6);
	}
	li:hover {
		background: var(--ui-muted);
	}
</style>
