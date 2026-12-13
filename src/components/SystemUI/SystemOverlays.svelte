<script lang="ts">
	import { glass } from '🍎/glass/glass';
	import { system_ui } from '🍎/state/system-ui.svelte';
	import { preferences } from '🍎/state/preferences.svelte';

	let now = $state(new Date());
	$effect(() => {
		const t = setInterval(() => (now = new Date()), 1000);
		return () => clearInterval(t);
	});

	const wake = () => {
		if (system_ui.screen !== 'restarting') system_ui.screen = 'on';
	};
</script>

<!-- brightness -->
<div class="dim" style:opacity={(100 - system_ui.brightness) / 100}></div>

<!-- notifications -->
<div class="toasts">
	{#each system_ui.toasts as t (t.id)}
		<div class="toast glass-dense" use:glass={{ material: 'frosted', radius: 24, interactive: false }}>
			<b>{t.title}</b>
			{#if t.body}<span>{t.body}</span>{/if}
		</div>
	{/each}
</div>

{#if system_ui.screen !== 'on'}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="screen {system_ui.screen}" onclick={wake}>
		{#if system_ui.screen === 'locked'}
			<time>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>
			<p>{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p>
			<span class="hint glass" use:glass={{ material: 'clear', radius: 'pill' }}>Click to unlock</span>
		{:else if system_ui.screen === 'off'}
			<span class="hint">Click to power on</span>
		{/if}
	</div>
{/if}

<style>
	.dim { position: fixed; inset: 0; background: #000; pointer-events: none; z-index: 9990; transition: opacity 200ms; }
	.toasts { position: fixed; top: 2.2rem; right: 0.8rem; z-index: 9995; display: grid; gap: 0.5rem; justify-items: end; pointer-events: none; }
	.toast {
		min-width: 15rem; max-width: 22rem; padding: 0.7rem 1rem; border-radius: 1.5rem; display: grid; gap: 0.1rem;
		color: var(--system-color-dark); font-family: var(--system-font-family); font-size: 0.85rem;
		animation: toast-in 700ms var(--ease-spring) both;
	}
	.toast span { opacity: 0.75; }
	@keyframes toast-in { from { opacity: 0; translate: 40px -12px; scale: 0.8; filter: blur(8px); } }

	.screen { position: fixed; inset: 0; z-index: 9999; display: grid; place-content: center; justify-items: center; color: white; font-family: var(--system-font-family); animation: wake 600ms var(--ease-out) both; }
	.sleep, .off, .restarting { background: #000; }
	.locked { background: rgb(0 0 0 / 0.28); backdrop-filter: blur(40px) saturate(1.6); }
	.restarting::after { content: ''; width: 1.6rem; height: 1.6rem; border: 2px solid #fff4; border-top-color: #fff; border-radius: 50%; animation: spin 0.9s linear infinite; }
	time { font-size: 6.5rem; font-weight: 600; letter-spacing: -0.03em; line-height: 1; }
	p { font-size: 1.4rem; opacity: 0.85; margin-bottom: 3rem; }
	.hint { padding: 0.6rem 1.4rem; border-radius: 99px; font-size: 0.9rem; opacity: 0.8; }
	@keyframes wake { from { opacity: 0; } }
	@keyframes spin { to { rotate: 360deg; } }
</style>
