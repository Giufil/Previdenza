# Reel "Warren Buffett" – progetto sorgente

Montaggio programmatico in [Remotion](https://www.remotion.dev) (React). 1080×1920, 30 fps, 115,5 s.

## Struttura
| Percorso | Contenuto |
|---|---|
| `src/Reel.tsx` | **Timeline completa**: ogni scena, foto, grafica e titolo con i tempi in secondi (riferiti al video originale) |
| `src/components/Talk.tsx` | Zoom/punch-in digitali sul video originale (`SHOTS`) |
| `src/components/Captions.tsx` | Sottotitoli karaoke (parola attiva oro, parole chiave più grandi). `CAPTION_MUTES` = intervalli senza sottotitoli (es. il quadro) |
| `src/data/captions.ts` | Testo e tempi parola per parola (Whisper + correzioni manuali + verifica con VAD) |
| `src/components/Graphics.tsx` | Mappa, grafico 19,9% vs 10,4%, interesse composto, lezioni, curva di mercato, quadro, end card |
| `audio/compose.py` | Colonna sonora originale ed effetti sonori sintetizzati (125 cue sincronizzati) |
| `audio/mix.sh` | Mix finale: voce trattata + musica in ducking + SFX, −14 LUFS / −1,5 dBTP |
| `CREDITS.md` | Autori e licenze di tutte le immagini |

## Modificare
```bash
npm i
npx remotion studio          # anteprima interattiva
```
- Cambiare un testo/tempo: `src/Reel.tsx`.
- Correggere una parola dei sottotitoli: `src/data/captions.ts` (campo `t`; `k: true` = parola evidenziata).
- Il video originale `public/media/talk.mp4` non è nel repository (225 MB): va rigenerato dal file sorgente con
  `ffmpeg -i SORGENTE.mp4 -vf "eq=contrast=1.06:saturation=1.06:gamma=0.98,colorbalance=rs=0.03:bs=-0.04:rm=0.025:bm=-0.03:rh=0.01:bh=-0.02,curves=master='0/0.02 0.5/0.5 1/0.98'" -c:v libx264 -crf 14 -g 15 -an public/media/talk.mp4`

## Render
```bash
npx remotion render ReelBuffett video.mp4 --muted --crf=15        # immagine
python3 audio/compose.py audio/out && audio/mix.sh voce_originale.wav   # audio
ffmpeg -i video.mp4 -i audio/out/final_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest reel.mp4
```
`remotion.config.ts` punta al Chromium dell'ambiente cloud; su un altro computer rimuovere la riga `setBrowserExecutable`.
