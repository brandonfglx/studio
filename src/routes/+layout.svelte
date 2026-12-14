<script lang="ts">
	import '@fontsource/atkinson-hyperlegible/400.css';
	import './layout.css';

	import { onMount, type Snippet } from 'svelte';
	import { loadFavorites } from '#lib/state/favorite.svelte.ts';
	import {
		applySettings,
		loadSettings,
		saveSettings,
		settings
	} from '#lib/state/settings.svelte.ts';

	let { children }: { children: Snippet } = $props();
	let ready = $state(false);

	onMount(() => {
		loadSettings();
		loadFavorites();
		ready = true;

		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const onSystemThemeChange = () => {
			if (settings.theme === 'system') {
				applySettings();
			}
		};

		media.addEventListener('change', onSystemThemeChange);

		return () => media.removeEventListener('change', onSystemThemeChange);
	});

	$effect(() => {
		if (!ready) {
			return;
		}

		applySettings();
		saveSettings();
	});
</script>

<svelte:head>
	<link rel="icon" href="" />
	<title>studio</title>
</svelte:head>

{@render children()}
