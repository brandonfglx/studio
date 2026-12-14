<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Snippet } from 'svelte';
	import Header from '#lib/components/Header.svelte';
	import { headers } from '#lib/model/Header.svelte.ts';
	import { studioByKind, type StudioKind } from '#lib/model/Studios.svelte.ts';
	import { unlockAudio } from '#lib/utils/audio.ts';
	import type { StartConfig } from '#lib/utils/studioSession.ts';

	let {
		kind,
		startDisabled = false,
		startLabel = 'Start studio',
		onStart,
		children
	}: {
		kind: StudioKind;
		startDisabled?: boolean;
		startLabel?: string;
		onStart: (config: StartConfig) => void;
		children?: Snippet;
	} = $props();

	const studio = $derived(studioByKind[kind]);
	const presets = [5, 15, 30, 40, 45, 60, 90, 120];

	let title = $state('');
	let time = $state(40);
	let untimed = $state(false);

	function start() {
		unlockAudio();
		const safeTime = untimed ? 0 : Math.min(300, Math.max(1, Math.floor(time) || 1));

		onStart({ title: title.trim(), time: safeTime, untimed });
	}
</script>

<Header {headers} />
<div class="mx-auto w-full max-w-3xl px-4 py-6 font-mono">
	<a href={resolve('/studios')} class="text-sm text-general-dark dark:text-general-light">
		Back to Studios
	</a>
	<div class="mt-4 rounded-2xl bg-secondary-light p-4 sm:p-6 dark:bg-secondary-dark">
		<p class="text-general-dark dark:text-general-light">{studio.title}</p>
		<h1 class="mt-1 text-2xl font-semibold">Set up your Studio</h1>
		<p class="mt-2 text-general-dark dark:text-general-light">{studio.desc}</p>

		<div class="mt-6 space-y-5">
			<label class="block font-semibold">
				Session Title
				<input
					class="mt-1 w-full rounded-xl border border-general-dark bg-general-light px-3 py-2 font-normal dark:border-general-light dark:bg-general-dark"
					type="text"
					bind:value={title}
					placeholder="Optional"
				/>
			</label>

			<fieldset>
				<legend class="font-semibold">Timer</legend>

				<div class="mt-2 flex flex-wrap gap-2">
					{#each presets as preset (preset)}
						<button
							type="button"
							aria-pressed={!untimed && time === preset}
							class={`rounded-full border px-3 py-1 transition-colors ${!untimed && time === preset ? 'border-general-dark bg-tertiary-light dark:border-general-light dark:bg-tertiary-dark' : 'border-general-dark/20 dark:border-general-light/20'}`}
							onclick={() => {
								untimed = false;
								time = preset;
							}}
						>
							{preset} min
						</button>
					{/each}

					<button
						type="button"
						aria-pressed={untimed}
						class={`rounded-full border px-3 py-1 transition-colors ${untimed ? 'border-general-dark bg-tertiary-light dark:border-general-light dark:bg-tertiary-dark' : 'border-general-dark/20 dark:border-general-light/20'}`}
						onclick={() => (untimed = true)}
					>
						Untimed
					</button>
				</div>

				{#if !untimed}
					<label class="mt-3 flex items-center gap-2">
						<span>Custom Minutes</span>
						<input
							class="w-24 rounded-lg border border-general-dark bg-general-light px-2 py-1 dark:border-general-light dark:bg-general-dark"
							type="number"
							min="1"
							bind:value={time}
						/>
					</label>
				{/if}
			</fieldset>

			{#if children}
				{@render children()}
			{/if}
		</div>

		<button
			type="button"
			class="mt-6 w-full rounded-xl bg-accent px-4 py-3 font-semibold text-general-light transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
			disabled={startDisabled}
			onclick={start}
		>
			{startLabel}
		</button>
	</div>
</div>
