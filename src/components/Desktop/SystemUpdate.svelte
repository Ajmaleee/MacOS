<script lang="ts">
	import { untrack } from 'svelte';
	import { useRegisterSW } from 'virtual:pwa-register/svelte';
	import { system_needs_update } from '🍎/state/system.svelte';
	import SystemDialog from '../SystemUI/SystemDialog.svelte';

	let system_update_dialog = $state<SystemDialog>();

	// replaced dynamically
	const build_date = '__DATE__';

	// Will store the update event, so we can use this value on AppStore to show the badge.
	// If the user click on Later instead Restart, the dialog is closed but the update is still there.
	// We don't need to store it on localStorage since the new sw is on skip waiting state, and so
	// a refresh or reopening the browser will prompt again the dialog to restart.
	// Once updateServiceWorker is called, there is a full reload, so the app will be loaded again.

	const { needRefresh, updateServiceWorker } = useRegisterSW({
		onRegistered(swr) {
			console.log(`SW registered: ${swr}`);
		},
		onRegisterError(error) {
			console.log('SW registration error', error);
		},
	});

	$effect(() => {
		if ($needRefresh) {
			system_update_dialog?.open();
		}
	});

	$effect(() => {
		$needRefresh;

		untrack(() => (system_needs_update.value = $needRefresh));
	});

	function close() {
		system_update_dialog.close();
		needRefresh.set(false);
	}

	async function handle_update_app() {
		updateServiceWorker();
	}
</script>

<SystemDialog bind:this={system_update_dialog}>
	<section class="system-update-section glass-card spring-critical" style="--corner-radius: 16px;">
		<img
			width="128"
			height="128"
			src="/app-icons/system-preferences/256.webp"
			alt="AppStore app"
			draggable="false"
		/>

		<h3 class="glass-text-primary">Updates Available</h3>
		<p class="glass-text-secondary">Do you want to restart to install these updates now?</p>

		<div class="buttons">
			<button class="glass-button glass-interactive spring-momentum" onclick={close} style="--corner-radius: 10px;">Later</button>
			<button class="glass-button glass-interactive spring-momentum confirm" onclick={handle_update_app} style="--corner-radius: 10px;">Update</button>
		</div>
	</section>
</SystemDialog>

<div class="pwa-date">{build_date}</div>

<style>
	.pwa-date {
		visibility: hidden;

		height: 0;
		width: 0;
	}

	.system-update-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;

		padding: 2rem;

		width: 24rem;

		h3,
		p {
			text-align: center;
		}

		h3 {
			font-size: 1.25rem;
			font-weight: 600;
			margin: 0;
		}

		p {
			font-size: 0.95rem;
			margin: 0;
			line-height: 1.5;
		}

		.buttons {
			display: flex;
			gap: 0.75rem;

			width: 100%;
			max-width: 20rem;

			button {
				flex: 1;
				height: 2.5rem;

				font-weight: 500;
				font-size: 0.9rem;

				border-radius: 0.5rem;

				&.confirm {
					background: var(--system-color-primary);
					color: var(--system-color-primary-contrast);
				}
			}
		}
	}
</style>