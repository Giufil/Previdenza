# Warren Buffett – Un'eredità che non smetterà di crescere

Reel commemorativo Instagram · 1080×1920 (9:16) · 30 fps · H.264 + AAC · 19,8 s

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
  -af "volume=-0.3dB" -c:v copy -c:a aac -b:a 256k -ar 48000 \
  -shortest -movflags +faststart output/buffett_memorial_reel.mp4
node src/render.js stills 4.4 8.8      # anteprime di singoli fotogrammi
```

## Storyboard realizzato

| Tempo | Scena | Contenuto |
|---|---|---|
| 0,0–3,2 s | Apertura | Il volto emerge dal nero grazie a una luce radiale e a un fascio dorato. Il nome "WARREN BUFFETT" entra lettera per lettera, poi compaiono la riga oro e le date 1930 – 2026 |
| 3,2–7,0 s | Impatto | BERKSHIRE HATHAWAY · DAL 1965, contatori 19,9% contro 10,4%, grafico logaritmico, simbolo $ in 3D, frase "Ha trasformato il modo di pensare agli investimenti." |
| 7,0–12,0 s | Filosofia | "**Price** is what you pay. **Value** is what you get." e poi "Our favorite holding period is **forever**." |
| 12,0–16,0 s | Eredità | Curva dell'interesse composto (10% annuo, 40 anni) che sale accanto al volto, con i moltiplicatori ×2,6, ×6,7, ×17,4 e ×45,3. Frase "Il **tempo** è il più grande alleato di chi investe." |
| 16,0–19,8 s | Finale | Le grafiche si dissolvono, la luce sul volto si fa calda, compaiono i ringraziamenti e la dedica, poi dissolvenza al nero |

## Fonti, licenze e verifiche

- **Fotografia:** "Warren Buffett KU Visit", © Mark Hirschey, 6 maggio 2005, licenza **CC BY-SA 2.0** ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Warren_Buffett_KU_Visit.jpg), [testo della licenza](https://creativecommons.org/licenses/by-sa/2.0/)). La foto è stata **modificata**: scontornata, con sfondo sostituito, regolazione colore e luce. Obblighi:
  - **Attribuzione:** il credito compare nel video (0:02 e 0:18). Va ripetuto nella didascalia del post, per esempio: *"Foto: Mark Hirschey, CC BY-SA 2.0 (commons.wikimedia.org), elaborata"*.
  - **Condividi allo stesso modo:** il video, in quanto opera derivata, va distribuito con licenza CC BY-SA 2.0 o compatibile.
- **Foto alternativa:** "Warren Buffett at the 2015 SelectUSA Investment Summit (cropped)", U.S. International Trade Administration, **pubblico dominio** ([Commons](https://commons.wikimedia.org/wiki/File:Warren_Buffett_at_the_2015_SelectUSA_Investment_Summit_(cropped).jpg)). Era usata nella prima versione del video.
- **Musica ed effetti:** composizione originale generata da `make_audio.py`. Nessun campione esterno, quindi nessun rischio di Content ID.
- **Font:** Google Fonts, licenza SIL Open Font License.
- **Citazioni:**
  - "Price is what you pay; value is what you get." Lettera agli azionisti Berkshire del 2008. Buffett la presenta come un insegnamento di Benjamin Graham ("Long ago, Ben Graham taught me that…").
  - "Our favorite holding period is forever." Lettera agli azionisti Berkshire del 1988.
- **Dati:** il guadagno composto annuo del valore di mercato per azione, 1965–2024, è 19,9% per Berkshire e 10,4% per l'S&P 500, secondo la lettera agli azionisti Berkshire del 2024. Il dato è riportato da più fonti secondarie; la lettera originale non era raggiungibile dall'ambiente di lavoro. Le curve del grafico sono illustrative e usano un tasso medio costante.
- **Curva dell'interesse composto:** esempio matematico, non un dato storico. 1,1^10 = 2,59; 1,1^20 = 6,73; 1,1^30 = 17,45; 1,1^40 = 45,26.
- **Decesso:** comunicato ufficiale di Berkshire Hathaway del 1° dicembre 2026 ([BusinessWire](https://www.businesswire.com/news/home/20261201817704/en/Berkshire-Hathaway-Announces-the-Passing-of-Warren-E.-Buffett-its-Chairman-Emeritus)).
