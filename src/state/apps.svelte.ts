import type { apps_config } from '🍎/configs/apps/apps-config';

export type AppID = keyof typeof apps_config;

export const apps = $state({
	open: {
		wallpapers: false,
		finder: false,
		vscode: false,
		calculator: false,
		// safari: false,
		appstore: false,
		notes: false,
		safari: false,
		music: false,
		terminal: false,
		clock: false,
		photos: false,
		calendar: false,
		// 'system-preferences': false,

		'purus-twitter': false,
		'view-source': true,
	} as Record<AppID, boolean>,

	active: 'finder' satisfies AppID,

	/**
	 * Maximum zIndex for the active app
	 * Initialize with -2, so that it becomes 0 when initialised
	 */
	active_z_index: -2,

	z_indices: {
		wallpapers: 0,
		finder: 0,
		vscode: 0,
		calculator: 0,
		// safari: 0,
		appstore: 0,
		notes: 0,
		safari: 0,
		music: 0,
		terminal: 0,
		clock: 0,
		photos: 0,
		calendar: 0,
		// 'system-preferences': 0,

		'purus-twitter': 0,
		'view-source': 0,
	} as Record<AppID, number>,

	is_being_dragged: false as boolean,

	/** Windows currently genie'd into the Dock */
	minimized: {} as Record<string, boolean>,

	fullscreen: {
		wallpapers: false,
		finder: false,
		vscode: false,
		calculator: false,
		// safari: false,
		appstore: false,
		notes: false,
		safari: false,
		music: false,
		terminal: false,
		clock: false,
		photos: false,
		calendar: false,
		// 'system-preferences': false,

		'purus-twitter': false,
		'view-source': false,
	} as Record<AppID, boolean>,
});
