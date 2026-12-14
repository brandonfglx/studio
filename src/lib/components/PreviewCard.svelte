<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import type Studio from '#lib/model/Studios.svelte.ts';
	import { isFavorite, toggleFavorite } from '#lib/state/favorite.svelte.ts';
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';

	let playing = $state(false);
	let { item }: { item: Studio } = $props();

	let card: HTMLDivElement;

	onMount(() => {
		const enter = () => {
			playing = true;
		};
		const leave = () => {
			playing = false;
		};

		card.addEventListener('mouseenter', enter);
		card.addEventListener('mouseleave', leave);

		return () => {
			card.removeEventListener('mouseenter', enter);
			card.removeEventListener('mouseleave', leave);
		};
	});
</script>

<div
	class="relative flex min-h-64 w-72 max-w-full shrink-0 snap-start flex-col rounded-2xl bg-secondary-light p-2 font-mono hover:cursor-pointer lg:min-h-72 dark:bg-secondary-dark"
	bind:this={card}
>
	<a
		href={resolve(item.href)}
		class="absolute inset-0 rounded-2xl"
		aria-label={`Open ${item.title}`}
	>
		<span class="sr-only">Open {item.title}</span>
	</a>
	<button
		type="button"
		class={`absolute top-2 right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-general-light/80 backdrop-blur transition-colors dark:bg-general-dark/80 ${isFavorite(item.kind) ? 'text-amber-500 dark:text-amber-400' : 'text-general-dark/60 dark:text-general-light/70'}`}
		aria-pressed={isFavorite(item.kind)}
		aria-label={`${isFavorite(item.kind) ? 'Remove' : 'Favorite'} ${item.title}`}
		title={`${isFavorite(item.kind) ? 'Remove' : 'Favorite'} ${item.title}`}
		onclick={(event) => {
			event.stopPropagation();
			toggleFavorite(item.kind);
		}}
	>
		<svg
			viewBox="0 0 24 24"
			class="h-6 w-6"
			fill={isFavorite(item.kind) ? 'currentColor' : 'none'}
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<polygon
				points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
			/>
		</svg>
	</button>
	<!-- Image/GIF -->
	{#if playing && item.media}
		{#if item.media.trim().replaceAll('/', '').endsWith('gif')}
			<img
				class="flex-1 object-cover text-center"
				src={asset(item.media)}
				alt={item.title}
				transition:fade={{ duration: 100 }}
			/>
		{:else}
			<video
				class="flex-1 object-cover text-center"
				autoplay
				loop
				muted
				playsinline
				transition:fade={{ duration: 100 }}
			>
				<source
					src={asset(item.media)}
					type={'video/' + item.media.trim().substring(item.media.trim().lastIndexOf('.') + 1)}
				/>
			</video>
		{/if}
	{:else if item.img}
		<img class="flex-1 object-cover text-center" src={asset(item.img)} alt={item.title} />
	{/if}
	<!-- Title & Description -->
	<div class="p-2">
		<h2 class="text-2xl font-semibold {item.desc ? 'pb-2' : ''}">{item.title}</h2>
		<p class="text-sm">{item.desc}</p>
	</div>
</div>
