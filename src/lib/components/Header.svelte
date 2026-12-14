<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type NavItem from '#lib/model/Header.svelte.ts';

	let { headers }: { headers: NavItem[] } = $props();

	function isActive(href: string): boolean {
		return page.url.pathname.endsWith(href);
	}
</script>

<header
	class="m-2 flex max-h-full max-w-full flex-row rounded-[999px] bg-secondary-light px-4 py-1 font-mono backdrop-blur-2xl dark:bg-header-dark"
>
	<a href={resolve('/')} class="text-2xl font-semibold">studio</a>
	<nav class="flex flex-1 items-center justify-end gap-[max(0.5rem,1vw)]" aria-label="Main">
		{#each headers as header (header.href)}
			<a
				href={resolve(header.href)}
				class="rounded-full px-2 py-1 text-sm transition-colors hover:bg-general-dark/10 dark:hover:bg-general-light/10"
				aria-current={isActive(header.href) ? 'page' : undefined}
			>
				{header.title}
			</a>
		{/each}
	</nav>
</header>
