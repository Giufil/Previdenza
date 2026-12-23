import {selectComposition,renderMedia} from '@remotion/renderer';
const [a,b,out]=[+process.argv[2],+process.argv[3],process.argv[4]];const o={serveUrl:process.cwd()+'/build',browserExecutable:'/opt/pw-browsers/chromium',chromeMode:'chrome-for-testing'};
const c=await selectComposition({...o,id:'Reel'});const t=Date.now();
await renderMedia({...o,composition:c,codec:'h264',crf:12,x264Preset:'veryfast',colorSpace:'bt709',imageFormat:'jpeg',jpegQuality:96,muted:true,concurrency:4,frameRange:[a,b],outputLocation:out,logLevel:'error',offthreadVideoCacheSizeInBytes:1.2e9});
console.log(a,b,((Date.now()-t)/1000).toFixed(1)+'s');
