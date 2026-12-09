// Small, explicit bridge between the Moat UI and the desktop app (no Node access in the page).
const { contextBridge, ipcRenderer } = require('electron');

const listeners = {};
ipcRenderer.on('moat', (_e, type, data) => (listeners[type] || []).forEach((cb) => cb(data)));

contextBridge.exposeInMainWorld('moatDesktop', {
  platform: process.platform,
  signIn: () => ipcRenderer.invoke('moat:sign-in'),
  notify: (n) => ipcRenderer.invoke('moat:notify', n),
  info: () => ipcRenderer.invoke('moat:info'),
  on: (type, cb) => { (listeners[type] ||= []).push(cb); },
});
