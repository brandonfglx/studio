<script lang="ts">
	import Header from '#lib/components/Header.svelte';
	import { headers } from '#lib/model/Header.svelte.ts';
	import {
		resetSettings,
		settings,
		type LineSpacing,
		type Font,
		type Theme
	} from '#lib/state/settings.svelte.ts';

	const selectClass =
		'mt-1 w-full rounded-xl border border-general-dark/20 bg-general-light px-3 py-2 font-normal dark:border-general-light/20 dark:bg-general-dark';

	function setTheme(event: Event) {
		settings.theme = (event.currentTarget as HTMLSelectElement).value as Theme;
	}

	function setScale(event: Event) {
		settings.textScale = Number((event.currentTarget as HTMLSelectElement).value);
	}

	function setFont(event: Event) {
		settings.font = (event.currentTarget as HTMLSelectElement).value as Font;
	}

	function setSpacing(event: Event) {
		settings.lineSpacing = (event.currentTarget as HTMLSelectElement).value as LineSpacing;
	}
</script>

<Header {headers} />

<div class="mx-auto w-full max-w-3xl px-4 py-6 font-mono">
	<h1 class="text-3xl font-bold">Settings</h1>
	<p class="mt-1">Changes apply immediately and are saved in localStorage.</p>

	<div class="mt-6 space-y-4">
		<section class="rounded-2xl bg-secondary-light p-4 dark:bg-secondary-dark">
			<h2 class="text-lg font-semibold">Appearance</h2>

			<div class="mt-3 grid gap-4 sm:grid-cols-2">
				<label class="font-semibold">
					Theme
					<select class={selectClass} value={settings.theme} onchange={setTheme}>
						<option value="system">System</option>
						<option value="light">Light</option>
						<option value="dark">Dark</option>
					</select>
				</label>

				<label class="font-semibold">
					Text Size
					<select class={selectClass} value={settings.textScale} onchange={setScale}>
						<option value={0.9}>Small</option>
						<option value={1}>Default</option>
						<option value={1.15}>Large</option>
						<option value={1.3}>Extra Large</option>
					</select>
				</label>
			</div>
		</section>

		<section class="rounded-2xl bg-secondary-light p-4 dark:bg-secondary-dark">
			<h2 class="text-lg font-semibold">Text</h2>

			<div class="mt-3 grid gap-4 sm:grid-cols-2">
				<label class="font-semibold">
					Font
					<select class={selectClass} value={settings.font} onchange={setFont}>
						<option value="sans">Sans</option>
						<option value="serif">Serif</option>
						<option value="mono">Monospace</option>
						<option value="legible">Legible</option>
					</select>
				</label>

				<label class="font-semibold">
					Line Spacing
					<select class={selectClass} value={settings.lineSpacing} onchange={setSpacing}>
						<option value="normal">Normal</option>
						<option value="large">Large</option>
					</select>
				</label>
			</div>

			<div class="text-surface mt-4 rounded-xl p-4">
				<p>The quick brown fox jumps over the lazy dog.</p>
			</div>
		</section>

		<section class="rounded-2xl bg-secondary-light p-4 dark:bg-secondary-dark">
			<h2 class="text-lg font-semibold">Timer</h2>

			<div class="mt-3 space-y-3">
				<label class="flex items-center gap-2">
					<input type="checkbox" bind:checked={settings.timerSound} />
					<span>Play a sound when time runs out</span>
				</label>

				<label class="flex items-center gap-2">
					<input type="checkbox" bind:checked={settings.timerFlash} />
					<span>Flash the timer when time runs out</span>
				</label>
			</div>
		</section>

		<button
			type="button"
			class="rounded-xl border border-general-dark/20 px-4 py-2 font-semibold transition-colors hover:bg-tertiary-light dark:border-general-light/20 dark:hover:bg-tertiary-dark"
			onclick={resetSettings}
		>
			Reset to Defaults
		</button>
	</div>
</div>
