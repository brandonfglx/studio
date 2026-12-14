<script lang="ts">
	import type { TimerData } from '#lib/model/session.ts';
	import { settings } from '#lib/state/settings.svelte.ts';
	import { playBeep } from '#lib/utils/audio.ts';
	import { format, pauseTimer, progress, remaining, resumeTimer } from '#lib/utils/timer.ts';

	let {
		timer,
		onChange,
		onExpire
	}: { timer: TimerData; onChange: () => void; onExpire: () => void } = $props();

	let now = $state(Date.now());
	let notified = false;

	const rem = $derived(remaining(timer, now));
	const prog = $derived(progress(timer, now));

	$effect(() => {
		if (timer.status !== 'running') {
			return;
		}

		const syncNow = () => {
			now = Date.now();
		};

		const interval = setInterval(syncNow, 250);

		// Intervals are throttled in hidden tabs; re-sync on return so expiry fires promptly.
		document.addEventListener('visibilitychange', syncNow);

		return () => {
			clearInterval(interval);
			document.removeEventListener('visibilitychange', syncNow);
		};
	});

	// Re-arm the one-shot expiry notification whenever the timer is (re)started;
	// setting this true here made expire() return early and swallowed banner + beep.
	$effect(() => {
		if (timer.status === 'running') {
			notified = false;
		}
	});

	$effect(() => {
		if (timer.status !== 'running') {
			return;
		}

		if (rem > 0) {
			return;
		}

		expire();
	});

	function expire() {
		if (notified) {
			return;
		}

		timer.remaining = 0;
		timer.endsAt = undefined;
		timer.status = 'expired';
		notified = true;

		if (settings.timerSound) {
			void playBeep();
		}

		onChange();
		onExpire();
	}

	function toggle() {
		if (timer.status === 'running') {
			pauseTimer(timer);
			now = Date.now();

			if (timer.remaining <= 0) {
				expire();
				return;
			}

			onChange();
			return;
		}

		if (timer.status === 'paused') {
			resumeTimer(timer);
			now = Date.now();
			onChange();
		}
	}
</script>

<span
	class="rounded-full px-2 py-0.5 font-semibold tabular-nums"
	class:timer-flash={settings.timerFlash && timer.status === 'expired'}
	role="timer"
	aria-label="Time Remaining"
>
	{#if timer.duration === undefined}
		Untimed
	{:else if timer.status === 'finished'}
		Done
	{:else}
		{format(rem)}
	{/if}
</span>

{#if timer.duration !== null && (timer.status === 'running' || timer.status === 'paused')}
	<button
		type="button"
		class="rounded-full px-2 py-0.5 font-semibold transition-colors hover:bg-general-dark/10 dark:hover:bg-general-light/10"
		onclick={toggle}
	>
		{timer.status === 'running' ? 'Pause' : 'Resume'}
	</button>
{/if}

<!-- Anchored to the StudioFrame header (relative), so it spans its full width -->
{#if timer.duration !== undefined && (timer.status === 'running' || timer.status === 'paused' || timer.status === 'expired')}
	<div
		class="absolute inset-x-0 bottom-0 h-1 bg-general-light/25 dark:bg-general-light/10"
		aria-hidden="true"
	>
		<div
			class="h-full bg-accent transition-[width] duration-300 dark:bg-accent-dark"
			style={`width: ${prog}%`}
		></div>
	</div>
{/if}
