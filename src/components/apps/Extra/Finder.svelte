<script lang="ts">
	import { onMount } from 'svelte';
	import { apps } from '🍎/state/apps.svelte';
	import { play_track } from '🍎/state/music.svelte';
	import { toast } from '🍎/state/system-ui.svelte';
	import { basename, blob_url, ext, fs, is_desktop, join, kind, open_externally, parent, type Entry } from '🍎/fs/fs';

	function focus_select(n: HTMLInputElement) {
		requestAnimationFrame(() => { n.focus(); n.select(); });
	}

	let roots = $state<Record<string, string>>({});
	let path = $state('');
	let entries = $state<Entry[]>([]);
	let back = $state<string[]>([]);
	let fwd = $state<string[]>([]);
	let sel = $state('');
	let view = $state<'icons' | 'list'>('icons');
	let preview = $state<{ type: 'image' | 'text'; src: string; name: string } | null>(null);
	let renaming = $state('');
	let draft = $state('');

	const sorted = $derived([...entries].sort((a, b) => Number(b.isDir) - Number(a.isDir) || a.name.localeCompare(b.name)));

	async function refresh() {
		try { entries = await fs.list(path); } catch { entries = []; toast('Finder', 'Could not open that folder'); }
	}
	async function go(p: string, push = true) {
		if (push && path) { back.push(path); fwd = []; }
		path = p; sel = ''; await refresh();
	}
	onMount(async () => { roots = await fs.roots(); await go(roots.Home, false); });

	async function open(e: Entry) {
		const full = join(path, e.name);
		if (e.isDir) return go(full);
		const k = kind(e.name);
		if (k === 'audio') { play_track({ name: e.name, url: await blob_url(full) }); apps.open.music = true; apps.minimized.music = false; apps.active = 'music'; }
		else if (k === 'image') preview = { type: 'image', src: await blob_url(full), name: e.name };
		else if (k === 'text') preview = { type: 'text', src: (await fs.readText(full)).slice(0, 20000), name: e.name };
		else if (is_desktop) open_externally(full);
		else toast(e.name, 'No preview available in the browser');
	}
	async function new_folder() {
		let n = 'untitled folder', i = 1;
		while (entries.some((e) => e.name === n)) n = `untitled folder ${++i}`;
		await fs.mkdir(join(path, n)); await refresh(); sel = n; start_rename();
	}
	function start_rename() { if (sel) { renaming = sel; draft = sel; } }
	async function finish_rename() {
		if (renaming && draft && draft !== renaming) { await fs.rename(join(path, renaming), join(path, draft)); sel = draft; }
		renaming = ''; await refresh();
	}
	async function trash() { if (!sel) return; await fs.trash(join(path, sel)); sel = ''; toast('Moved to Trash', sel); await refresh(); }
	const icon = (e: Entry) => (e.isDir ? '📁' : { audio: '🎵', image: '🖼️', text: '📄', file: '📦' }[kind(e.name)]);
	const size = (n: number) => (n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : n > 1e3 ? Math.round(n / 1e3) + ' KB' : n + ' B');
</script>

<div class="finder">
	<aside class="app-window-drag-handle">
		<small>Favorites</small>
		{#each Object.entries(roots) as [name, p]}
			<button class:on={path === p} onclick={() => go(p)}><span>{{ Home: '🏠', Desktop: '🖥️', Documents: '📄', Downloads: '⬇️', Music: '🎵', Pictures: '🖼️' }[name]}</span>{name}</button>
		{/each}
	</aside>

	<main>
		<header class="app-window-drag-handle">
			<button disabled={!back.length} onclick={() => { fwd.push(path); go(back.pop()!, false); }} aria-label="Back">‹</button>
			<button disabled={!fwd.length} onclick={() => { back.push(path); go(fwd.pop()!, false); }} aria-label="Forward">›</button>
			<h2>{basename(path) || '/'}</h2>
			<span class="sp"></span>
			<button onclick={() => (view = view === 'icons' ? 'list' : 'icons')} aria-label="Toggle view">{view === 'icons' ? '☰' : '▦'}</button>
			<button onclick={new_folder} aria-label="New folder">＋</button>
			<button disabled={!sel} onclick={start_rename} aria-label="Rename">✎</button>
			<button disabled={!sel} onclick={trash} aria-label="Move to Trash">🗑</button>
			<button disabled={path === parent(path)} onclick={() => go(parent(path))} aria-label="Up">↑</button>
		</header>

		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<section class="files {view}" onclick={() => (sel = '')}>
			{#each sorted as e, i (e.name)}
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div class="f" class:on={sel === e.name} style="--i:{Math.min(i, 20)}" onclick={(ev) => { ev.stopPropagation(); sel = e.name; }} ondblclick={() => open(e)}>
					<span class="ic">{icon(e)}</span>
					{#if renaming === e.name}
						<input use:focus_select bind:value={draft} onblur={finish_rename} onkeydown={(k) => k.key === 'Enter' && finish_rename()} onclick={(ev) => ev.stopPropagation()} />
					{:else}<b>{e.name}</b>{/if}
					{#if view === 'list'}<small>{e.isDir ? '--' : size(e.size)}</small><small>{ext(e.name) || 'folder'}</small>{/if}
				</div>
			{:else}<p class="empty">This folder is empty</p>{/each}
		</section>
		<footer>{entries.length} items · {is_desktop ? 'real disk' : 'virtual disk'}</footer>
	</main>

	{#if preview}
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="lb" onclick={() => (preview = null)}>
			{#if preview.type === 'image'}<img src={preview.src} alt={preview.name} />{:else}<pre>{preview.src}</pre>{/if}
		</div>
	{/if}
</div>

<style>
	.finder { position: relative; display: grid; grid-template-columns: 12.5rem 1fr; height: 100%; border-radius: inherit; background: hsla(var(--system-color-light-hsl), 0.8); backdrop-filter: blur(30px) saturate(1.6); color: var(--system-color-dark); font-family: var(--system-font-family); font-size: 0.85rem; overflow: hidden; }
	aside { margin: 0.5rem 0 0.5rem 0.5rem; padding: 3.3rem 0.5rem 0.5rem; display: grid; align-content: start; gap: 0.1rem; border-radius: 1.5rem; background: hsla(var(--system-color-light-hsl), 0.45); box-shadow: inset 0 1px 0 #fff6; }
	aside small { opacity: 0.55; padding: 0 0.6rem 0.3rem; font-weight: 600; }
	aside button { display: flex; gap: 0.5rem; align-items: center; padding: 0.38rem 0.6rem; border-radius: 0.9rem; text-align: left; transition: background-color 250ms; }
	aside button.on { background: hsla(var(--system-color-dark-hsl), 0.14); }
	main { display: grid; grid-template-rows: auto 1fr auto; min-width: 0; }
	header { display: flex; align-items: center; gap: 0.35rem; padding: 0.7rem 0.8rem 0.5rem 0.6rem; }
	header h2 { font-size: 0.95rem; font-weight: 600; margin-left: 0.4rem; } .sp { flex: 1; }
	header button { width: 2rem; height: 2rem; border-radius: 50%; background: hsla(var(--system-color-light-hsl), 0.55); box-shadow: inset 0 1px 0 #fff8, 0 1px 3px #0002; transition: transform 380ms var(--ease-bounce), opacity 200ms; }
	header button:active:not(:disabled) { transform: scale(0.85); } header button:disabled { opacity: 0.35; }
	.files { overflow: auto; padding: 0.5rem 0.8rem; align-content: start; }
	.files.icons { display: grid; grid-template-columns: repeat(auto-fill, 5.6rem); gap: 0.4rem; }
	.files.list { display: grid; gap: 1px; }
	.f { animation: pop 420ms var(--ease-spring) both; animation-delay: calc(var(--i) * 18ms); border-radius: 0.9rem; transition: background-color 200ms; cursor: default; }
	.icons .f { display: grid; justify-items: center; gap: 0.2rem; padding: 0.5rem 0.2rem; text-align: center; } .icons .ic { font-size: 2.6rem; line-height: 1; } .icons b { font-weight: 400; word-break: break-word; font-size: 0.78rem; }
	.list .f { display: grid; grid-template-columns: 1.6rem 1fr 5rem 5rem; align-items: center; padding: 0.3rem 0.6rem; } .list .ic { font-size: 1.1rem; } .list b { font-weight: 400; }
	.f.on { background: hsl(var(--system-color-primary-hsl, 211 100% 50%) / 0.85); color: white; }
	.f input { width: 100%; font: inherit; border-radius: 6px; padding: 2px 4px; color: #111; }
	small { opacity: 0.6; } footer { padding: 0.4rem 1rem 0.6rem; opacity: 0.55; font-size: 0.75rem; text-align: center; }
	.empty { opacity: 0.5; grid-column: 1/-1; text-align: center; padding: 3rem; }
	.lb { position: absolute; inset: 0; display: grid; place-items: center; background: #000c; animation: fade 300ms both; z-index: 5; overflow: auto; }
	.lb img { max-width: 92%; max-height: 92%; border-radius: 1.2rem; animation: pop 520ms var(--ease-spring) both; } .lb pre { color: #eee; max-width: 90%; white-space: pre-wrap; font: 12px/1.6 ui-monospace, Menlo, monospace; }
	@keyframes pop { from { opacity: 0; scale: 0.9; } } @keyframes fade { from { opacity: 0; } }
</style>
