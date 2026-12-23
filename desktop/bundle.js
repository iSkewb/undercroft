// Copies ../index.html into game/ and swaps every web address for a file on disk.
const fs=require('fs'),path=require('path');
const out=path.join(__dirname,'game'),nm=p=>path.join(__dirname,'node_modules',p);
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
let html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const swap=(from,to)=>{if(!html.includes(from))throw Error('index.html changed, not found: '+from);html=html.replace(from,()=>to)};
const copy=(from,name)=>fs.copyFileSync(nm(from),path.join(out,name));

swap(html.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)?.[0]||'fonts link','<link href="fonts.css" rel="stylesheet">');
for(const f of['app','database']){swap(`https://cdn.jsdelivr.net/npm/firebase@10.12.2/firebase-${f}-compat.js`,`firebase-${f}-compat.js`);copy(`firebase/firebase-${f}-compat.js`,`firebase-${f}-compat.js`)}
swap('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js','./three.module.js');
for(const f of['three.module.js','three.core.js'])copy('three/build/'+f,f);
const left=html.match(/(?:src|href)="https?:[^"]*"/);if(left)throw Error('still loads from the web: '+left[0]);

const FONTS=[['Grenze Gotisch','grenze-gotisch',700,'normal'],['IM Fell English','im-fell-english',400,'normal'],['IM Fell English','im-fell-english',400,'italic'],['Rubik','rubik',400,'normal'],['Rubik','rubik',600,'normal']];
fs.writeFileSync(path.join(out,'fonts.css'),FONTS.map(([name,id,w,st])=>{
  const f=`${id}-latin-${w}-${st}.woff2`;copy(`@fontsource/${id}/files/${f}`,f);
  return `@font-face{font-family:'${name}';font-weight:${w};font-style:${st};font-display:block;src:url(${f}) format('woff2')}`}).join('\n'));
fs.writeFileSync(path.join(out,'index.html'),html);
console.log('game/ ready');
