<script lang="ts">
    import type NavItem from "#lib/model/Header.svelte.ts";
    import { onMount } from "svelte";
    import { fade } from "svelte/transition";

	let playing = $state(false);
	let { item }: { item: NavItem } = $props();

	let card: HTMLDivElement;

	onMount(() => {
		card.addEventListener("mouseenter", () => {
			playing = true;
		});
		
		card.addEventListener("mouseleave", () => {
			playing = false;
		});

		card.addEventListener("click", () => {
			window.location.href = item.href;
		})
	});
</script>

<div class="rounded-2xl bg-secondary-light dark:bg-secondary-dark p-2 font-mono flex flex-col min-h-64 lg:min-h-72 hover:cursor-pointer" bind:this={card}>
	<!-- Image/GIF -->
	{#if playing && item.media}
		{#if item.media.trim().replaceAll("/", "").endsWith("gif")}
			<img class="flex-1 object-cover" src={item.media} alt={item.title} transition:fade={{ duration: 100 }}>
		{:else}
			<video class="flex-1 object-cover" autoplay loop muted playsinline transition:fade={{ duration: 100 }}>
				<source src={item.media} type={"video/" + item.media.trim().substring(item.media.trim().lastIndexOf(".") + 1)}>
			</video>
		{/if}
	{:else if item.img}
		<img class="flex-1 object-cover" src={item.img} alt={item.title} />
	{/if}
	<!-- Title & Description -->
	<div class="p-2">
		<h1 class="text-2xl font-semibold { item.desc ? "pb-2" : "" }">{item.title}</h1>
		<p class="text-sm md:text-md lg:text-base">{item.desc}</p>
	</div>
</div>