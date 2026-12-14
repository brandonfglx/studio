<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onDestroy, onMount } from 'svelte';
	import CodeEditor from '#lib/components/studio/CodeEditor.svelte';
	import PdfSidebar from '#lib/components/studio/PdfSidebar.svelte';
	import StudioFrame from '#lib/components/studio/StudioFrame.svelte';
	import StudioSetup from '#lib/components/studio/StudioSetup.svelte';
	import { studioByKind } from '#lib/model/Studios.svelte.ts';
	import type { CodeLanguage, CodeSession } from '#lib/model/session.ts';
	import { CODE_LANGUAGES } from '#lib/utils/languages.ts';
	import { defaultSessionTitle, loadSession, newId } from '#lib/utils/store.ts';
	import {
		clearPdfUrl,
		createSessionPersister,
		replacePdfUrl,
		type StartConfig
	} from '#lib/utils/studioSession.ts';
	import { countChars, countLines } from '#lib/utils/text.ts';
	import { createTimer, finishTimer, startTimer, syncTimer } from '#lib/utils/timer.ts';

	const EXTENSIONS: Record<CodeLanguage, string> = {
		plain: 'txt',
		js: 'js',
		ts: 'ts',
		py: 'py',
		html: 'html',
		css: 'css',
		java: 'java',
		cpp: 'cpp',
		rust: 'rs'
	};

	let session = $state<CodeSession | null>(null);
	let hydrating = $state(true);
	let lang = $state<CodeLanguage>('plain');
	let showPdf = $state(false);
	let pdfUrl = $state<string | null>(null);
	let pdfError = $state('');
	let savedAt = $state<number | null>(null);
	let saveError = $state(false);
	let copyState = $state<'idle' | 'copied' | 'failed'>('idle');
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	const lines = $derived(session ? countLines(session.content) : 0);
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

	function setLanguage(next: CodeLanguage) {
		if (!session || session.lang === next) {
			return;
		}

		session.lang = next;
		touch();
	}

	onMount(() => {
		const id = page.url.searchParams.get('id');

		if (id) {
			const loaded = loadSession<CodeSession>(id);

			if (loaded && loaded.kind === 'code') {
				if (!CODE_LANGUAGES.some((entry) => entry.id === loaded.lang)) {
					loaded.lang = 'plain';
				}

				syncTimer(loaded.timer);
				session = loaded;
				lang = loaded.lang;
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

		if (copyTimer) {
			clearTimeout(copyTimer);
		}
	});

	function start(config: StartConfig) {
		const timer = createTimer(config.untimed ? undefined : config.time * 60);
		startTimer(timer);
		const created = Date.now();

		const next: CodeSession = {
			id: newId(),
			kind: 'code',
			title: config.title || defaultSessionTitle(studioByKind.code.title),
			created,
			updated: created,
			timer,
			lang,
			content: ''
		};

		session = next;
		showPdf = false;
		persister.persistNow();

		const nextUrl = new URL(window.location.href);
		nextUrl.searchParams.set('id', next.id);
		history.replaceState(history.state, '', nextUrl);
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

	async function copyCode() {
		if (!session) {
			return;
		}

		try {
			await navigator.clipboard.writeText(session.content);
			copyState = 'copied';
		} catch {
			copyState = 'failed';
		}

		if (copyTimer) {
			clearTimeout(copyTimer);
		}

		copyTimer = setTimeout(() => {
			copyState = 'idle';
			copyTimer = undefined;
		}, 1600);
	}

	function downloadCode() {
		if (!session) {
			return;
		}

		const safeTitle = session.title.replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'code';
		const blob = new Blob([session.content], { type: 'text/plain;charset=utf-8' });
		const href = URL.createObjectURL(blob);
		const anchor = document.createElement('a');

		anchor.href = href;
		anchor.download = `${safeTitle}.${EXTENSIONS[session.lang]}`;
		document.body.append(anchor);
		anchor.click();
		anchor.remove();
		setTimeout(() => URL.revokeObjectURL(href), 1000);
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
		expiredNote="You can keep coding or finish."
	>
		<div class="flex h-full min-h-0 flex-col gap-2">
			<div
				class="flex flex-wrap items-center gap-2 rounded-xl bg-secondary-light px-3 py-2 dark:bg-secondary-dark"
			>
				<label class="flex items-center gap-2">
					<span class="font-semibold">Language</span>
					<select
						class="rounded-lg border border-general-dark/20 bg-general-light px-2 py-1 dark:border-general-light/20 dark:bg-general-dark"
						value={session.lang}
						onchange={(event) => setLanguage(event.currentTarget.value as CodeLanguage)}
					>
						{#each CODE_LANGUAGES as entry (entry.id)}
							<option value={entry.id}>{entry.label}</option>
						{/each}
					</select>
				</label>

				<span class="text-sm">
					{lines}
					{lines === 1 ? 'line' : 'lines'} | {chars}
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
					class="rounded-full px-3 py-1 font-semibold transition-colors hover:bg-header/20"
					onclick={copyCode}
				>
					{copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : 'Copy'}
				</button>

				<button
					type="button"
					class="rounded-full px-3 py-1 font-semibold transition-colors hover:bg-header/20"
					onclick={downloadCode}
				>
					Download
				</button>

				<button
					type="button"
					class={`rounded-full px-3 py-1 font-semibold transition-colors ${
						showPdf ? 'bg-tertiary-light dark:bg-tertiary-dark' : 'hover:bg-header/20'
					}`}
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
					class="flex h-[60dvh] min-h-112 min-w-0 flex-col overflow-hidden rounded-2xl bg-secondary-light p-1 lg:h-full dark:bg-secondary-dark"
				>
					<CodeEditor bind:val={session.content} language={session.lang} onChange={touch} />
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
	<StudioSetup kind="code" onStart={start}>
		<label class="block font-semibold">
			Language
			<select
				class="mt-1 w-full rounded-xl border border-general-dark/20 bg-general-light px-3 py-2 font-normal dark:border-general-light/20 dark:bg-general-dark"
				bind:value={lang}
			>
				{#each CODE_LANGUAGES as entry (entry.id)}
					<option value={entry.id}>{entry.label}</option>
				{/each}
			</select>
		</label>
	</StudioSetup>
{/if}
