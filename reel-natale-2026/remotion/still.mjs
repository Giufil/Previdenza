import {bundle} from '@remotion/bundler';import {selectComposition,renderStill,openBrowser} from '@remotion/renderer';import fs from 'fs';
const fr=process.argv[3].split(',').map(Number),scale=Number(process.argv[4]||.4);const ex='/opt/pw-browsers/chromium';
if(process.argv[2]==='b'||!fs.existsSync('build/index.html')){await bundle({entryPoint:process.cwd()+'/src/index.ts',outDir:process.cwd()+'/build'});}
const o={serveUrl:process.cwd()+'/build',browserExecutable:ex,chromeMode:'chrome-for-testing'};
const b=await openBrowser('chrome',{browserExecutable:ex,chromeMode:'chrome-for-testing'});
const c=await selectComposition({...o,id:'Reel',puppeteerInstance:b});fs.mkdirSync('st',{recursive:true});
const q=[...fr];await Promise.all([0,1,2].map(async()=>{while(q.length){const f=q.shift();try{await renderStill({...o,composition:c,frame:f,output:`st/${f}.jpg`,imageFormat:'jpeg',jpegQuality:90,scale,puppeteerInstance:b})}catch(e){console.log(f,String(e).slice(0,600))}}}));
await b.close({silent:true});
