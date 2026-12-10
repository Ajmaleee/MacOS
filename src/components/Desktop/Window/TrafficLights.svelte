<script lang="ts">
	import CloseIcon from '🍎/components/SVG/traffic-lights/CloseSVG.svelte';
	import GreenLight from '🍎/components/SVG/traffic-lights/GreenLight.svelte';
	import MinimizeSvg from '🍎/components/SVG/traffic-lights/MinimizeSVG.svelte';
	import { apps_config } from '🍎/configs/apps/apps-config.ts';
	import { apps, type AppID } from '🍎/state/apps.svelte.ts';

	const {
		app_id,
		on_close_app,
		on_maximize_click,
	}: { app_id: AppID; on_close_app: () => void; on_maximize_click: () => void } = $props();
</script>

<div class="container glass-interactive spring-momentum" class:unfocused={apps.active !== app_id}>
	<button class="close-light glass-button glass-interactive spring-bouncy" onclick={on_close_app} aria-label="Close window"> <CloseIcon /> </button>
	<button class="minimize-light glass-button glass-interactive spring-bouncy" aria-label="Minimize window"> <MinimizeSvg /> </button>
	<button class="stretch-light glass-button glass-interactive spring-bouncy" onclick={on_maximize_click} aria-label="Maximize window">
		<GreenLight expandable={apps_config[app_id].expandable} />
	</button>
</div>

<style>
	.container {
		--button-size: 0.75rem;

		display: flex;
		align-items: center;
		gap: 0.5rem;

		height: 100%;
		padding: 0.125rem 0;

		&.unfocused button {
			opacity: 0.6;
		}

		&:hover button {
			opacity: 1;
		}
	}

	button {
		height: var(--button-size);
		width: var(--button-size);

		border-radius: 50%;

		display: flex;
		align-items: center;
		justify-content: center;

		transition: transform var(--motion-duration-fast) var(--motion-easing-spring-bouncy);

		:global(svg) {
			width: 0.5rem;
			height: 0.5rem;
		}
	}

	.close-light {
		background: linear-gradient(180deg, #ff5f56 0%, #e0443e 100%);
		box-shadow:
			0 0 0 0.5px #e0443e,
			0 0 8px rgba(255, 95, 86, 0.4);
	}

	.stretch-light {
		background: linear-gradient(180deg, #27c93f 0%, #1aab29 100%);
		box-shadow:
			0 0 0 0.5px #1aab29,
			0 0 8px rgba(39, 201, 63, 0.4);

		:global(svg) {
			transform: rotate(90deg);
		}
	}

	.minimize-light {
		background: linear-gradient(180deg, #ffbd2e 0%, #dea123 100%);
		box-shadow:
			0 0 0 0.5px #dea123,
			0 0 8px rgba(255, 189, 46, 0.4);
	}
</style>