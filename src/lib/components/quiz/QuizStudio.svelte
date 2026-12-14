<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onDestroy, onMount } from 'svelte';
	import StudioFrame from '#lib/components/studio/StudioFrame.svelte';
	import StudioSetup from '#lib/components/studio/StudioSetup.svelte';
	import { studioByKind } from '#lib/model/Studios.svelte.ts';
	import type { QuizData, QuizSession } from '#lib/model/session.ts';
	import { answeredCount, gradeQuiz } from '#lib/utils/quiz.ts';
	import { defaultSessionTitle, loadSession, newId } from '#lib/utils/store.ts';
	import { createSessionPersister, type StartConfig } from '#lib/utils/studioSession.ts';
	import { createTimer, finishTimer, startTimer, syncTimer } from '#lib/utils/timer.ts';
	import QuizImporter from '#lib/components/quiz/QuizImporter.svelte';
	import QuizResults from '#lib/components/quiz/QuizResults.svelte';
	import QuizRunner from '#lib/components/quiz/QuizRunner.svelte';

	let { kind }: { kind: 'multi' | 'short' } = $props();

	let session = $state<QuizSession | null>(null);
	let hydrating = $state(true);
	let importedQuiz = $state<QuizData | null>(null);
	let savedAt = $state<number | null>(null);
	let saveError = $state(false);

	const persister = createSessionPersister(() => session, {
		onSaved: () => {
			savedAt = Date.now();
			saveError = false;
		},
		onError: () => {
			saveError = true;
		}
	});

	function persistNow() {
		persister.persistNow();
	}

	function setAnswer(index: number, value: number | string) {
		if (!session || session.submitted) {
			return;
		}

		session.answers[index] = value;
		persister.schedule();
	}

	function setIndex(index: number) {
		if (!session) {
			return;
		}

		session.currIndex = Math.min(Math.max(index, 0), session.quiz.questions.length - 1);
		persister.schedule();
	}

	function doSubmit() {
		if (!session || session.submitted) {
			return;
		}

		session.score = gradeQuiz(session.quiz, session.answers);
		session.submitted = true;
		session.submittedAt = Date.now();
		finishTimer(session.timer);
		persister.persistNow();
	}

	function confirmSubmit(): boolean {
		if (!session) {
			return false;
		}

		const unanswered = session.quiz.questions.length - answeredCount(session.quiz, session.answers);

		return (
			unanswered === 0 ||
			confirm(
				`You have ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}. Submit anyway?`
			)
		);
	}

	function submit() {
		if (confirmSubmit()) {
			doSubmit();
		}
	}

	function expire() {
		if (session && !session.submitted) {
			doSubmit();
		}
	}

	function finish() {
		if (!session) {
			return;
		}

		if (!session.submitted) {
			if (!confirmSubmit()) {
				return;
			}

			doSubmit();
		}

		void goto(resolve('/'));
	}

	onMount(() => {
		const id = page.url.searchParams.get('id');

		if (id) {
			const loaded = loadSession<QuizSession>(id);

			if (
				loaded &&
				loaded.kind === kind &&
				loaded.quiz?.kind === kind &&
				loaded.quiz.questions.length > 0
			) {
				syncTimer(loaded.timer);
				loaded.answers ??= {};
				loaded.currIndex = Math.min(
					Math.max(loaded.currIndex ?? 0, 0),
					loaded.quiz.questions.length - 1
				);

				if (!loaded.submitted && loaded.timer.status === 'expired') {
					loaded.score = gradeQuiz(loaded.quiz, loaded.answers);
					loaded.submitted = true;
					loaded.submittedAt = Date.now();
					finishTimer(loaded.timer);
				} else if (loaded.submitted && loaded.score === undefined) {
					loaded.score = gradeQuiz(loaded.quiz, loaded.answers);
				}

				session = loaded;
				persister.persistNow();
			}
		}

		hydrating = false;
	});

	onDestroy(() => {
		persister.destroy();
	});

	function start(config: StartConfig) {
		if (!importedQuiz) {
			return;
		}

		const timer = createTimer(config.untimed ? undefined : config.time * 60);
		startTimer(timer);
		const created = Date.now();

		const next: QuizSession = {
			id: newId(),
			kind,
			title: config.title || importedQuiz.title || defaultSessionTitle(studioByKind[kind].title),
			created,
			updated: created,
			timer,
			quiz: importedQuiz,
			answers: {},
			currIndex: 0,
			submitted: false
		};

		session = next;
		persister.persistNow();

		const nextUrl = new URL(window.location.href);
		nextUrl.searchParams.set('id', next.id);
		history.replaceState(history.state, '', nextUrl);
	}
</script>

{#if hydrating}
	<div class="flex min-h-dvh items-center justify-center font-mono">Loading Studio...</div>
{:else if session}
	<StudioFrame
		title={session.title}
		timer={session.timer}
		onFinish={finish}
		onTimerChange={persistNow}
		onExpire={expire}
		expiredNote={session.submitted
			? 'Your quiz has been submitted.'
			: 'Your quiz is being submitted.'}
	>
		{#if session.submitted}
			<QuizResults quiz={session.quiz} answers={session.answers} score={session.score ?? 0} />
		{:else}
			<QuizRunner
				quiz={session.quiz}
				answers={session.answers}
				index={session.currIndex}
				{savedAt}
				{saveError}
				onAnswer={setAnswer}
				onNavigate={setIndex}
				onSubmit={() => submit()}
			/>
		{/if}
	</StudioFrame>
{:else}
	<StudioSetup
		{kind}
		startDisabled={!importedQuiz}
		startLabel={importedQuiz ? 'Start Quiz' : 'Import a Quiz to Start'}
		onStart={start}
	>
		<QuizImporter {kind} onQuiz={(quiz: QuizData | null) => (importedQuiz = quiz)} />
	</StudioSetup>
{/if}
