"""Tempi delle scene. Ogni grafica parte 8 fotogrammi PRIMA della parola a cui si riferisce;
gli stacchi del parlato restano sempre coperti; mai meno di 1 s di video fra due grafiche."""
import json
from prep import mp,T
F=30;L=8;WIPE=8
at=lambda t:round(mp(t))
pre=lambda t:at(t)-L          # anticipo sulla parola
post=lambda t:at(t)+8         # uscita solo dopo lo stacco gia' avvenuto sotto
sc=dict(hook=[at(.3),at(4.8)],teaser=[at(4.95),pre(8.12)],map=[pre(8.12)-2,pre(11.5)],brent=[pre(11.5),at(14.45)],
 infl=[pre(17.04)-1,pre(19.62)],ecb=[pre(19.62),pre(26.61)],bond=[pre(26.61),at(29.95)],mutuo=[pre(30.2),pre(35.42)],
 spx=[pre(35.42)-1,post(43.54)],ipo=[pre(45.88),post(49.29)],huang=[pre(52.72),post(67.62)],nvda=[pre(69.57)-1,pre(77.25)],sox=[pre(77.25),post(84.18)],
 gold=[pre(86.76)-1,pre(92.16)],btc=[pre(92.16),post(96.97)],recap=[pre(98.84),post(101.56)],div=[pre(102.1),at(104.3)],fin=[at(108.55),T['total']])
M=dict(carbone=2.2,y2026=3.42,petr=13.1,tre1=22.4,tre2=22.75,tre3=23.1,s75=24.9,rec=40.2,corr=41.9,spacex=47.3,anth=48.1,jensen=54.9,scand=56.95,rel=57.6,rela=58.2,sosp=59.35,intel=61.15,chipn=62.55,ill=65.15,cina=66.05,chipw=66.55,cinquanta=73.45,quaranta=82.1,oro15=89.9,dimezz=94.2,div=102.1,piano=110.05,buon=126.25,persone=123.4)
mk={k:at(v) for k,v in M.items()}
FULL=['map','brent','infl','ecb','bond','spx','ipo','huang','nvda','sox','gold','btc','recap']
cont=[a for a,b in zip(FULL,FULL[1:]) if sc[a][1]==sc[b][0]]      # passano direttamente alla grafica seguente
json.dump(dict(sc=sc,mk=mk,cont=cont),open('rem/src/scenes.json','w'))
if __name__=='__main__':
    import numpy as np
    cov=np.zeros(T['total'],bool)
    for k in FULL:
        a,b=sc[k];cov[a+(0 if any(sc[j][1]==a and j in cont for j in FULL) else WIPE):b-(0 if k in cont else 7)]=1
    i=0;bad=0
    while i<T['total']:
        if cov[i]: i+=1;continue
        j=i
        while j<T['total'] and not cov[j]: j+=1
        p=[i]+[x for x in T['marks'] if i<x<j]+[j]
        print('video visibile',f"{i/30:.2f}-{j/30:.2f}",[v-u for u,v in zip(p,p[1:])]);bad+=sum(v-u<24 for u,v in zip(p,p[1:]));i=j
    print('segmenti sotto 0,8 s:',bad,'| continue:',cont,'\n',sc,mk)
