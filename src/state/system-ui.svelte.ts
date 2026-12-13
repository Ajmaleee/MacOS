export type Toast = { id: number; title: string; body?: string };

export const system_ui = $state({
	toasts: [] as Toast[],
	/** Full-screen states: asleep / powered off / locked / restarting */
	screen: 'on' as 'on' | 'sleep' | 'off' | 'locked' | 'restarting',
	brightness: 100,
	volume: 60,
	wifi: true,
	bluetooth: true,
	airdrop: false,
	focus: false,
});

let toast_id = 0;

export function toast(title: string, body?: string, ms = 3200) {
	// the page leans toward the arriving toast, then lets go
	document.getElementById('windows-area')?.animate(
		[{ scale: 1 }, { scale: 0.99, offset: 0.35 }, { scale: 1 }],
		{ duration: 760, easing: 'cubic-bezier(.3,.7,.3,1)' },
	);
	const id = ++toast_id;
	system_ui.toasts.push({ id, title, body });
	setTimeout(() => {
		const i = system_ui.toasts.findIndex((t) => t.id === id);
		if (i > -1) system_ui.toasts.splice(i, 1);
	}, ms);
}
