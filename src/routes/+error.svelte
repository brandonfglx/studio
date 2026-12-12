<script lang="ts">
    import Header from "#lib/components/Header.svelte";
    import { headers } from "#lib/model/Header.svelte.ts";
</script>

<div class="flex min-h-dvh flex-col">
	<Header {headers} />
	<div class="flex-1 flex flex-col font-mono justify-center align-center gap-8 text-center">
		<h1 class="text-9xl font-bold">	
			Whoops!
		</h1>
		<p class="text-2xl">
			Something went wrong.
		</p>
		<a href="/" class="font-base">Back to Dashboard</a>
	</div>
</div>