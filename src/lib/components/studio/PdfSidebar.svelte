<script lang="ts">
	let {
		name = '',
		url = null,
		error = '',
		onFile,
		onClear,
		onClose
	}: {
		name: string;
		url: string | null;
		error?: string;
		onFile: (file: File) => void;
		onClear: () => void;
		onClose: () => void;
	} = $props();

	let input: HTMLInputElement | undefined = $state();

	function pick(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0];

		if (file) {
			onFile(file);
		}

		target.value = '';
	}

	function choose() {
		input?.click();
	}
</script>

<aside
	class="flex min-h-80 flex-col overflow-hidden rounded-2xl border border-general-dark/10 bg-secondary-light lg:h-full dark:border-general-light/10 dark:bg-secondary-dark"
	aria-label="PDF Sidebar"
>
	<div
		class="flex min-w-0 items-center gap-2 border-b border-general-dark/10 px-3 py-2 dark:border-general-light/10"
	>
		<h2 class="min-w-0 flex-1 truncate font-semibold" title={name || 'PDF Reference'}>
			{name || 'PDF Reference'}
		</h2>

		<button
			type="button"
			class="rounded-full px-2 py-1 font-semibold hover:bg-header/20"
			onclick={choose}
		>
			{url ? 'Replace' : name ? 'Re-attach' : 'Attach'}
		</button>

		{#if url}
			<a
				href={url}
				target="_blank"
				rel="external noreferrer"
				class="rounded-full px-2 py-1 font-semibold hover:bg-header/20"
			>
				Open
			</a>
		{/if}

		<button
			type="button"
			class="rounded-full px-2 py-1 text-lg leading-none hover:bg-header/20"
			aria-label="Close PDF Sidebar"
			onclick={onClose}
		>
			✕
		</button>
	</div>

	<input
		bind:this={input}
		type="file"
		accept="application/pdf,.pdf"
		class="sr-only"
		onchange={pick}
		aria-label="Choose a PDF File"
	/>

	<div class="relative min-h-72 flex-1 bg-general-light dark:bg-general-dark">
		{#if url}
			<iframe
				src={url}
				title={`PDF: ${name || 'Reference'}`}
				class="h-full min-h-72 w-full"
				referrerpolicy="no-referrer"
			></iframe>
		{:else}
			<div class="flex h-full min-h-72 flex-col items-center justify-center gap-3 p-6 text-center">
				<p class="text-lg">
					{name
						? `${name} is not loaded in this session.`
						: 'Attach a PDF to reference while you are drafting'}
				</p>
				<button
					type="button"
					class="rounded-full bg-tertiary-light px-3 py-1 hover:bg-tertiary-dark/70 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
					onclick={choose}
				>
					{name ? 'Re-attach PDF' : 'Choose PDF'}
				</button>
			</div>
		{/if}
	</div>

	{#if error}
		<p class="border-t border-red-500/20 px-3 py-2 text-red-700 dark:text-red-300" role="alert">
			{error}
		</p>
	{/if}

	{#if name}
		<div
			class="flex justify-end border-t border-general-dark/10 px-3 py-2 dark:border-general-light/10"
		>
			<button
				type="button"
				class="rounded-full px-2 py-1 font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300"
				onclick={onClear}
			>
				Remove PDF
			</button>
		</div>
	{/if}
</aside>
