import { svelte } from '@sveltejs/vite-plugin-svelte';
import UnpluginIcons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';
import { imagetools } from 'vite-imagetools';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { fileURLToPath } from 'url';

import { prefetch } from './prefetch-plugin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
	plugins: [
		svelte(),
		prefetch(),

		UnpluginIcons({ autoInstall: true, compiler: 'svelte' }),
		VitePWA({
			// Let vite-plugin-pwa handle the web manifest + registration, but write
			// our own service worker (src/sw.ts) powered by Serwist instead of
			// workbox's generateSW. The precache list is injected as self.__WB_MANIFEST.
			strategies: 'injectManifest',
			srcDir: 'src',
			filename: 'sw.ts',
			includeAssets: [
				'robots.txt',
				'app-icons/finder/32.png',
				'cover-image.png',
				'cursors/(normal|link|text|help)-select.svg',
				'**/*.mp3',
			],
			manifest: {
				name: 'macOS Web — Liquid Glass Edition',
				short_name: 'macOS Web',
				theme_color: '#0a85ff',
				description: 'macOS desktop experience in the browser — rebuilt with Apple\'s Liquid Glass design language.',
				icons: [
					{
						src: 'app-icons/finder/128.png',
						sizes: '128x128',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/192.png',
						sizes: '192x192',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/256.png',
						sizes: '256x256',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/512.png',
						sizes: '512x512',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'any maskable',
					},
				],
			},
		}),
		imagetools(),
	],
	resolve: {
		alias: {
			'🍎': path.resolve(__dirname, './src'),
		},
	},
	// Vite 8 (Rolldown) minifies JS with its built-in minifier and CSS with
	// lightningcss by default — no explicit build/css config needed.
});
