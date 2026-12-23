// Undercroft desktop app: a window around the same game the website runs, with every file on disk.
const {app,BrowserWindow,protocol,net,session,ipcMain,powerSaveBlocker,Menu}=require('electron');
const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');

const ROOT=path.join(__dirname,'game'),ORIGIN='app://undercroft';
const LOCAL=process.argv.includes('--local');// test mode: windows on one computer, no internet

protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu');// laptops: use the real graphics card
// the host's window runs the Warden, so it must keep going behind other windows
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

const prefsFile=()=>path.join(app.getPath('userData'),'window.json');
const readPrefs=()=>{try{return JSON.parse(fs.readFileSync(prefsFile(),'utf8'))}catch{return{}}};
const savePrefs=p=>{try{fs.writeFileSync(prefsFile(),JSON.stringify(p))}catch{}};

function open(){
  const win=new BrowserWindow({width:1280,height:760,minWidth:900,minHeight:560,show:false,title:'Undercroft',
    fullscreen:!LOCAL&&readPrefs().fullscreen!==false,backgroundColor:'#0e1312',autoHideMenuBar:true,icon:path.join(__dirname,'icon.png'),
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false,spellcheck:false}});
  win.once('ready-to-show',()=>win.show());
  const wc=win.webContents;
  wc.on('before-input-event',(e,k)=>{
    if(k.type!='keyDown')return;
    if(k.key=='F11'||(k.key=='Enter'&&k.alt)){e.preventDefault();const f=!win.isFullScreen();win.setFullScreen(f);savePrefs({fullscreen:f})}
  });
  wc.setWindowOpenHandler(()=>({action:'deny'}));
  wc.on('will-navigate',(e,url)=>{if(!url.startsWith(ORIGIN+'/'))e.preventDefault()});
  win.loadURL(ORIGIN+'/index.html'+(LOCAL?'?local':''));
  return win;
}

app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);// no Ctrl+R or Ctrl+W to throw away a run by accident
  protocol.handle('app',req=>{
    const file=path.normalize(path.join(ROOT,decodeURIComponent(new URL(req.url).pathname)));
    if(!file.startsWith(ROOT+path.sep))return new Response('Not found',{status:404});
    return net.fetch(pathToFileURL(file).toString()).catch(()=>new Response('Not found',{status:404}));
  });
  const ours=url=>(url||'').startsWith(ORIGIN),ALLOW=['pointerLock','fullscreen'];
  session.defaultSession.setPermissionRequestHandler((wc,perm,done,d)=>
    done(ours(d.requestingUrl)&&(ALLOW.includes(perm)||(perm=='media'&&!(d.mediaTypes||[]).includes('video')))));
  session.defaultSession.setPermissionCheckHandler((wc,perm,origin,d)=>
    ours(origin)&&(ALLOW.includes(perm)||(perm=='media'&&d.mediaType!='video')));
  session.defaultSession.setSpellCheckerEnabled(false);
  ipcMain.on('quit',()=>app.quit());
  powerSaveBlocker.start('prevent-display-sleep');
  open();if(LOCAL)open();
});
app.on('window-all-closed',()=>app.quit());
