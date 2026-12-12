<script lang="ts">
	type Note = { id: number; text: string };
	const load = (): Note[] => {
		try { return JSON.parse(localStorage.getItem('tahoe:notes') || '') } catch { return [{ id: 1, text: 'Welcome to Notes\nEverything you type is saved on this device.' }] }
	};
	let notes = $state<Note[]>(load());
	let current = $state(notes[0]?.id ?? 0);
	const note = $derived(notes.find((n) => n.id === current));
	$effect(() => { try { localStorage.setItem('tahoe:notes', JSON.stringify(notes)) } catch {} });
	const title = (n: Note) => n.text.split('\n')[0] || 'New Note';
	function add() { const id = Date.now(); notes.unshift({ id, text: '' }); current = id; }
	function remove() { notes = notes.filter((n) => n.id !== current); current = notes[0]?.id ?? 0; }
</script>

<div class="notes">
	<aside class="app-window-drag-handle">
		<div class="bar"><button onclick={add} aria-label="New note">＋</button><button onclick={remove} aria-label="Delete note">⌫</button></div>
		{#each notes as n (n.id)}
			<button class="item" class:on={n.id === current} onclick={() => (current = n.id)}>
				<b>{title(n)}</b><small>{n.text.split('\n')[1] || 'No additional text'}</small>
			</button>
		{/each}
	</aside>
	<main>
		{#if note}<textarea bind:value={note.text} placeholder="Start typing…"></textarea>{:else}<p>No note selected</p>{/if}
	</main>
</div>

<style>
	.notes { display: grid; grid-template-columns: 13rem 1fr; height: 100%; border-radius: inherit; background: hsla(var(--system-color-light-hsl), 0.82); backdrop-filter: blur(30px); color: var(--system-color-dark); font-family: var(--system-font-family); }
	aside { padding: 3.2rem 0.5rem 0.5rem; display: grid; align-content: start; gap: 0.2rem; margin: 0.5rem 0 0.5rem 0.5rem; border-radius: 1.4rem; background: hsla(var(--system-color-light-hsl), 0.45); box-shadow: inset 0 1px 0 #fff6; overflow: auto; position: relative; }
	.bar { position: absolute; top: 0.6rem; right: 0.7rem; display: flex; gap: 0.3rem; }
	.bar button { width: 1.7rem; height: 1.7rem; border-radius: 50%; background: #fff5; transition: transform 380ms var(--ease-bounce); } .bar button:active { transform: scale(0.85); }
	.item { text-align: left; padding: 0.5rem 0.7rem; border-radius: 0.9rem; display: grid; transition: background-color 250ms; }
	.item.on { background: hsl(var(--system-color-primary-hsl, 45 100% 50%) / 0.85); color: white; }
	small { opacity: 0.7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	textarea { width: 100%; height: 100%; padding: 3.2rem 1.4rem 1rem; resize: none; background: none; border: 0; outline: 0; font: inherit; font-size: 1rem; line-height: 1.6; color: inherit; }
	main { min-width: 0; }
</style>
