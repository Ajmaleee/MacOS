<script lang="ts">
	import { apps, type AppID } from '🍎/state/apps.svelte';
	import { preferences } from '🍎/state/preferences.svelte';
	import { apps_config } from '🍎/configs/apps/apps-config';
	let lines = $state<string[]>(['Tahoe Web terminal. Type "help".']);
	let input = $state('');
	let box: HTMLElement;
	const run = (c: string) => {
		const [cmd, ...a] = c.trim().split(/\s+/);
		switch (cmd) {
			case '': return;
			case 'help': return ['help  clear  date  echo  whoami  ls  open <app>  theme <light|dark>  glass <clear|regular|tinted>  neofetch'].join('');
			case 'clear': lines = []; return;
			case 'date': return new Date().toString();
			case 'echo': return a.join(' ');
			case 'whoami': return 'ajmaleee__';
			case 'ls': return Object.keys(apps_config).join('  ');
			case 'open': { const id = a[0] as AppID; if (!(id in apps_config)) return `open: no app named ${id}`; apps.minimized[id] = false; apps.open[id] = true; apps.active = id; return `Opening ${id}…`; }
			case 'theme': if (a[0] === 'light' || a[0] === 'dark') { preferences.theme.scheme = a[0]; return `theme: ${a[0]}`; } return 'usage: theme <light|dark>';
			case 'glass': if (['clear', 'regular', 'tinted'].includes(a[0])) { preferences.glass_look = a[0] as any; return `glass: ${a[0]}`; } return 'usage: glass <clear|regular|tinted>';
			case 'neofetch': return ['  Tahoe Web', '  OS: macOS Tahoe (web)', '  Shell: tw-sh', `  Glass: ${preferences.glass_look}`, `  Motion: ${preferences.reduced_motion ? 'reduced' : 'full'}`].join('\n');
			default: return `tw-sh: command not found: ${cmd}`;
		}
	};
	function submit() {
		lines.push(`❯ ${input}`);
		const out = run(input);
		if (out) lines.push(out);
		input = '';
		queueMicrotask(() => box.scrollTo({ top: 1e6, behavior: 'smooth' }));
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="term" bind:this={box} onclick={() => box.querySelector('input')?.focus()}>
	<div class="app-window-drag-handle top"></div>
	{#each lines as l}<pre>{l}</pre>{/each}
	<form onsubmit={(e) => { e.preventDefault(); submit(); }}><span>❯</span><input bind:value={input} spellcheck="false" autocomplete="off" /></form>
</div>

<style>
	.term { height: 100%; overflow: auto; padding: 3rem 1.1rem 1rem; border-radius: inherit; background: rgb(14 16 24 / 0.82); backdrop-filter: blur(30px) saturate(1.6); color: #d7e3ff; font: 13px/1.55 ui-monospace, 'SF Mono', Menlo, monospace; }
	.top { position: absolute; inset: 0 0 auto; height: 2.8rem; }
	pre { white-space: pre-wrap; margin: 0; animation: ln 300ms var(--ease-out) both; font: inherit; }
	@keyframes ln { from { opacity: 0; translate: 0 4px; } }
	form { display: flex; gap: 0.5rem; } span { color: #6ee7a8; }
	input { flex: 1; background: none; border: 0; outline: 0; color: inherit; font: inherit; }
</style>
