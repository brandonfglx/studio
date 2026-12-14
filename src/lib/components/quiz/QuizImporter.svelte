<script lang="ts">
	import type { QuizData } from '#lib/model/session.ts';
	import { parseQuizJson, type QuizType } from '#lib/utils/quiz.ts';

	let { kind, onQuiz }: { kind: QuizType; onQuiz: (quiz: QuizData | null) => void } = $props();

	let raw = $state('');
	let errors = $state<string[]>([]);
	let loaded = $state<QuizData | null>(null);
	let fileName = $state('');
	let fileInput: HTMLInputElement | undefined = $state();

	const count = $derived(loaded?.questions.length ?? 0);

	function check() {
		const result = parseQuizJson(raw, kind);

		if (result.ok) {
			loaded = result.quiz;
			errors = [];
			onQuiz(result.quiz);
			return;
		}

		loaded = null;
		errors = result.errors;
		onQuiz(null);
	}

	function reset() {
		if (loaded) {
			loaded = null;
			onQuiz(null);
		}

		errors = [];
		fileName = '';
	}

	function chooseFile() {
		fileInput?.click();
	}

	async function pick(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];

		if (!file) {
			return;
		}

		if (file.size > 1_000_000) {
			loaded = null;
			errors = ['File is too large (max 1 MB).'];
			fileName = file.name;
			onQuiz(null);
			target.value = '';
			return;
		}

		fileName = file.name;

		try {
			raw = await file.text();
			check();
		} catch {
			loaded = null;
			errors = ['Could not read file.'];
			onQuiz(null);
		}

		target.value = '';
	}
</script>

<div class="space-y-3">
	<div class="flex flex-wrap items-baseline gap-2">
		<h2 class="font-semibold">Quiz JSON</h2>
		<span class="text-base">
			{kind === 'multi' ? 'Multiple Choice' : 'Short Answer'}
		</span>
	</div>

	<div class="flex flex-wrap items-center gap-2">
		<button
			type="button"
			class="rounded-full bg-tertiary-light px-3 py-1 font-semibold transition-colors hover:bg-tertiary-dark/60 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
			onclick={chooseFile}
		>
			Choose a JSON file
		</button>

		{#if fileName}
			<span class="text-base">{fileName}</span>
		{/if}
	</div>

	<input
		bind:this={fileInput}
		type="file"
		accept="application/json,.json"
		class="sr-only"
		onchange={pick}
		aria-label="Choose a quiz JSON file"
	/>

	<label class="block font-semibold">
		Or paste JSON
		<textarea
			class="mt-1 min-h-44 w-full rounded-xl border border-general-dark/20 bg-general-light px-3 py-2 font-mono text-base font-normal dark:border-general-light/20 dark:bg-general-dark"
			bind:value={raw}
			oninput={reset}
			spellcheck="false"
			autocapitalize="off"
			autocomplete="off"
			autocorrect="off"
			placeholder="Enter JSON here..."
			aria-label="Quiz JSON Input"></textarea>
	</label>

	<div class="flex flex-wrap items-center gap-3">
		<button
			type="button"
			class="rounded-full bg-accent px-4 py-2 font-semibold text-general-light transition-colors hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
			onclick={check}
		>
			Check JSON
		</button>

		<span class="text-base" aria-live="polite">
			{#if loaded}
				{count} {count === 1 ? 'Question' : 'Questions'} Ready
			{:else}
				No Quiz Loaded
			{/if}
		</span>
	</div>

	{#if errors.length > 0}
		<ul
			class="space-y-1 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-base text-red-700 dark:text-red-300"
			role="alert"
		>
			{#each errors as error, index (index)}
				<li>{error}</li>
			{/each}
		</ul>
	{/if}

	{#if loaded}
		<div class="rounded-xl bg-tertiary-light p-3 text-sm dark:bg-tertiary-dark">
			<p class="font-semibold">{loaded.title || 'Untitled Quiz'}</p>
			<p>{count} {count === 1 ? 'Question' : 'Questions'} Loaded</p>
		</div>
	{/if}
</div>
