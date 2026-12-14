<script lang="ts">
	import { resolve } from '$app/paths';
	import type { TimerData } from '#lib/model/session.ts';
	import { unlockAudio } from '#lib/utils/audio.ts';
	import { onMount, type Snippet } from 'svelte';
	import StudioTimer from '#lib/components/studio/StudioTimer.svelte';

	let {
		title,
		timer,
		onFinish,
		onTimerChange,
		onExpire,
		expiredNote = 'You can keep working or finish.',
		children
	}: {
		title: string;
		timer: TimerData;
		onFinish: () => void;
		onTimerChange: () => void;
		onExpire: () => void;
		expiredNote?: string;
		children: Snippet;
	} = $props();

	// Browsers only let an AudioContext start/resume from a user gesture; unlock on any
	// interaction while in the studio so the expiry beep is audible (resumed sessions
	// never pass through the Start button).
	onMount(() => {
		const unlock = () => unlockAudio();

		window.addEventListener('pointerdown', unlock);
		window.addEventListener('keydown', unlock);

		return () => {
			window.removeEventListener('pointerdown', unlock);
			window.removeEventListener('keydown', unlock);
		};
	});
</script>

<div class="flex min-h-dvh flex-col">
	<header
		class="relative m-2 overflow-hidden rounded-2xl bg-secondary-light font-mono backdrop-blur-2xl sm:rounded-[999px] dark:bg-header-dark"
	>
		<div
			class="grid grid-cols-[minmax(0,1fr)_minmax(0,auto)_minmax(0,1fr)] items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4"
		>
			<a href={resolve('/')} class="shrink-0 justify-self-start text-xl font-semibold">studio</a>

			<h1 class="min-w-0 truncate text-center">{title}</h1>

			<div
				class="flex shrink-0 items-center gap-1 justify-self-end rounded-full bg-tertiary-light px-2 py-1 dark:bg-tertiary-dark"
			>
				<StudioTimer {timer} onChange={onTimerChange} {onExpire} />

				<button
					type="button"
					class="rounded-full px-2 py-0.5 font-semibold transition-colors hover:bg-general-dark/10 dark:hover:bg-general-light/10"
					onclick={onFinish}
				>
					Finish
				</button>
			</div>
		</div>
	</header>

	{#if timer.status === 'expired'}
		<div
			role="status"
			class="mx-2 mb-2 rounded-xl bg-red-500/15 px-4 py-2 text-center font-mono text-sm text-red-700 dark:text-red-300"
		>
			Time's up. {expiredNote}
		</div>
	{/if}

	<main class="min-h-0 flex-1 px-2 pb-2 font-mono">
		{@render children()}
	</main>
</div>
