# Warren Buffett – Un'eredità che non smetterà di crescere

Reel celebrativo Instagram · 1080×1920 (9:16) · 30 fps · H.264 + AAC · 32,4 s

**File finale:** `output/buffett_memorial_reel.mp4`

## Struttura del progetto

| Percorso | Contenuto |
|---|---|
| `src/index.html` | Composizione animata (HTML/CSS/Canvas). `renderAt(t)` disegna il fotogramma al tempo `t`: è deterministica, quindi ogni render produce lo stesso risultato |
| `src/render.js` | Render frame per frame con Chromium (Playwright), poi ffmpeg in H.264 |
| `src/make_audio.py` | Colonna sonora **originale**, sintetizzata nel codice: pianoforte, archi ed effetti sonori |
| `src/cues.json` | Tempi degli effetti sonori, allineati alla timeline visiva |
| `src/make_cutout.py` | Scontorno della foto (PIL + numpy): maschera tracciata a mano, matting cromatico sui bordi, correzioni locali |
| `assets/photo/` | Foto sorgente, scontorno PNG (`buffett_ku_cutout.png`) e foto alternativa in pubblico dominio |
| `assets/fonts/` | Cormorant Garamond, Playfair Display, Montserrat (licenza SIL OFL) |

### Rigenerare il video
```bash
python3 src/make_cutout.py             # -> assets/photo/buffett_ku_cutout.png
python3 src/make_audio.py              # -> audio/soundtrack.wav
node src/render.js video               # -> output/video_noaudio.mp4
ffmpeg -i output/video_noaudio.mp4 -i audio/soundtrack.wav \
  -af "volume=-0.6dB" -c:v copy -c:a aac -b:a 256k -ar 48000 \
  -shortest -movflags +faststart output/buffett_memorial_reel.mp4
node src/render.js stills 4.4 8.8      # anteprime di singoli fotogrammi
```

## Storyboard realizzato (v3: stile celebrativo, testi in italiano)

| Tempo | Scena | Contenuto |
|---|---|---|
| 0,0–3,6 s | Apertura | Flash di luce e raggi dorati dietro la testa. Compaiono "L'ORACOLO DI OMAHA", WARREN BUFFETT e 1930 – 2026 |
| 3,6–7,2 s | Scheda A | Uno degli uomini più ricchi al mondo: **$158 miliardi**, costruiti investendo nel valore |
| 7,2–10,2 s | Scheda B | Berkshire Hathaway: **oltre $1.000 miliardi** di valore in Borsa. Nel 1965 era una fabbrica tessile in difficoltà |
| 10,2–13,8 s | Scheda C | **19,9% contro 10,4%**: rendimento medio annuo 1965–2024, con grafico |
| 13,8–16,8 s | Scheda D | **Oltre $60 miliardi** donati in beneficenza e il 99% della ricchezza promesso alla filantropia |
| 16,8–20,4 s | Citazione 1 | "Il **prezzo** è quello che paghi. Il **valore** è quello che ottieni." |
| 20,4–24,0 s | Citazione 2 | "Il nostro periodo di possesso preferito? **Per sempre**." |
| 24,0–28,2 s | Il tempo | "Prima azione? A 11 anni." Curva dell'interesse composto, disegnata dietro il soggetto, e "Il **tempo** è il più grande alleato di chi investe." |
| 28,2–32,4 s | Finale | "Grazie per tutto quello che ci hai insegnato." e la dedica |

La musica è originale, a 100 BPM in Re maggiore. Ogni cambio di scena cade su un battito. Durante le citazioni la batteria si ferma per favorire la lettura.

## Fonti, licenze e verifiche

- **Fotografia:** "Warren Buffett KU Visit", © Mark Hirschey, 6 maggio 2005, licenza **CC BY-SA 2.0** ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Warren_Buffett_KU_Visit.jpg), [testo della licenza](https://creativecommons.org/licenses/by-sa/2.0/)). La foto è stata **modificata**: scontornata, con sfondo sostituito, regolazione colore e luce. Obblighi:
  - **Attribuzione:** il credito compare nel video (0:02 e 0:18). Va ripetuto nella didascalia del post, per esempio: *"Foto: Mark Hirschey, CC BY-SA 2.0 (commons.wikimedia.org), elaborata"*.
  - **Condividi allo stesso modo:** il video, in quanto opera derivata, va distribuito con licenza CC BY-SA 2.0 o compatibile.
- **Foto alternativa:** "Warren Buffett at the 2015 SelectUSA Investment Summit (cropped)", U.S. International Trade Administration, **pubblico dominio** ([Commons](https://commons.wikimedia.org/wiki/File:Warren_Buffett_at_the_2015_SelectUSA_Investment_Summit_(cropped).jpg)). Era usata nella prima versione del video.
- **Musica ed effetti:** composizione originale generata da `make_audio.py`. Nessun campione esterno, quindi nessun rischio di Content ID.
- **Font:** Google Fonts, licenza SIL Open Font License.
- **Citazioni (tradotte in italiano):**
  - Originale: "Price is what you pay; value is what you get." Lettera agli azionisti Berkshire del 2008. Buffett la presenta come un insegnamento di Benjamin Graham.
  - Originale: "Our favorite holding period is forever." Lettera agli azionisti Berkshire del 1988. Nella traduzione è resa con la forma domanda/risposta.
- **Numeri delle schede:**
  - **$158 miliardi:** patrimonio stimato da Forbes e Bloomberg al 1° dicembre 2026. Altre stime vanno da $157,8 a $162 miliardi. Al momento del decesso era tra le 10 persone più ricche al mondo; alcune fonti lo indicano all'8° posto.
  - **Oltre $1.000 miliardi:** Berkshire ha superato i 1.000 miliardi il 28 agosto 2024, prima società USA non tecnologica a farlo (Fortune). Nell'agosto 2026 valeva circa 1.100 miliardi (companiesmarketcap).
  - **Oltre $60 miliardi** donati dal 2006 (Fortune, AP). L'impegno a destinare oltre il 99% della sua ricchezza alla filantropia è del Giving Pledge del 2010.
  - **Prima azione a 11 anni:** fatto biografico ampiamente documentato (3 azioni Cities Service, 1942).
- **Dati:** il guadagno composto annuo del valore di mercato per azione, 1965–2024, è 19,9% per Berkshire e 10,4% per l'S&P 500, secondo la lettera agli azionisti Berkshire del 2024. Il dato è riportato da più fonti secondarie; la lettera originale non era raggiungibile dall'ambiente di lavoro. Le curve del grafico sono illustrative e usano un tasso medio costante.
- **Curva dell'interesse composto:** esempio matematico, non un dato storico. 1,1^10 = 2,59; 1,1^20 = 6,73; 1,1^30 = 17,45; 1,1^40 = 45,26.
- **Decesso:** comunicato ufficiale di Berkshire Hathaway del 1° dicembre 2026 ([BusinessWire](https://www.businesswire.com/news/home/20261201817704/en/Berkshire-Hathaway-Announces-the-Passing-of-Warren-E.-Buffett-its-Chairman-Emeritus)).
