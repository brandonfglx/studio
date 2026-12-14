<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onDestroy, onMount } from 'svelte';
	import PdfSidebar from '#lib/components/studio/PdfSidebar.svelte';
	import StudioFrame from '#lib/components/studio/StudioFrame.svelte';
	import StudioSetup from '#lib/components/studio/StudioSetup.svelte';
	import WritingEditor from '#lib/components/studio/WritingEditor.svelte';
	import { studioByKind } from '#lib/model/Studios.svelte.ts';
	import type { WritingMode, WritingSession } from '#lib/model/session.ts';
	import { defaultSessionTitle, loadSession, newId } from '#lib/utils/store.ts';
	import {
		clearPdfUrl,
		createSessionPersister,
		replacePdfUrl,
		type StartConfig
	} from '#lib/utils/studioSession.ts';
	import { countChars, countWords } from '#lib/utils/text.ts';
	import { createTimer, finishTimer, startTimer, syncTimer } from '#lib/utils/timer.ts';

	let session = $state<WritingSession | null>(null);
	let hydrating = $state(true);
	let mode = $state<WritingMode>('simple');
	let showPdf = $state(false);
	let pdfUrl = $state<string | null>(null);
	let pdfError = $state('');
	let savedAt = $state<number | null>(null);
	let saveError = $state(false);

	const words = $derived(session ? countWords(session.content) : 0);
	const chars = $derived(session ? countChars(session.content) : 0);

	const persister = createSessionPersister(() => session, {
		onSaved: () => {
			savedAt = Date.now();
			saveError = false;
		},
		onError: () => {
			saveError = true;
		}
	});

	function touch() {
		persister.schedule();
	}

	function persistNow() {
		persister.persistNow();
	}

	function setMode(next: WritingMode) {
		if (!session || session.mode === next) {
			return;
		}

		session.mode = next;
		touch();
	}

	onMount(() => {
		const id = page.url.searchParams.get('id');

		if (id) {
			const loaded = loadSession<WritingSession>(id);

			if (loaded && loaded.kind === 'essay') {
				const legacyMode = loaded.mode as string;

				if (legacyMode !== 'simple') {
					loaded.mode = 'complex';
				}

				syncTimer(loaded.timer);
				session = loaded;
				mode = loaded.mode;
				showPdf = Boolean(loaded.pdf);
				persistNow();
			}
		}

		hydrating = false;
	});

	onDestroy(() => {
		persister.destroy();

		if (pdfUrl) {
			URL.revokeObjectURL(pdfUrl);
		}
	});

	function start(config: StartConfig) {
		const timer = createTimer(config.untimed ? undefined : config.time * 60);
		startTimer(timer);
		const created = Date.now();

		const next: WritingSession = {
			id: newId(),
			kind: 'essay',
			title: config.title || defaultSessionTitle(studioByKind.essay.title),
			created,
			updated: created,
			timer,
			mode,
			content: ''
		};

		session = next;
		showPdf = false;
		persister.persistNow();

		const url = new URL(window.location.href);
		url.searchParams.set('id', next.id);
		history.replaceState(history.state, '', url);
	}

	function finish() {
		if (!session) {
			return;
		}

		finishTimer(session.timer);
		persistNow();
		void goto(resolve('/'));
	}

	function attachPdf(file: File) {
		if (!session) {
			return;
		}

		const result = replacePdfUrl(pdfUrl, file);

		if (result.error) {
			pdfError = result.error;
			return;
		}

		pdfError = '';
		pdfUrl = result.url;
		session.pdf = file.name;
		showPdf = true;
		persistNow();
	}

	function removePdf() {
		if (!session) {
			return;
		}

		pdfUrl = clearPdfUrl(pdfUrl);
		session.pdf = undefined;
		pdfError = '';
		showPdf = false;
		persistNow();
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
		onExpire={persistNow}
		expiredNote="You can keep writing or finish."
	>
		<div class="flex h-full min-h-0 flex-col gap-2">
			<div
				class="flex flex-wrap items-center gap-2 rounded-xl bg-secondary-light px-3 py-2 dark:bg-secondary-dark"
			>
				<label class="flex items-center gap-2">
					<span class="font-semibold">Editor</span>
					<select
						class="rounded-lg border border-general-dark/20 bg-general-light px-2 py-1 dark:border-general-light/20 dark:bg-general-dark"
						value={session.mode}
						onchange={(event) => setMode(event.currentTarget.value as WritingMode)}
					>
						<option value="simple">Simple</option>
						<option value="complex">Complex (Markdown + LATeX)</option>
					</select>
				</label>

				<span>
					{words}
					{words === 1 ? 'word' : 'words'} | {chars}
					{chars === 1 ? 'character' : 'characters'}
				</span>

				<span
					class={`ml-auto text-sm ${saveError ? 'text-red-700 dark:text-red-300' : ''}`}
					aria-live="polite"
				>
					{saveError ? 'Could not save' : savedAt ? 'Saved' : ''}
				</span>

				<button
					type="button"
					class={`rounded-full px-3 py-1 font-semibold transition-colors ${showPdf ? 'bg-tertiary-light dark:bg-tertiary-dark' : 'hover:bg-header/20'}`}
					aria-pressed={showPdf}
					onclick={() => (showPdf = !showPdf)}
				>
					PDF
				</button>
			</div>

			<div
				class={`grid min-h-0 flex-1 gap-2 lg:h-[calc(100dvh-10.5rem)] ${showPdf ? 'lg:grid-cols-[minmax(0,1fr)_minmax(20rem,38%)]' : ''}`}
			>
				<div
					class="flex h-[60dvh] min-h-112 min-w-0 flex-col overflow-hidden rounded-2xl bg-secondary-light lg:h-full dark:bg-secondary-dark"
				>
					<WritingEditor bind:value={session.content} mode={session.mode} onChange={touch} />
				</div>

				{#if showPdf}
					<PdfSidebar
						name={session.pdf ?? ''}
						url={pdfUrl}
						error={pdfError}
						onFile={attachPdf}
						onClear={removePdf}
						onClose={() => (showPdf = false)}
					/>
				{/if}
			</div>
		</div>
	</StudioFrame>
{:else}
	<StudioSetup kind="essay" onStart={start}>
		<fieldset>
			<legend class="font-semibold">Editor</legend>
			<div class="mt-2 grid gap-2 sm:grid-cols-2">
				<label
					class="flex cursor-pointer gap-2 rounded-xl border border-general-dark/20 p-3 dark:border-general-light/20"
				>
					<input type="radio" bind:group={mode} value="simple" />
					<span>
						<span class="block font-semibold">Simple text</span>
						<span class="block"> A basic text area with no formatting toolbar. </span>
					</span>
				</label>

				<label
					class="flex cursor-pointer gap-2 rounded-xl border border-general-dark/20 p-3 dark:border-general-light/20"
				>
					<input type="radio" bind:group={mode} value="complex" />
					<span>
						<span class="block font-semibold">Complex</span>
						<span class="block">A Markdown + LATeX editor with a toolbar and preview.</span>
					</span>
				</label>
			</div>
		</fieldset>
	</StudioSetup>
{/if}
