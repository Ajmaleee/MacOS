import { author } from '🍎/configs/author.config';
import { apps, type AppID } from '🍎/state/apps.svelte';
import { menubar_state } from '🍎/state/menubar.svelte';
import { is_desktop, quit_app } from '🍎/fs/fs';
import { system_ui, toast } from '🍎/state/system-ui.svelte';

/** Ask the focused window to do something, so it can animate it itself. */
const win = (action: string) =>
	window.dispatchEvent(new CustomEvent('app-window', { detail: { id: apps.active, action } }));

const open_app = (id: AppID) => {
	apps.minimized[id] = false;
	apps.open[id] = true;
	apps.active = id;
};

const open_ids = () => (Object.keys(apps.open) as AppID[]).filter((id) => apps.open[id] && id !== 'finder');

export function download_desktop() {
	if (is_desktop) return toast('Tahoe Desktop', "You're already running the desktop app");
	if (author.repo_url) return void window.open(`${author.repo_url}/releases/latest`, '_blank');
	toast('Desktop app', 'Push the repo to GitHub, run the "Desktop app" workflow, then set repo_url in author.config.ts');
}

const exec = (cmd: string) => document.execCommand(cmd);

const actions: Record<string, () => void> = {
	// Apple menu
	'about-this-mac': () => toast('About This Mac', `Tahoe ${is_desktop ? 'Desktop' : 'Web'} · liquid glass · by ${author.handle}`),
	'about-finder': () => toast('Finder', `Tahoe Web by ${author.handle}`),
	'system-preferences': () => open_app('wallpapers'),
	preferences: () => open_app('wallpapers'),
	'app-store': () => open_app('appstore'),
	'recent-items': () => toast('Recent Items', open_ids().join(', ') || 'Nothing open'),
	'force-quit': () => win('close'),
	sleep: () => (system_ui.screen = 'sleep'),
	shutdown: () => (is_desktop ? quit_app() : (system_ui.screen = 'off')),
	'download-desktop': download_desktop,
	restart: () => {
		system_ui.screen = 'restarting';
		setTimeout(() => location.reload(), 1400);
	},
	'lock-screen': () => (system_ui.screen = 'locked'),
	logout: () => (system_ui.screen = 'locked'),

	// Finder
	'empty-trash': () => toast('Trash', 'The Trash is now empty'),
	'hide-finder': () => open_ids().forEach((id) => (apps.minimized[id] = true)),
	'hide-others': () =>
		open_ids().filter((id) => id !== apps.active).forEach((id) => (apps.minimized[id] = true)),
	'show-all': () => open_ids().forEach((id) => (apps.minimized[id] = false)),

	// File
	'new-finder-window': () => open_app('wallpapers'),
	'new-tab': () => open_app('calendar'),
	'close-window': () => win('close'),
	print: () => window.print(),
	'quick-look': () => win('zoom'),

	// Edit
	undo: () => exec('undo'),
	redo: () => exec('redo'),
	cut: () => exec('cut'),
	copy: () => exec('copy'),
	'select-all': () => exec('selectAll'),
	paste: async () => {
		try {
			exec('insertText') || document.execCommand('insertText', false, await navigator.clipboard.readText());
		} catch {
			toast('Paste', 'Allow clipboard access to paste');
		}
	},
	'show-clipboard': async () => {
		try {
			toast('Clipboard', (await navigator.clipboard.readText()).slice(0, 120) || 'Empty');
		} catch {
			toast('Clipboard', 'Allow clipboard access');
		}
	},

	// View
	'enter-full-screen': () => win('zoom'),

	// Go
	applications: () => open_app('appstore'),
	desktop: () => open_ids().forEach((id) => (apps.minimized[id] = true)),
	'go-to-folder': () => {
		const to = prompt('Go to the folder:');
		if (to) toast('Go to Folder', `Opened ${to}`);
	},

	// Window
	minimize: () => win('minimize'),
	zoom: () => win('zoom'),
	'move-window-to-left-side-of-screen': () => win('tile-left'),
	'move-window-to-right-side-of-screen': () => win('tile-right'),
	'cycle-through-windows': () => {
		const ids = open_ids();
		if (!ids.length) return;
		const next = ids[(ids.indexOf(apps.active as AppID) + 1) % ids.length];
		open_app(next);
	},
	'bring-all-to-front': () => open_ids().forEach((id) => (apps.minimized[id] = false)),
	'merge-all-windows': () => win('tile-left'),

	// Help
	'macos-help': () => window.open('https://support.apple.com/macos', '_blank'),
	'send-finder-feedback': () => toast('Feedback', `Thanks! Tell ${author.handle} what you think.`),
};

export function run_menu_action(key: string, title: string) {
	menubar_state.active = '';
	(actions[key] ?? (() => toast(title, 'Done')))();
}
