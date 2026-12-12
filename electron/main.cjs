const { app, BrowserWindow, protocol, net, ipcMain, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { pathToFileURL } = require('url');

protocol.registerSchemesAsPrivileged([
	{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, allowServiceWorkers: true } },
]);

const DIST = path.join(__dirname, '..', 'dist');

function create_window() {
	const win = new BrowserWindow({
		width: 1440,
		height: 900,
		minWidth: 960,
		minHeight: 620,
		backgroundColor: '#000000',
		title: 'Tahoe',
		icon: path.join(__dirname, '..', 'build', 'icon.png'),
		autoHideMenuBar: true,
		webPreferences: {
			preload: path.join(__dirname, 'preload.cjs'),
			contextIsolation: true,
			nodeIntegration: false,
			webviewTag: true, // Safari
		},
	});
	win.setMenu(null);
	win.loadURL('app://tahoe/');
	// F11 toggles fullscreen: the "VM goes full screen" feel
	win.webContents.on('before-input-event', (e, input) => {
		if (input.type === 'keyDown' && input.key === 'F11') {
			win.setFullScreen(!win.isFullScreen());
			e.preventDefault();
		}
	});
}

app.whenReady().then(() => {
	Menu.setApplicationMenu(null);

	protocol.handle('app', (req) => {
		let p = decodeURIComponent(new URL(req.url).pathname);
		if (p === '/' || !path.extname(p)) p = '/index.html';
		const file = path.normalize(path.join(DIST, p));
		if (!file.startsWith(DIST)) return new Response('', { status: 403 });
		return net.fetch(pathToFileURL(file).toString());
	});

	// Real file system for Finder, Music and Notes
	const home = app.getPath('home');
	// Some systems report $HOME for every folder; fall back to ~/<Name> so the sidebar entries stay distinct
	const dir = (key, name) => {
		const p = app.getPath(key);
		return p === home ? path.join(home, name) : p;
	};
	ipcMain.handle('fs:roots', () => ({
		Home: home,
		Desktop: dir('desktop', 'Desktop'),
		Documents: dir('documents', 'Documents'),
		Downloads: dir('downloads', 'Downloads'),
		Music: dir('music', 'Music'),
		Pictures: dir('pictures', 'Pictures'),
	}));
	ipcMain.handle('fs:list', async (_, dir) => {
		const names = await fs.readdir(dir, { withFileTypes: true });
		const out = [];
		for (const d of names) {
			if (d.name.startsWith('.')) continue;
			try {
				const st = await fs.stat(path.join(dir, d.name));
				out.push({ name: d.name, isDir: st.isDirectory(), size: st.size, mtime: st.mtimeMs });
			} catch {}
		}
		return out;
	});
	ipcMain.handle('fs:readText', (_, f) => fs.readFile(f, 'utf8'));
	ipcMain.handle('fs:readBytes', async (_, f) => (await fs.readFile(f)).buffer.slice(0));
	ipcMain.handle('fs:writeText', (_, f, t) => fs.writeFile(f, t, 'utf8'));
	ipcMain.handle('fs:mkdir', (_, d) => fs.mkdir(d, { recursive: true }));
	ipcMain.handle('fs:rename', (_, a, b) => fs.rename(a, b));
	ipcMain.handle('fs:trash', (_, f) => shell.trashItem(f));
	ipcMain.handle('app:open-path', (_, f) => shell.openPath(f));
	ipcMain.handle('app:quit', () => app.quit());
	ipcMain.handle('app:fullscreen', (e) => {
		const w = BrowserWindow.fromWebContents(e.sender);
		w?.setFullScreen(!w.isFullScreen());
	});

	create_window();
	app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && create_window());
});

// Safari: links that want a new window open in the same tab instead
app.on('web-contents-created', (_, contents) => {
	if (contents.getType() === 'webview') {
		contents.setWindowOpenHandler(({ url }) => {
			contents.loadURL(url);
			return { action: 'deny' };
		});
	}
});

app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit());
