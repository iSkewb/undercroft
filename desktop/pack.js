// Builds dist/Undercroft-win32-x64/Undercroft.exe (works from Linux, Mac or Windows).
const fs=require('fs'),path=require('path');
(async()=>{
  require('./bundle.js');
  const {packager}=await import('@electron/packager');
  const [dir]=await packager({dir:__dirname,out:path.join(__dirname,'dist'),overwrite:true,platform:'win32',arch:'x64',asar:true,
    icon:path.join(__dirname,'icon.ico'),prune:false,ignore:[/^\/index\.html$/,/^\/node_modules/,/^\/dist/,/^\/(bundle|pack)\.js$/,/^\/package-lock\.json$/,/^\/\.gitignore$/,/^\/icon\.ico$/],
    win32metadata:{CompanyName:'Game Night',FileDescription:'Undercroft',ProductName:'Undercroft'}});
  const loc=path.join(dir,'locales');for(const f of fs.readdirSync(loc))if(f!='en-US.pak')fs.unlinkSync(path.join(loc,f));
  fs.writeFileSync(path.join(dir,'HOW TO PLAY.txt'),[
    'UNDERCROFT','',
    '1. Unzip this whole folder first. Do not run the game from inside the zip.',
    '2. Double-click Undercroft.exe. If Windows shows a blue warning, click "More info", then "Run anyway".',
    '3. Type your name and turn on your microphone.',
    '4. One person clicks "Create a room" and reads the 4-letter code to everyone. The others type it in and click Join.',
    '5. Voice runs inside the game, so mute your Discord call. Use headphones.','',
    'Everyone needs the same version of the game to join each other. This is version '+require('./package.json').version+'.',
    'F11 switches full screen. E or Esc frees your mouse. The Quit button is on the first screen.',
    'If a friend\'s name says "no voice link", keep that person on Discord.',''].join('\r\n'));
  console.log(dir);
})().catch(e=>{console.error(e);process.exit(1)});
