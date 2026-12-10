<script lang="ts">
	const {
		is_being_dragged,
	}: {
		is_being_dragged: boolean;
	} = $props();
</script>

<section class="container glass-regular glass-refract glass-chromatic" style="--corner-radius: 0 0 12px 12px;">
	<header class="app-window-drag-handle glass-window-titlebar glass-specular" style="--corner-radius: 12px 12px 0 0;"></header>

	<div class="editor-container glass-ultra-thin glass-liquid-edge" style="--corner-radius: 0 0 12px 12px;">
		<iframe
			src="https://stackblitz.com/github/puruvj/macos-web?embed=1&file=src/components/Desktop/Desktop.svelte&hideNavigation=1&theme=dark&view=editor"
			title="VS Code for macOS Web"
		></iframe>
	</div>
</section>

<style>
	.container {
		padding: 1px;

		border-radius: inherit;

		display: grid;
		grid-template-rows: auto 1fr;

		background: var(--glass-regular-bg);
		backdrop-filter: blur(var(--glass-regular-blur)) saturate(var(--glass-regular-saturation));
		border: 1px solid var(--glass-regular-border);
	}

	iframe {
		width: 100%;
		height: 100%;

		border-radius: 0 0 0.75rem 0.75rem;
		border: none;
		background: transparent;
	}

	header {
		padding: 0.5rem 0.75rem;
	}

	:global(.tl-container.vscode) {
		top: 0.6rem;
		left: 0.6rem;
	}
</style>