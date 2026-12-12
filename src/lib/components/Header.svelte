<script lang="ts">
	import type Header from "../model/Header.svelte.ts";

	let { headers }: { headers: Header[] } = $props();
</script>

<div class="relative max-w-full max-h-full flex flex-row bg-header/20 backdrop-blur-2xl m-2 rounded-[999px] py-1 px-4 font-mono">
	<div class="text-2xl font-semibold">
		<a href="https://brandonfglx.github.io/studio">studio</a>
	</div>
	<div class="flex-1 flex justify-end items-center gap-[max(0.5rem,1vw)]">
		{#each headers as header}
			<a href={header.href} class="">{header.title}</a>
		{/each}
	</div>
</div>