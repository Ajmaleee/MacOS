export type Track = { name: string; url: string };
export const music = $state({ queue: [] as Track[], index: -1, playing: false });
export function play_track(t: Track) {
	let i = music.queue.findIndex((q) => q.name === t.name);
	if (i < 0) i = music.queue.push(t) - 1;
	music.index = i;
	music.playing = true;
}
