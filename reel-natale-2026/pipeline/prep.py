import json,datetime as d,re
T=json.load(open('w/tl.json'));F=30
def mp(t):
    for c in T['cuts']:
        if t<c['s']: return c['dst']
        if t<c['e']: return c['dst']+(t-c['s'])*F/c['r']
    return T['body']
# stacchi reali (salti e cambi di inquadratura): le sole variazioni di velocita' non contano
_m={0}
for p,c in zip(T['cuts'],T['cuts'][1:]):
    if c['s']-p['e']>.02: _m.add(c['dst'])
for x in T['shots']: _m.add(round(mp(x)))
T['marks']=[]
for x in sorted(_m):
    if not T['marks'] or x-T['marks'][-1]>4: T['marks'].append(x)
T['wideIn']=round(mp(8.1));T['wideOut']=round(mp(112.97))
W=json.load(open('w/words.json'))
R={5:'il',26:'in Medio',32:'Stretto',34:'Hormuz',52:'Bollette',55:'e',131:"L'S&P 500",155:'Borsa',225:'Borsa',159:'Anthropic.',177:'Nvidia,',183:'Huang,',188:'di',217:'Nvidia',245:'proprio',246:'i',277:'L'}
skip={56}
w=[]
for i,x in enumerate(W):
    if i in skip: continue
    t=R.get(i,x['w'])
    if i==57: t='inflazione'
    if (t.startswith("'") or t=='%') and w: w[-1]['w']+=t; w[-1]['e']=x['e']; continue
    w.append(dict(w=t,s=x['s'],e=x['e'],i=i))
# correzioni di attacco ricavate dai silenzi
for x in w:
    if x['i']==52: x['s']=17.12
    if x['i']==10: x['s']=5.0
    if x['i']==0: x['s']=.40
    if x['i']==245: x['e']=77.85
    if x['i']==246: x['s']=77.85
G=[];g=[]
def ln(g): return len(' '.join(y['w'] for y in g))
for x in w:
    if g and (len(g)>=3 or ln(g)+1+len(x['w'])>17 or g[-1]['w'][-1] in '.,!' or x['s']-g[-1]['e']>.35): G.append(g);g=[]
    g.append(x)
G.append(g)
# evita gruppi che finiscono con una parolina: spostala avanti se c'e' spazio
sm={'il','la','le','l','i','e','di','a','da','un','una','con','per','che','è','ha','in','al','dei','del','dello','ad','sui','sullo','tra','o','lo','c\'è'}
for a,b in zip(G,G[1:]):
    while len(a)>1 and a[-1]['w'].lower() in sm and ln([a[-1]]+b)<=20 and len(b)<4: b.insert(0,a.pop())
caps=[]
for k,g in enumerate(G):
    ws=[dict(w=x['w'],s=round(mp(x['s']),1),e=round(mp(x['e']),1)) for x in g]
    caps.append(dict(s=ws[0]['s'],words=ws))
for a,b in zip(caps,caps[1:]): a['e']=min(b['s'],a['words'][-1]['e']+14)
caps[-1]['e']=T['total']
D={}
for n,k in dict(brent='BZF',spx='GSPC',nvda='NVDA',sox='SOX',gold='GCF',btc='BTC-USD',bond='AGGG.L').items():
    r=json.load(open(f'data/{k}.json'))['chart']['result'][0];q=r['indicators']
    v=q['adjclose'][0]['adjclose'] if n=='bond' else q['quote'][0]['close']
    x=[(d.datetime.fromtimestamp(t,d.timezone.utc).date(),c) for t,c in zip(r['timestamp'],v) if c and str(d.datetime.fromtimestamp(t,d.timezone.utc).date())<='2026-12-22']
    mt=d.datetime.fromtimestamp(r['meta']['regularMarketTime'],d.timezone.utc).date()
    if str(x[-1][0])<'2026-12-22' and str(mt)=='2026-12-22': x.append((mt,r['meta']['regularMarketPrice']))  # chiusura ufficiale
    assert str(x[-1][0])=='2026-12-22',n
    b=[c for t,c in x if t.year==2025][-1];y=[(t.timetuple().tm_yday,round(c,3),str(t)) for t,c in x if t.year==2026]
    D[n]=dict(base=round(b,3),pts=[[0,b]]+[[a,c] for a,c,_ in y])
    print(n,round(b,1),y[-1],round((y[-1][1]/b-1)*100,2))
    if n=='brent': print([(t[5:],round(c)) for _,c,t in y if t<'2026-04-20'][30:])
if __name__=='__main__':
    json.dump(dict(tl=T,caps=caps,data=D),open('rem/src/project.json','w'),ensure_ascii=False)
    print(' | '.join(' '.join(x['w'] for x in c['words']) for c in caps))
