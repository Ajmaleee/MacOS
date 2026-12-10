<script lang="ts">
	import { preferences } from '🍎/state/preferences.svelte.ts';

	const { menu }: { menu: any } = $props();
</script>

<section class="container glass-popover glass-refract glass-chromatic glass-specular spring-critical" class:dark={preferences.theme.scheme === 'dark'} style="--corner-radius: 12px;">
	{#each Object.entries(menu) as Array<[any, any]> as [_, val]}
		<button class="menu-item glass-button glass-interactive spring-momentum" disabled={val.disabled} style="--corner-radius: 8px;">
			{val.title}
		</button>
		{#if val.breakAfter}
			<div class="divider"></div>
		{/if}
	{/each}
</section>

<style>
	.container {
		display: block;

		min-width: 16rem;
		width: max-content;

		padding: 0.5rem;

		position: relative;

		user-select: none;
	}

	.menu-item {
		--alpha: 1;

		display: flex;
		align-items: center;
		justify-content: flex-start;

		width: 100%;

		padding: 0.5rem 0.75rem;
		margin: 0.125rem 0.25rem;

		letter-spacing: 0.3px;
		font-weight: 400 !important;
		font-size: 0.875rem !important;
		font-family: var(--system-font-family);

		border-radius: 0.5rem;

		transition:
			background-color var(--motion-duration-fast) var(--motion-easing-decelerate),
			color var(--motion-duration-fast) var(--motion-easing-decelerate);

		color: var(--glass-text-primary);

		&:disabled {
			--alpha: 0.5;
			opacity: 0.5;
			pointer-events: none;
		}

		&:not(:disabled) {
			&:hover,
			&:focus-visible {
				background: var(--system-color-primary);
				color: var(--system-color-primary-contrast);
				font-weight: 500 !important;
			}
		}
	}

	.divider {
		width: 100%;
		height: 0.5px;

		background: linear-gradient(
			90deg,
			transparent 0%,
			rgba(255, 255, 255, 0.3) 50%,
			transparent 100%
		);

		margin: 0.25rem 0;
	}
</style>