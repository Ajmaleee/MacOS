import { create_app_config } from '🍎/helpers/create-app-config.ts';
import { author } from '../author.config.ts';

const wallpapers = create_app_config({
	title: 'Wallpapers',
	resizable: true,

	height: 600,
	width: 800,

	dock_breaks_before: true,
});

const calculator = create_app_config({
	title: 'Calculator',

	expandable: true,
	resizable: false,

	height: 250 * 1.414,
	width: 250,
});

const calendar = create_app_config({
	title: 'Calendar',
	resizable: true,
});

const vscode = create_app_config({
	title: 'VSCode',
	resizable: true,

	height: 600,
	width: 800,
});

const finder = create_app_config({ title: 'Finder', width: 860, height: 540, resizable: true });

const safari = create_app_config({ title: 'Safari', width: 980, height: 640, resizable: true });
const music = create_app_config({ title: 'Music', width: 380, height: 620, resizable: true });

const systemPreferences = create_app_config({
	title: 'System Preferences',
	resizable: true,
});

const purusTwitter = create_app_config({
	title: `About ${author.handle}`,
	resizable: true,

	dock_breaks_before: true,

	height: 600,
	width: 800,
});

const viewSource = create_app_config({
	title: `Source`,
	resizable: true,

	should_open_window: false,
	external_action: () => author.repo_url && window.open(author.repo_url, '_blank'),
});

const appstore = create_app_config({
	title: 'App Store',
	resizable: true,
});

const notes = create_app_config({ title: 'Notes', width: 720, height: 480 });
const terminal = create_app_config({ title: 'Terminal', width: 640, height: 420 });
const clock = create_app_config({ title: 'Clock', width: 360, height: 480, resizable: false });
const photos = create_app_config({ title: 'Photos', width: 760, height: 520 });

export const apps_config = {
	finder,
	safari,
	music,
	wallpapers,
	calculator,
	calendar,
	vscode,
	appstore,
	notes,
	terminal,
	clock,
	photos,
	// safari,

	// 'system-preferences': systemPreferences,

	'purus-twitter': purusTwitter,
	'view-source': viewSource,
};
