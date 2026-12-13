<script lang="ts">
	import type { Snippet } from 'svelte';
	import { SPRINGS, spring_ease } from '🍎/glass/motion';
	import { click_outside, elevation, portal, trapFocus } from '🍎/actions';
	import { glass } from '🍎/glass/glass';
	import { fade_out } from '🍎/helpers/fade.ts';
	import { preferences } from '🍎/state/preferences.svelte.ts';

	const {
		backdrop_dismiss = true,
		on_close,
		on_open,
		children,
	}: {
		backdrop_dismiss?: boolean;
		on_open?: () => void;
		on_close?: (message: string) => void;
		children: Snippet<[]>;
	} = $props();

	let is_open = $state<boolean>();

	export function open() {
		is_open = true;
		on_open();
	}

	export function close(message?: string) {
		is_open = false;

		on_close(message);

		return message;
	}

	function dialog_open_transition(
		_: HTMLElement,
		{ duration = preferences.reduced_motion ? 0 : 250 }: SvelteTransitionConfig = {},
	): SvelteTransitionReturnType {
		return {
			duration,
			easing: spring_ease(SPRINGS.dialog, 0.7),
			css: (t) => `transform: scale(${0.86 + 0.14 * t}); opacity: ${Math.min(1, t * 2)}`,
		};
	}
</script>

{#if is_open}
	<section class="overlay" use:portal={'#windows-area'} use:elevation={'system-dialog'}>
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div
			class="dialog glass-dense"
			class:dark={preferences.theme.scheme === 'dark'}
			tabindex={0}
			role="dialog"
			aria-labelledby="info-title"
			aria-describedby="info-description"
			in:dialog_open_transition
			out:fade_out
			use:trapFocus
			use:glass={{ material: 'frosted', radius: 32, interactive: false }}
			use:click_outside={() => backdrop_dismiss && close()}
			onclick={(e) => e.stopPropagation()}
		>
			{@render children?.()}
		</div>
	</section>
{/if}

<style>
	.overlay {
		position: sticky;
		top: 0;
		left: 0;

		height: 100%;
		width: 100%;

		display: grid;
		place-items: center;
	}

	.dialog {
		padding: 1.5rem;
		will-change: transform;
		border-radius: 2rem;
	}
	.overlay {
		background: rgb(0 0 0 / 0.12);
	}
</style>
