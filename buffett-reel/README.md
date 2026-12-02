# Warren Buffett – Un'eredità che non smetterà di crescere

Reel celebrativo Instagram · 1080×1920 (9:16) · 60 fps · H.264 + AAC · 36,0 s

**File finali:**
- `output/buffett_reel_effetti.mp4`: senza musica, con i soli effetti sonori sincronizzati (tick, whoosh, chime). Pensato per aggiungere la propria musica.
- `output/buffett_reel_muto.mp4`: senza alcun audio.
- `audio/sfx_only.wav`: traccia dei soli effetti, da usare in un editor.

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
python3 src/make_audio.py              # -> audio/sfx_only.wav (solo effetti)
./src/render_parallel.sh               # -> output/video_noaudio.mp4 (60 fps, 4 blocchi in parallelo)
ffmpeg -i output/video_noaudio.mp4 -i audio/sfx_only.wav -c:v copy -c:a aac -b:a 256k \
  -shortest -movflags +faststart output/buffett_reel_effetti.mp4
ffmpeg -i output/video_noaudio.mp4 -c:v copy -an -movflags +faststart output/buffett_reel_muto.mp4
node src/render.js stills 4.4 8.8      # anteprime di singoli fotogrammi (tempi reali)
```

## Storyboard realizzato (v6)

La timeline interna di `index.html` è di 41,4 s. Viene riprodotta **1,15 volte più veloce** (`SPEED`), quindi il video dura **36,0 s**. I tempi qui sotto sono quelli interni: per ottenere il tempo reale vanno divisi per 1,15. Il render è a **60 fps** per avere movimenti più fluidi.

| Tempo | Scena | Contenuto |
|---|---|---|
| 0,0–4,2 s | Apertura | L'ORACOLO DI OMAHA, WARREN BUFFETT, 1930 – 2026 |
| 4,2–8,4 s | Scheda A | Uno degli uomini più ricchi al mondo: **$158 miliardi** |
| 8,4–12,6 s | Scheda B | Berkshire Hathaway: **oltre $1.000 miliardi**. Nel 1965 era una fabbrica tessile |
| 12,6–17,4 s | Scheda C | Rendimento medio annuo 1965–2024: Berkshire **+19,9%** contro S&P 500, cioè "il mercato", **+10,4%**. Barre proporzionali e la frase "Quasi il doppio del mercato, ogni anno" |
| 17,4–21,6 s | Scheda D | **Oltre $60 miliardi** donati e il 99% della ricchezza promesso alla filantropia |
| 21,6–26,4 s | Citazione 1 | "Il **prezzo** è quello che paghi. Il **valore** è quello che ottieni." |
| 26,4–30,6 s | Citazione 2 | "Il nostro periodo di possesso preferito? **Per sempre**." |
| 30,6–36,0 s | Il tempo | "Prima azione? A 11 anni." Curva dell'interesse composto e "Il **tempo** è il più grande alleato di chi investe." |
| 36,0–41,4 s | Finale | "Grazie per tutto quello che ci hai insegnato." e la dedica |

- Il logo "Giulio Filieri · Financial Advisor · Fineco" è sempre visibile in basso, largo 270 px, e si ingrandisce leggermente nel finale. È stato convertito in bianco su sfondo trasparente: il file è `assets/logo/logo_white.png`, l'originale è `logo_original.png`.
- Tutte le cifre usano numeri allineati (*lining figures*). Le cifre "old-style" di Playfair Display sembravano tagliate.

## Fonti, licenze e verifiche

- **Fotografia:** "Warren Buffett KU Visit", © Mark Hirschey, 6 maggio 2005, licenza **CC BY-SA 2.0** ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Warren_Buffett_KU_Visit.jpg), [testo della licenza](https://creativecommons.org/licenses/by-sa/2.0/)). La foto è stata **modificata**: scontornata, con sfondo sostituito, regolazione colore e luce. Obblighi:
  - **Attribuzione:** su richiesta, il credito è stato tolto dal video, quindi **va obbligatoriamente inserito nella didascalia del post**, per esempio: *"Foto: Mark Hirschey, CC BY-SA 2.0 (commons.wikimedia.org), elaborata"*.
  - **Condividi allo stesso modo:** il video, in quanto opera derivata, va distribuito con licenza CC BY-SA 2.0 o compatibile.
- **Foto alternativa:** "Warren Buffett at the 2015 SelectUSA Investment Summit (cropped)", U.S. International Trade Administration, **pubblico dominio** ([Commons](https://commons.wikimedia.org/wiki/File:Warren_Buffett_at_the_2015_SelectUSA_Investment_Summit_(cropped).jpg)). Era usata nella prima versione del video.
- **Musica ed effetti:** su richiesta, la musica è stata tolta dalle versioni finali. `make_audio.py` scrive solo la traccia degli effetti (`audio/sfx_only.wav`), già sincronizzata ai 36 s del video. Nessun campione esterno.
- **Font:** Google Fonts, licenza SIL Open Font License.
- **Citazioni (tradotte in italiano):**
  - Originale: "Price is what you pay; value is what you get." Lettera agli azionisti Berkshire del 2008. Buffett la presenta come un insegnamento di Benjamin Graham.
  - Originale: "Our favorite holding period is forever." Lettera agli azionisti Berkshire del 1988. Nella traduzione è resa con la forma domanda/risposta.
- **Numeri delle schede:**
  - **$158 miliardi:** patrimonio stimato da Forbes e Bloomberg al 1° dicembre 2026. Altre stime vanno da $157,8 a $162 miliardi. Al momento del decesso era tra le 10 persone più ricche al mondo; alcune fonti lo indicano all'8° posto.
  - **Oltre $1.000 miliardi:** Berkshire ha superato i 1.000 miliardi il 28 agosto 2024, prima società USA non tecnologica a farlo (Fortune). Nell'agosto 2026 valeva circa 1.100 miliardi (companiesmarketcap).
  - **Oltre $60 miliardi** donati dal 2006 (Fortune, AP). L'impegno a destinare oltre il 99% della sua ricchezza alla filantropia è del Giving Pledge del 2010.
  - **Scheda C:** il rendimento composto annuo 1965–2024 è 19,9% per Berkshire e 10,4% per l'S&P 500, secondo la lettera agli azionisti 2024. Per confronto, il guadagno complessivo è +5.502.284% per Berkshire (valore di mercato per azione) e +39.054% per l'S&P 500 con dividendi reinvestiti, secondo il rapporto annuale Berkshire 2024. Il dato è riportato da Yahoo Finance, NBC e Motley Fool. Il rapporto fra i due (55.024 / 391,5) è di circa 140 volte. I valori sono coerenti con i rendimenti medi annui del 19,9% e del 10,4%.
  - **Prima azione a 11 anni:** fatto biografico ampiamente documentato (3 azioni Cities Service, 1942).
- **Dati:** il guadagno composto annuo del valore di mercato per azione, 1965–2024, è 19,9% per Berkshire e 10,4% per l'S&P 500, secondo la lettera agli azionisti Berkshire del 2024. Il dato è riportato da più fonti secondarie; la lettera originale non era raggiungibile dall'ambiente di lavoro. Le curve del grafico sono illustrative e usano un tasso medio costante.
- **Curva dell'interesse composto:** esempio matematico, non un dato storico. 1,1^10 = 2,59; 1,1^20 = 6,73; 1,1^30 = 17,45; 1,1^40 = 45,26.
- **Decesso:** comunicato ufficiale di Berkshire Hathaway del 1° dicembre 2026 ([BusinessWire](https://www.businesswire.com/news/home/20261201817704/en/Berkshire-Hathaway-Announces-the-Passing-of-Warren-E.-Buffett-its-Chairman-Emeritus)).
