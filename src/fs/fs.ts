/**
 * One file-system API, two backends:
 *  - desktop app: the real disk, through Electron IPC
 *  - browser: a small virtual disk kept in localStorage
 */
export type Entry = { name: string; isDir: boolean; size: number; mtime: number };

const d = (window as any).tahoeDesktop;
export const is_desktop = !!d;
export const sep = is_desktop && d.platform === 'win32' ? '\\' : '/';

export const join = (a: string, b: string) => a.replace(/[\\/]+$/, '') + sep + b;
export const basename = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;
export function parent(p: string) {
	const i = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
	if (sep === '\\' && i <= 2) return p.slice(0, i + 1);
	return p.slice(0, i) || '/';
}
export const ext = (n: string) => (n.includes('.') ? n.split('.').pop()!.toLowerCase() : '');

/* ---------- virtual disk ---------- */
type Node = { dir: boolean; text?: string; mtime: number };
const KEY = 'tahoe:vfs';
const HOME = '/Users/guest';

function load(): Record<string, Node> {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || '');
		if (v) return v;
	} catch {}
	const now = Date.now();
	const t: Record<string, Node> = { '/': { dir: true, mtime: now }, '/Users': { dir: true, mtime: now }, [HOME]: { dir: true, mtime: now } };
	for (const f of ['Desktop', 'Documents', 'Downloads', 'Music', 'Pictures']) t[`${HOME}/${f}`] = { dir: true, mtime: now };
	t[`${HOME}/Documents/Welcome.txt`] = { dir: false, text: 'Welcome to Tahoe.\nThis is a virtual disk that lives in your browser.\nInstall the desktop app to browse your real files.', mtime: now };
	return t;
}
let vfs = load();
const save = () => {
	try { localStorage.setItem(KEY, JSON.stringify(vfs)); } catch {}
};
const kids = (dir: string) => Object.keys(vfs).filter((k) => k !== dir && parent(k) === dir);

const virtual = {
	roots: async () => ({ Home: HOME, Desktop: `${HOME}/Desktop`, Documents: `${HOME}/Documents`, Downloads: `${HOME}/Downloads`, Music: `${HOME}/Music`, Pictures: `${HOME}/Pictures` }),
	list: async (p: string): Promise<Entry[]> =>
		kids(p).map((k) => ({ name: basename(k), isDir: vfs[k].dir, size: vfs[k].text?.length ?? 0, mtime: vfs[k].mtime })),
	readText: async (p: string) => vfs[p]?.text ?? '',
	readBytes: async (p: string) => new TextEncoder().encode(vfs[p]?.text ?? '').buffer,
	writeText: async (p: string, t: string) => { vfs[p] = { dir: false, text: t, mtime: Date.now() }; save(); },
	mkdir: async (p: string) => { vfs[p] = { dir: true, mtime: Date.now() }; save(); },
	rename: async (a: string, b: string) => {
		for (const k of Object.keys(vfs)) if (k === a || k.startsWith(a + '/')) { vfs[b + k.slice(a.length)] = vfs[k]; delete vfs[k]; }
		save();
	},
	trash: async (p: string) => { for (const k of Object.keys(vfs)) if (k === p || k.startsWith(p + '/')) delete vfs[k]; save(); },
};

export const fs: typeof virtual = is_desktop ? d.fs : virtual;
export const open_externally = (p: string) => is_desktop && d.openPath(p);
export const quit_app = () => is_desktop && d.quit();

const MIME: Record<string, string> = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', flac: 'audio/flac', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };
export const kind = (n: string) => (['mp3', 'm4a', 'wav', 'ogg', 'flac'].includes(ext(n)) ? 'audio' : ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext(n)) ? 'image' : ['txt', 'md', 'json', 'js', 'ts', 'css', 'html', 'log'].includes(ext(n)) ? 'text' : 'file');
export async function blob_url(p: string) {
	const bytes = await fs.readBytes(p);
	return URL.createObjectURL(new Blob([bytes], { type: MIME[ext(p)] ?? 'application/octet-stream' }));
}
