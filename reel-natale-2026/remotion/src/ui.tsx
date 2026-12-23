import React from 'react';
import {useCurrentFrame,interpolate,spring,Easing,staticFile,Img,AbsoluteFill,random} from 'remotion';
import '@fontsource/sora/400.css';import '@fontsource/sora/600.css';import '@fontsource/sora/700.css';import '@fontsource/sora/800.css';
export const C={navy:'#061224',petrol:'#0C3A4D',teal:'#1B7F95',y:'#FFC23D',or:'#FF9F2E',red:'#FF4B4B',w:'#FFFFFF',mut:'#A9BDCB',gold:'#E0B04A',xred:'#B3142B'};
export const FF="'Sora',sans-serif";
export const cl={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const ease=Easing.bezier(.16,1,.3,1);
export const ip=(f:number,a:number,b:number,x=0,y=1,e:any=ease)=>interpolate(f,[a,b],[x,y],{...cl,easing:e});
export const sp=(f:number,at:number,d=13,s=170)=>spring({frame:f-at,fps:30,config:{damping:d,stiffness:s,mass:.7}});
export const it=(n:number,dec=1)=>{const s=Math.abs(n).toFixed(dec).split('.');return s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(s[1]?','+s[1]:'')};
export const pct=(n:number,dec=1)=>(n<0?'−':'+')+it(n,dec)+'%';
export const seg=(d:number)=>['Gen','Feb','Mar','Apr','Mag','Giu','Lug','Ago','Set','Ott','Nov','Dic'][d];
/* pannello a tutto schermo con apertura/chiusura a lama diagonale: firma grafica del reel */
export const Hold=React.createContext(false);
export const Panel:React.FC<{len:number,children:any,inn?:boolean,out?:boolean,photo?:string,pos?:string,dim?:number,tint?:string}>=({len,children,inn=true,out=true,photo,pos='50% 50%',dim=.78,tint})=>{
 const f=useCurrentFrame();const hold=React.useContext(Hold);const a=inn?ip(f,0,8):1;const b=out&&!hold?ip(f,len-7,len,0,1,Easing.in(Easing.cubic)):0;
 const x0=-30+160*a,y0=-30+160*b;
 const poly=`polygon(${y0}% 0%, ${x0}% 0%, ${x0-26}% 100%, ${y0-26}% 100%)`;
 return <AbsoluteFill>
  <AbsoluteFill style={{clipPath:poly}}>
   <Backdrop len={len} photo={photo} pos={pos} dim={dim} tint={tint}/>
   <AbsoluteFill style={{transform:`scale(${1+.02*ip(f,0,len,0,1,Easing.linear)})`}}>{children}</AbsoluteFill>
  </AbsoluteFill>
  {(a<1||b>0)&&<svg width="1080" height="1920" style={{position:'absolute'}}>
   {a<1&&<polygon points={`${(x0)*10.8},0 ${(x0+1.6)*10.8},0 ${(x0-24.4)*10.8},1920 ${(x0-26)*10.8},1920`} fill={C.y}/>}
   {b>0&&<polygon points={`${(y0)*10.8},0 ${(y0-1.6)*10.8},0 ${(y0-27.6)*10.8},1920 ${(y0-26)*10.8},1920`} fill={C.y}/>}
  </svg>}
 </AbsoluteFill>};
export const KB:React.FC<{src:string,len:number,pos?:string,z?:[number,number],style?:any,dx?:number}>=({src,len,pos='50% 50%',z=[1.06,1.18],style,dx=0})=>{
 const f=useCurrentFrame();const s=interpolate(f,[0,len],z);return <Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:pos,transform:`translateX(${interpolate(f,[0,len],[0,dx])}px) scale(${s})`,...style}}/>};
const Backdrop:React.FC<any>=({len,photo,pos,dim,tint})=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:`radial-gradient(120% 70% at 75% 12%, ${C.petrol} 0%, #092338 45%, ${C.navy} 100%)`}}>
  {photo&&<AbsoluteFill style={{overflow:'hidden'}}><KB src={photo} len={len} pos={pos}/><AbsoluteFill style={{background:`linear-gradient(180deg, rgba(6,18,36,${dim}) 0%, rgba(6,18,36,${dim*.86}) 45%, rgba(6,18,36,${Math.min(1,dim+.14)}) 100%)`}}/></AbsoluteFill>}
  <svg width="1080" height="1920" style={{position:'absolute',opacity:.5}}>
   {Array.from({length:12}).map((_,i)=><line key={i} x1={i*108-((f*.4)%108)} x2={i*108-((f*.4)%108)} y1="0" y2="1920" stroke="#8FD3E8" strokeOpacity=".06"/>)}
   {Array.from({length:19}).map((_,i)=><line key={i} y1={i*108} y2={i*108} x1="0" x2="1080" stroke="#8FD3E8" strokeOpacity=".06"/>)}
   {Array.from({length:26}).map((_,i)=>{const y=(random('y'+i)*1920+f*(.8+random('v'+i)*1.3))%1920;return <circle key={i} cx={random('x'+i)*1080+Math.sin(f/30+i)*12} cy={y} r={1.5+random('r'+i)*3} fill={i%4?'#fff':C.y} opacity={.12+random('o'+i)*.28}/>})}
  </svg>
  <AbsoluteFill style={{background:tint||'transparent',opacity:.08}}/>
  <div style={{position:'absolute',top:0,left:0,right:0,height:6,background:`linear-gradient(90deg,${C.xred},${C.gold},${C.xred})`}}/>
 </AbsoluteFill>};
export const Head:React.FC<{k:string,t:string,at?:number,color?:string,logo?:any}>=({k,t,at=3,color=C.y,logo})=>{const f=useCurrentFrame();const a=ip(f,at,at+12);
 return <div style={{position:'absolute',left:70,top:232,right:70,fontFamily:FF,display:'flex',alignItems:'center',gap:26}}>
  {logo&&<div style={{transform:`scale(${sp(f,at)})`}}>{logo}</div>}
  <div style={{transform:`translateY(${(1-a)*40}px)`,opacity:a}}>
  <div style={{display:'flex',alignItems:'center',gap:14,color,fontWeight:700,fontSize:28,letterSpacing:3}}><span style={{width:44*a,height:5,background:color,borderRadius:3}}/>{k}</div>
  <div style={{color:'#fff',fontWeight:800,fontSize:62,lineHeight:1.08,marginTop:10,letterSpacing:-1,textShadow:'0 3px 20px rgba(6,18,36,.7)'}}>{t}</div></div></div>};
export const Src:React.FC<{children:any,y?:number}>=({children,y=1372})=>{const f=useCurrentFrame();return <div style={{position:'absolute',left:70,right:130,top:y,fontFamily:FF,fontSize:21,lineHeight:1.35,color:'#C9D8E2',textShadow:'0 1px 6px #061224,0 0 12px #061224',opacity:ip(f,10,22)}}>{children}</div>};
export const Big:React.FC<{v:number,at:number,dec?:number,dur?:number,color?:string,size?:number,unit?:(n:number)=>string,style?:any}>=({v,at,dec=1,dur=16,color=C.y,size=150,unit,style})=>{const f=useCurrentFrame();const p=ip(f,at,at+dur,0,1,Easing.out(Easing.cubic));const s=sp(f,at,11);
 const n=v*p;return <div style={{fontFamily:FF,fontWeight:800,fontSize:size,lineHeight:1,letterSpacing:-size*.035,color,opacity:Math.min(1,s*2),transform:`scale(${.6+.4*s})`,transformOrigin:'0 50%',textShadow:`0 0 50px ${color}55`,fontVariantNumeric:'tabular-nums',...style}}>{unit?unit(n):pct(n||(v<0?-0.0001:0),dec)}</div>};
export type Mk={x:number,label:string,sub?:string,color?:string,at?:number,dy?:number,anchor?:'start'|'middle'|'end',dx?:number};
/* grafico a linea su serie storica reale, asse lineare dichiarato */
export const Line:React.FC<{pts:number[][],at:number,dur:number,lo:number,hi:number,step:number,fmt?:(n:number)=>string,color?:string,marks?:Mk[],base?:boolean,x?:number,y?:number,w?:number,h?:number,shade?:[number,number,string,string?],from?:number}>=
({pts,at,dur,lo,hi,step,fmt=(n)=>it(n,0),color=C.y,marks=[],base=true,x=70,y=700,w=880,h=560,shade,from=0})=>{
 const f=useCurrentFrame();const p=ip(f,at,at+dur,0,1,Easing.bezier(.45,.05,.4,1));
 const L=92;const X=(d:number)=>L+(d-from)/(366-from)*(w-L-14);const Y=(v:number)=>h-(v-lo)/(hi-lo)*h;
 const Q=pts.filter(q=>q[0]>=from);const d=Q.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('');
 const lx=Q[Q.length-1][0];const cur=from+(lx-from)*p;let j=0;while(j<Q.length-2&&Q[j+1][0]<=cur)j++;
 const a=Q[j],b=Q[j+1]||a;const tt=b[0]===a[0]?0:Math.max(0,Math.min(1,(cur-a[0])/(b[0]-a[0])));const cy=Y(a[1]+(b[1]-a[1])*tt),cx=X(cur);
 const g:number[]=[];for(let v=Math.ceil(lo/step)*step;v<=hi+.001;v+=step)g.push(v);const id='g'+color.slice(1)+at;
 const o=ip(f,at-8,at+4);
 return <svg style={{position:'absolute',left:x,top:y,overflow:'visible',fontFamily:FF}} width={w} height={h+50} opacity={o}>
  <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".42"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient>
  <clipPath id={id+'c'}><rect x="0" y="-60" width={Math.max(0,cx)} height={h+80}/></clipPath></defs>
  {g.map(v=><g key={v}><line x1={L} x2={w} y1={Y(v)} y2={Y(v)} stroke="#fff" strokeOpacity=".12"/><text x={L-14} y={Y(v)+8} fill={C.mut} fontSize="23" textAnchor="end">{fmt(v)}</text></g>)}
  {[0,2,4,6,8,10].filter(m=>m*30.4>=from-5).map(m=><text key={m} x={X(m*30.42+8)} y={h+36} fill={C.mut} fontSize="23" textAnchor="middle">{seg(m)}</text>)}
  {shade&&<g opacity={ip(p*366,shade[0],shade[1])}><rect x={X(shade[0])} width={X(shade[1])-X(shade[0])} y={0} height={h} fill={shade[2]} opacity=".17"/>{shade[3]&&<text x={(X(shade[0])+X(shade[1]))/2} y={h-18} fill="#fff" fontSize="23" fontWeight="600" textAnchor="middle">{shade[3]}</text>}</g>}
  {base&&<g><line x1={L} x2={w} y1={Y(pts[0][1])} y2={Y(pts[0][1])} stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeDasharray="7 8"/></g>}
  <g clipPath={`url(#${id}c)`}><path d={d+`L${X(lx)} ${h}L${X(Q[0][0])} ${h}Z`} fill={`url(#${id})`}/><path d={d} fill="none" stroke={color} strokeWidth="14" strokeOpacity=".22" strokeLinejoin="round"/><path d={d} fill="none" stroke={color} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"/></g>
  <circle cx={cx} cy={cy} r={18+5*Math.sin(f/4)} fill={color} opacity=".25"/><circle cx={cx} cy={cy} r="9" fill="#fff" stroke={color} strokeWidth="5"/>
  {marks.map((m,i)=>{const q=Q.reduce((s,z)=>Math.abs(z[0]-m.x)<Math.abs(s[0]-m.x)?z:s,Q[0]);const s=m.at!==undefined?sp(f,m.at):(cur>=m.x?sp(f,at+dur*invE((m.x-from)/(lx-from))):0);if(s<.01)return null;const mx=X(q[0]),my=Y(q[1]),dy=m.dy??-46;const c=m.color||'#fff';const an=m.anchor||'middle';const tx=mx+(m.dx||0);
   return <g key={i} opacity={Math.min(1,s)}><circle cx={mx} cy={my} r={10*s} fill={c} stroke="#061224" strokeWidth="4"/>
    <line x1={mx} y1={my+(dy<0?-12:12)} x2={tx} y2={my+dy+(dy<0?10:-34)} stroke={c} strokeOpacity=".7" strokeWidth="2.5"/>
    <text x={tx} y={my+dy-(dy<0&&m.sub?30:0)} fill={c} fontSize="32" fontWeight="800" textAnchor={an} stroke="#061224" strokeWidth="8" paintOrder="stroke">{m.label}</text>
    {m.sub&&<text x={tx} y={my+dy+(dy<0?0:30)} fill="#fff" fontSize="23" fontWeight="600" textAnchor={an} stroke="#061224" strokeWidth="7" paintOrder="stroke">{m.sub}</text>}</g>})}
 </svg>};
/* inversa numerica dell'easing del grafico, per far comparire le etichette quando la linea le raggiunge */
const E=Easing.bezier(.45,.05,.4,1);const invE=(y:number)=>{let a=0,b=1;for(let i=0;i<20;i++){const m=(a+b)/2;E(m)<y?a=m:b=m}return a};
export const Card:React.FC<{children:any,at?:number,style?:any,end?:number}>=({children,at=0,style,end})=>{const f=useCurrentFrame();const s=sp(f,at,15);const o=end?1-ip(f,end-6,end):1;return <div style={{position:'absolute',fontFamily:FF,color:'#fff',background:'linear-gradient(135deg,rgba(9,35,56,.94),rgba(6,18,36,.94))',border:'1.5px solid rgba(255,255,255,.16)',borderRadius:28,boxShadow:'0 24px 60px rgba(0,0,0,.45)',opacity:Math.min(1,s*1.5)*o,transform:`translateY(${(1-s)*90+(1-o)*40}px)`,...style}}>{children}</div>};
export const Logo:React.FC<{d:string,vb?:string,size?:number,color?:string,bg?:string}>=({d,vb='0 0 24 24',size=110,color='#fff',bg})=> <div style={{width:size,height:size,borderRadius:size*.24,background:bg||'rgba(255,255,255,.08)',display:'flex',alignItems:'center',justifyContent:'center',border:'1.5px solid rgba(255,255,255,.18)'}}><svg width={size*.66} height={size*.66} viewBox={vb}><path d={d} fill={color}/></svg></div>;
