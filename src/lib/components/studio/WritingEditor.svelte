<script lang="ts">
	import { Editor } from 'bytemd';
	import gfm from '@bytemd/plugin-gfm';
	import math from '@bytemd/plugin-math';
	import 'bytemd/dist/index.css';
	import 'katex/dist/katex.css';
	import type { WritingMode } from '#lib/model/session.ts';

	let {
		value = $bindable(''),
		mode,
		onChange
	}: { value: string; mode: WritingMode; onChange?: () => void } = $props();

	const plugins = [gfm(), math({ katexOptions: { throwOnError: false } })];

	function update(event: CustomEvent<{ value: string }>) {
		value = event.detail.value;
		onChange?.();
	}
</script>

{#if mode === 'simple'}
	<textarea
		class="reading-surface simple-editor h-full min-h-96 w-full flex-1 resize-none border-transparent bg-transparent p-4 text-base outline-none"
		bind:value
		oninput={onChange}
		spellcheck="false"
		autocorrect="off"
		autocapitalize="off"
		autocomplete="off"
		aria-label="Essay Input"
		placeholder="Start writing..."></textarea>
{:else}
	<div class="writing-editor min-h-96 flex-1 overflow-hidden">
		<Editor {value} {plugins} mode="auto" placeholder="Start writing..." on:change={update} />
	</div>
{/if}
