<script lang="ts">
	import { resolve } from '$app/paths';
	import type { MultiQuestion, QuizData, ShortQuestion } from '#lib/model/session.ts';
	import { isAnswerCorrect } from '#lib/utils/quiz.ts';

	let {
		quiz,
		answers,
		score
	}: {
		quiz: QuizData;
		answers: Record<number, number | string>;
		score: number;
	} = $props();

	function acceptedAnswers(question: MultiQuestion | ShortQuestion): string[] {
		return 'accepted' in question ? question.accepted : [];
	}

	const total = $derived(quiz.questions.length);
	const percent = $derived(total > 0 ? Math.round((score / total) * 100) : 0);
</script>

<section class="mx-auto w-full max-w-4xl space-y-3">
	<div class="rounded-2xl bg-secondary-light p-4 dark:bg-secondary-dark">
		<p class="text-sm">
			{quiz.title || 'Quiz Results'}
		</p>
		<p class="mt-1 text-3xl font-semibold">{score} / {total}</p>
		<p class="text-sm">{percent}%</p>

		<div
			class="mt-3 h-2 overflow-hidden rounded-full bg-tertiary-light dark:bg-tertiary-dark"
			aria-hidden="true"
		>
			<div
				class="h-full rounded-full bg-accent dark:bg-accent-dark"
				style={`width: ${percent}%`}
			></div>
		</div>
	</div>

	{#each quiz.questions as question, index (index)}
		{@const given = answers[index]}
		{@const correct = isAnswerCorrect(quiz, index, given)}
		<article class="rounded-2xl bg-secondary-light p-4 dark:bg-secondary-dark">
			<div class="flex flex-wrap items-start justify-between gap-2">
				<h2 class="font-semibold">Question {index + 1}</h2>
				<span
					class={`rounded-full px-2 py-0.5 text-sm font-semibold ${correct ? 'bg-green-500/15 text-green-800 dark:text-green-300' : 'bg-red-500/15 text-red-800 dark:text-red-300'}`}
				>
					{correct ? 'Correct' : 'Incorrect'}
				</span>
			</div>

			<p class="mt-2">{question.question}</p>

			{#if 'option' in question}
				<ul class="mt-3 space-y-1 text-sm">
					{#each question.option as option, opIndex (opIndex)}
						<li
							class={`rounded-lg px-2 py-1 ${opIndex === question.answer ? 'bg-green-500/15' : opIndex === given ? 'bg-red-500/15' : ''}`}
						>
							{option}

							{#if opIndex === question.answer}
								<span class="ml-2 text-sm font-semibold">Correct Answer</span>
							{:else if opIndex === given}
								<span class="ml-2 text-sm font-semibold">Your Answer</span>
							{/if}
						</li>
					{/each}
				</ul>

				{#if typeof given !== 'number'}
					<p class="mt-2 text-sm">No Answer Selected.</p>
				{/if}
			{:else}
				<div class="mt-3 space-y-2 text-sm">
					<p>
						<span class="font-semibold">Your Answer:</span>
						{typeof given === 'string' && given.trim() ? given : 'No Answer'}
					</p>
					<p>
						<span class="font-semibold">Accepted Answers:</span>
						{acceptedAnswers(question).join(' | ')}
					</p>
				</div>
			{/if}
		</article>
	{/each}

	<div class="flex flex-wrap gap-2 pb-2">
		<a
			href={resolve(quiz.kind === 'multi' ? '/multi' : '/short')}
			class="rounded-full bg-accent px-4 py-2 font-semibold text-general-light transition-colors hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
		>
			New quiz
		</a>
		<a
			href={resolve('/')}
			class="rounded-full bg-tertiary-light px-4 py-2 font-semibold transition-colors hover:bg-tertiary-dark/60 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
		>
			Dashboard
		</a>
	</div>
</section>
