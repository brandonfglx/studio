<script lang="ts">
	import { resolve } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import PreviewCard from '#lib/components/PreviewCard.svelte';
	import { headers } from '#lib/model/Header.svelte.ts';
	import { studios } from '#lib/model/Studios.svelte.ts';
</script>

<div class="flex min-h-dvh flex-col">
	<Header {headers} />

	<div class="flex-1 px-4 py-4 font-mono sm:px-8">
		<div class="mb-4 flex items-center justify-between">
			<h1 class="text-3xl font-bold">New Studio</h1>
			<a href={resolve('/')} class="hover:underline">Dashboard</a>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
			{#each studios as studio (studio.kind)}
				<PreviewCard item={studio} />
			{/each}
		</div>
	</div>
</div>
