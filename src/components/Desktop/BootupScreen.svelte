<script lang="ts">
	import { onMount } from 'svelte';
	import { quintInOut } from 'svelte/easing';
	import { tweened } from 'svelte/motion';
	import AppleIcon from '~icons/mdi/apple';
	import { elevation } from '🍎/actions';
	import { fade_out } from '🍎/helpers/fade.ts';
	import { sleep } from '🍎/helpers/sleep';

	let hidden_splash_screen = $state(false);
	let progress_val = tweened(100, { duration: 3000, easing: quintInOut });

	onMount(async () => {
		$progress_val = 0;
		await sleep(3000);
		hidden_splash_screen = true;
	});
</script>

{#if !(hidden_splash_screen || import.meta.env.DEV)}
	<div out:fade_out={{ duration: 500 }} class="splash-screen glass-ultra-thick glass-refract glass-chromatic glass-caustic" use:elevation={'bootup-screen'}>
		<AppleIcon class="glass-specular" />

		<div
			class="progress glass-ultra-thin glass-liquid-edge"
			role="progressbar"
			aria-valuenow={100 - $progress_val}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuetext="Loading up macOS Web"
			style="--corner-radius: 50px;"
		>
			<div class="indicator glass-specular spring-bouncy" style:translate="-{$progress_val}% 0" style="--corner-radius: 50px;"></div>
		</div>
	</div>
{/if}

<!-- iframe => firefox support: will always make sound available on start or F5 -->
{#if import.meta.env.PROD}
	<iframe id="audio" src="/sounds/mac-startup-sound.mp3" allow="autoplay" title="hello"></iframe>
{/if}

<style>
	.splash-screen {
		position: fixed;
		top: 0;
		bottom: 0;

		height: 100vh;
		width: 100vw;

		cursor: none;

		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 2rem;

		animation-fill-mode: forwards;

		background: radial-gradient(
			ellipse at center,
			rgba(20, 20, 30, 1) 0%,
			rgba(0, 0, 0, 1) 100%
		);

		:global(svg) {
			font-size: 100px;
			color: white;
			filter: drop-shadow(0 0 30px rgba(255, 255, 255, 0.3));
		}
	}

	.progress {
		border-radius: 50px;

		height: 4px;
		width: 200px;

		overflow-x: hidden;
	}

	.indicator {
		background: linear-gradient(
			90deg,
			var(--system-color-primary) 0%,
			color-mix(in srgb, var(--system-color-primary) 70%, white) 100%
		);

		box-shadow:
			0 0 8px var(--system-color-primary),
			0 0 16px var(--system-color-primary);

		border-radius: inherit;

		width: 100%;
		height: 100%;

		transform: translateX(-0%);
	}

	#audio {
		position: absolute;
		z-index: -9999;

		display: none;
	}
</style>