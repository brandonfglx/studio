<script lang="ts">
	import Header from '#lib/components/Header.svelte';
	import { headers } from '#lib/model/Header.svelte.ts';
	import { resolve } from '$app/paths';
</script>

<div class="flex min-h-dvh flex-col">
	<Header {headers} />
	<div class="flex flex-1 flex-col items-center justify-center gap-8 text-center font-mono">
		<h1 class="text-9xl font-bold">Whoops!</h1>
		<p class="text-4xl">Something went wrong.</p>
		<a href={resolve('/')} class="text-sm">Back to Dashboard</a>
	</div>
</div>
