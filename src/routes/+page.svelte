<script lang="ts">
    import { studios } from "#lib/model/Main.svelte.ts";
	import Header from "../lib/components/Header.svelte";
	import { headers } from "../lib/model/Header.svelte.ts";
</script>

<div class="flex flex-col min-h-dvh min-w-dvw">
	<Header {headers} />
	<div class="flex-1 flex flex-row px-4 pb-4 font-mono">
		<div class="bg-secondary-light dark:bg-secondary-dark rounded-2xl p-2 flex flex-col">
			<!-- Sidebar - list of previous studios, options to create a new studio, settings at bottom -->
			<a class="bg-tertiary-light dark:bg-tertiary-dark rounded-xl p-2 text-center hover:bg-tertiary-dark/60" href="/studios">
				New Studio
			</a>
			<div class="flex-1">
				<!-- Previous studio entries -->
				{#each studios as studio}
					<div class="bg-tertiary-light dark:bg-tertiary-dark rounded-xl p-2 flex flex-col">
						<h2 class="text-md md:text-lg lg:text-xl">{studio.name}</h2>
						<p class="text-sm md:text-md lg:text-lg">{studio.dateAccessed}</p>
					</div>
				{/each}
			</div>
			<a class="bg-tertiary-light dark:bg-tertiary-dark rounded-xl p-2 text-center hover:bg-tertiary-dark/60" href="/settings">
				Settings
			</a>
		</div>
		<div class="flex-1">
			<!-- Search bar -->
			<!-- Most commonly used studio templates -->
		</div>
	</div>
</div>