const {chromium}=require('playwright');const fs=require('fs');const R='/tmp/claude-0/s/492255976298/scratchpad/';const b=p=>fs.readFileSync(R+p).toString('base64');
const V={finale:['#F0182D',0]};const [s,x,y]=['Com’è andato davvero','IL 2026 DEI','MERCATI?'];
(async()=>{const br=await chromium.launch();for(const k in V){const [col,st]=V[k];const p=await br.newPage({viewport:{width:1080,height:1920}});
await p.setContent(`<style>${[700,900].map(w=>`@font-face{font-family:P;font-weight:${w};src:url(data:font/woff2;base64,${b(`rem/node_modules/@fontsource/poppins/files/poppins-latin-${w}-normal.woff2`)})}`).join('')}*{margin:0}body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:P;background:url(data:image/png;base64,${b('cov/base.png')})}
.s{position:absolute;left:0;right:0;top:952px;text-align:center;font-weight:700;font-size:62px;line-height:1.1;color:#fff;white-space:nowrap;text-shadow:0 3px 6px rgba(0,0,0,.7),0 0 22px rgba(0,0,0,.6)}
.t{position:absolute;left:0;width:1080px;text-align:center;font-weight:900;color:${col};-webkit-text-stroke:${st*2}px #fff;paint-order:stroke fill;white-space:nowrap;line-height:1;letter-spacing:-.04em;word-spacing:.09em;text-shadow:3px 3px 0 #000,6px 6px 1px rgba(0,0,0,.95),9px 9px 5px rgba(0,0,0,.85),12px 14px 18px rgba(0,0,0,.7)}
img{position:absolute}</style><img src="data:image/png;base64,${b('cov/badge.png')}" style="left:125px;top:226px"><div class="s">${s}</div><div class="t" id="a">${x}</div><div class="t" id="b">${y}</div><img src="data:image/png;base64,${b('cov/logo.png')}" style="left:400px;top:1748px;width:282px;filter:drop-shadow(0 2px 6px rgba(0,0,0,.8))">`);
await p.evaluate(async()=>{await document.fonts.ready;
 // posizioni misurate sulla copertina di riferimento: riga piccola 965-1010, titolo da y=1042, 26 px fra le righe
 const cv=document.createElement('canvas').getContext('2d');
 const f=(e,W,top,fixed)=>{e.style.top='0px';e.style.lineHeight='1';let z=fixed||100;const r=document.createRange();r.selectNodeContents(e);e.style.fontSize=z+'px';if(!fixed){z=100*W/r.getBoundingClientRect().width;e.style.fontSize=z+'px'}
  const w=getComputedStyle(e).fontWeight;cv.font=`${w} ${z}px P`;const m=cv.measureText('H');const base=z/2+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2;e.style.top=(top-(base-m.actualBoundingBoxAscent))+'px';return m.actualBoundingBoxAscent};
 f(document.querySelector('.s'),0,965,63);const h=f(document.getElementById('a'),866,1042);f(document.getElementById('b'),866,1042+h+26)});
await p.waitForTimeout(200);await p.screenshot({path:R+`copertina_${k}.png`});await p.close()}await br.close()})();
