const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  send: (c, d) => ipcRenderer.send(c, d),
  sync: (c, d) => ipcRenderer.sendSync(c, d),
  on: (c, f) => ipcRenderer.on(c, (e, d) => f(d))
});
