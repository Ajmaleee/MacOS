const { contextBridge, ipcRenderer } = require('electron');
const call = (name) => (...a) => ipcRenderer.invoke(name, ...a);

contextBridge.exposeInMainWorld('tahoeDesktop', {
	platform: process.platform,
	fs: {
		roots: call('fs:roots'),
		list: call('fs:list'),
		readText: call('fs:readText'),
		readBytes: call('fs:readBytes'),
		writeText: call('fs:writeText'),
		mkdir: call('fs:mkdir'),
		rename: call('fs:rename'),
		trash: call('fs:trash'),
	},
	openPath: call('app:open-path'),
	quit: call('app:quit'),
	toggleFullscreen: call('app:fullscreen'),
});
