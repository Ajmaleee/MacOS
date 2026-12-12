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
		on_minimize_click,
	}: {
		app_id: AppID;
		on_close_app: () => void;
		on_maximize_click: () => void;
		on_minimize_click: () => void;
	} = $props();
</script>

<div class="container" class:unfocused={apps.active !== app_id}>
	<button class="close-light" onclick={on_close_app}> <CloseIcon /> </button>
	<button class="minimize-light" onclick={on_minimize_click}> <MinimizeSvg /> </button>
	<button class="stretch-light" onclick={on_maximize_click}>
		<GreenLight expandable={apps_config[app_id].expandable} />
	</button>
</div>

<style>
	.container {
		--button-size: 0.95rem;

		/* // pointer-events: none; */

		display: grid;
		grid-template-columns: repeat(3, var(--button-size));
		align-items: center;
		gap: 0.5rem;

		height: 100%;

		&.unfocused button {
			--bgcolor: #b6b6b7;
			--border-color: hsla(var(--system-color-dark-hsl), 0.5);
		}

		:global(svg) {
			opacity: 0;
		}

		&:hover {
			button {
				transform: scale(1.12);
			}

			:global(svg) {
				opacity: 1;
			}
		}
	}

	button {
		height: var(--button-size);
		width: var(--button-size);

		border-radius: 50%;

		/* glossy bead: lit from above, shaded below, rim of light */
		background:
			radial-gradient(circle at 50% 8%, rgb(255 255 255 / 0.65), transparent 55%),
			var(--bgcolor);
		box-shadow:
			inset 0 0 0 0.5px var(--border-color),
			inset 0 -1.5px 2px rgb(0 0 0 / 0.14),
			0 1px 2px rgb(0 0 0 / 0.22);

		transition: transform 380ms var(--ease-bounce);
	}

	button:active {
		transform: scale(0.88) !important;
	}

	.close-light {
		--bgcolor: #ff5f57;
		--border-color: #e0443e;
	}

	.stretch-light {
		--bgcolor: #28c840;
		--border-color: #1aab29;

		:global(svg) {
			transform: rotate(90deg);
		}
	}

	.minimize-light {
		--bgcolor: #febc2e;
		--border-color: #dea123;
	}
</style>
