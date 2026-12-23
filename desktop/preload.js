const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('UNDERCROFT_APP',{quit:()=>ipcRenderer.send('quit')});
