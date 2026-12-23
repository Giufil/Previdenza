import json
from prep import mp,T
S=dict(hook=(.3,4.7),teaser=(4.95,8.09),map=(8.11,11.5),brent=(11.5,14.4),infl=(15.95,19.62),ecb=(21.3,26.55),bond=(26.61,30.1),mutuo=(30.3,35.4),spx=(36.0,43.2),ipo=(45.75,48.9),huang=(52.75,57.65),tag=(57.8,62.3),chips=(62.5,67.35),nvda=(70.6,77.22),sox=(77.9,83.93),gold=(86.85,92.1),btc=(92.1,96.9),recap=(98.95,102.0),div=(102.15,104.3),fin=(108.55,127))
sc={k:[round(mp(a)),round(mp(b))] for k,(a,b) in S.items()}
sc['fin'][1]=T['total']
# marcatori (secondi sorgente) usati da grafica e audio
M=dict(carbone=2.2,y2026=3.42,petr=13.2,tre1=22.55,tre2=22.95,tre3=23.35,s75=25.0,rec=40.3,corr=42.0,spacex=47.0,anth=48.0,jensen=55.0,cinquanta=73.5,quaranta=82.2,oro15=89.95,dimezz=94.3,div=102.3,piano=110.15,buon=126.35,persone=123.5)
mk={k:round(mp(v)) for k,v in M.items()}
json.dump(dict(sc=sc,mk=mk),open('rem/src/scenes.json','w'));
if __name__=='__main__': print(sc,mk)
