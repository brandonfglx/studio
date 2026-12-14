<script lang="ts">
	import { indentWithTab } from '@codemirror/commands';
	import { Compartment, EditorState } from '@codemirror/state';
	import { oneDark } from '@codemirror/theme-one-dark';
	import { EditorView, keymap } from '@codemirror/view';
	import { basicSetup } from 'codemirror';
	import { onMount } from 'svelte';
	import type { CodeLanguage } from '#lib/model/session.ts';
	import { languageExtension } from '#lib/utils/languages.ts';

	let {
		val = $bindable(''),
		language,
		onChange
	}: { val: string; language: CodeLanguage; onChange?: () => void } = $props();

	let host: HTMLDivElement;
	let view: EditorView | null = null;
	let ready = $state(false);

	const langCompartment = new Compartment();
	const themeCompartment = new Compartment();

	const baseTheme = EditorView.theme({
		'&': { height: '100%', fontSize: '1rem' },
		'.cm-scroller': {
			fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
			overflow: 'auto'
		},
		'.cm-content': { minHeight: `100%` }
	});

	function isDark(): boolean {
		return document.documentElement.classList.contains('dark');
	}

	onMount(() => {
		view = new EditorView({
			parent: host,
			state: EditorState.create({
				doc: val,
				extensions: [
					basicSetup,
					keymap.of([indentWithTab]),
					EditorState.tabSize.of(4),
					EditorView.contentAttributes.of({
						'aria-label': 'Code Editor',
						autocapitalize: 'off',
						autocomplete: 'off',
						spellcheck: 'false'
					}),
					baseTheme,
					langCompartment.of(languageExtension(language)),
					themeCompartment.of(isDark() ? oneDark : []),
					EditorView.updateListener.of((update) => {
						if (!update.docChanged) {
							return;
						}

						val = update.state.doc.toString();
						onChange?.();
					})
				]
			})
		});

		const observer = new MutationObserver(() => {
			view?.dispatch({
				effects: themeCompartment.reconfigure(isDark() ? oneDark : [])
			});
		});

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['class']
		});

		ready = true;

		return () => {
			observer.disconnect();
			view?.destroy();
			view = null;
			ready = false;
		};
	});

	$effect(() => {
		if (!ready || !view) {
			return;
		}

		const next = val;

		if (next !== view.state.doc.toString()) {
			view.dispatch({
				changes: { from: 0, to: view.state.doc.length, insert: next }
			});
		}
	});

	$effect(() => {
		if (!ready || !view) {
			return;
		}

		view.dispatch({
			effects: langCompartment.reconfigure(languageExtension(language))
		});
	});
</script>

<div class="h-full min-h-0 overflow-hidden" bind:this={host}></div>
