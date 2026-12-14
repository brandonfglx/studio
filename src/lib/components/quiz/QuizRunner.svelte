<script lang="ts">
	import type { QuizData } from '#lib/model/session.ts';
	import { answeredCount, isAnswered } from '#lib/utils/quiz.ts';

	let {
		quiz,
		answers,
		index,
		savedAt = null,
		saveError = false,
		onAnswer,
		onNavigate,
		onSubmit
	}: {
		quiz: QuizData;
		answers: Record<number, number | string>;
		index: number;
		savedAt?: number | null;
		saveError?: boolean;
		onAnswer: (index: number, value: number | string) => void;
		onNavigate: (index: number) => void;
		onSubmit: () => void;
	} = $props();

	const total = $derived(quiz.questions.length);
	const current = $derived(quiz.questions[index]);
	const answered = $derived(answeredCount(quiz, answers));
	const percent = $derived(total > 0 ? Math.round((answered / total) * 100) : 0);
</script>

<section class="mx-auto flex h-full w-full max-w-4xl flex-col gap-3">
	<div class="rounded-2xl bg-secondary-light px-4 py-3 dark:bg-secondary-dark">
		<div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
			<p class="min-w-0 justify-self-start font-semibold">
				Question {index + 1} of {total}
			</p>
			<p class="justify-self-center text-center text-sm">
				{answered} of {total} answered
			</p>
			<p
				class={`min-w-0 justify-self-end text-right text-sm ${saveError ? 'text-red-700 dark:text-red-300' : ''}`}
				aria-live="polite"
			>
				{saveError ? 'Could not save' : savedAt ? 'Saved' : ''}
			</p>
		</div>

		<div
			class="mt-2 h-1.5 overflow-hidden rounded-full bg-tertiary-light dark:bg-tertiary-dark"
			aria-hidden="true"
		>
			<div
				class="h-full rounded-full bg-accent transition-[width] duration-300 dark:bg-accent-dark"
				style={`width: ${percent}%`}
			></div>
		</div>
	</div>

	{#if current}
		<div
			class="flex min-h-0 flex-1 flex-col gap-4 overflow-auto rounded-2xl bg-secondary-light p-4 dark:bg-secondary-dark"
		>
			<h2 class="text-xl font-semibold">{current.question}</h2>

			{#if 'option' in current}
				<div class="space-y-2" role="radiogroup" aria-label="Answer Options">
					{#each current.option as option, opIndex (opIndex)}
						<label
							class={`flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors ${answers[index] === opIndex ? 'border-general-dark bg-tertiary-light dark:border-general-light dark:bg-tertiary-dark' : 'border-general-dark/20 hover:bg-tertiary-light/60 dark:border-general-light/20 dark:hover:bg-tertiary-dark/60'}`}
						>
							<input
								type="radio"
								class="mt-0.5 shrink-0"
								name={`question-${index}`}
								checked={answers[index] === opIndex}
								onchange={() => onAnswer(index, opIndex)}
							/>
							<span>{option}</span>
						</label>
					{/each}
				</div>
			{:else}
				<label class="block font-semibold">
					Your Answer
					<input
						type="text"
						class="mt-1 w-full rounded-xl border border-general-dark/20 bg-general-light px-3 py-2 font-normal dark:border-general-light/20 dark:bg-general-dark"
						value={typeof answers[index] === 'string' ? answers[index] : ''}
						oninput={(event) => onAnswer(index, event.currentTarget.value)}
						autocapitalize="off"
						autocomplete="off"
						autocorrect="off"
						spellcheck="false"
					/>
				</label>
			{/if}
		</div>
	{:else}
		<p class="rounded-2xl bg-secondary-light p-4 dark:bg-secondary-dark">
			This question cannot be loaded.
		</p>
	{/if}

	<div class="rounded-2xl bg-secondary-light p-3 dark:bg-secondary-dark">
		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				class="rounded-full px-3 py-1 font-semibold transition-colors hover:bg-general-dark/10 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-general-light/10"
				disabled={index === 0}
				onclick={() => onNavigate(index - 1)}
			>
				Previous
			</button>
			<button
				type="button"
				class="rounded-full px-3 py-1 font-semibold transition-colors hover:bg-general-dark/10 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-general-light/10"
				disabled={index >= total - 1}
				onclick={() => onNavigate(index + 1)}
			>
				Next
			</button>
			<button
				type="button"
				class="ml-auto rounded-full bg-accent px-4 py-1 font-semibold text-general-light transition-colors hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
				onclick={onSubmit}
			>
				Submit
			</button>
		</div>

		<div class="mt-3 flex flex-wrap gap-1" aria-label="Question Navigator">
			{#each quiz.questions as question, qIndex (qIndex)}
				<button
					type="button"
					class={`h-8 min-w-8 rounded-full px-2 text-sm font-semibold transition-colors ${qIndex === index ? 'bg-accent text-general-light dark:bg-accent-dark dark:text-general-dark' : isAnswered(quiz, qIndex, answers) ? 'bg-tertiary-light dark:bg-tertiary-dark' : `border border-general-dark/20 dark:border-general-light/20`}`}
					aria-label={`Go to question ${qIndex + 1}: ${question.question}`}
					aria-current={qIndex === index ? 'step' : undefined}
					onclick={() => onNavigate(qIndex)}
				>
					{qIndex + 1}
				</button>
			{/each}
		</div>
	</div>
</section>
