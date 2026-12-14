<script lang="ts">
	import type Studio from '#lib/model/Studios.svelte.ts';
	import PreviewCard from '#lib/components/PreviewCard.svelte';

	let { title, items, empty = '' }: { title: string; items: Studio[]; empty?: string } = $props();
</script>

<section class="space-y-3">
	<h2 class="text-xl font-semibold">{title}</h2>

	{#if items.length > 0}
		<div class="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
			{#each items as item (item.kind)}
				<PreviewCard {item} />
			{/each}
		</div>
	{:else}
		<p
			class="rounded-2xl border-2 border-general-dark/20 p-4 text-sm text-general-dark dark:border-general-light/20 dark:text-general-light"
		>
			{empty}
		</p>
	{/if}
</section>
