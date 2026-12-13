<script lang="ts">
    import Header from "#lib/components/Header.svelte";
    import PreviewCard from "#lib/components/PreviewCard.svelte";
    import { headers } from "#lib/model/Header.svelte.ts";
    import { studios } from "#lib/model/Studios.svelte.ts";
</script>

<div class="flex min-h-dvh flex-col">
	<Header {headers} />
	<div class="flex-1 px-16 py-4 font-mono">
		<h1 class="text-3xl font-bold pb-4">New Studio</h1>
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			{#each studios as studio}
				<PreviewCard item={studio} />
			{/each}
		</div>
	</div>
</div>