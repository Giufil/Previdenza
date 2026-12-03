# Reel "Warren Buffett" – progetto sorgente (v4)

Montaggio programmatico in [Remotion](https://www.remotion.dev) (React). 1080×1920, 30 fps, ~105,6 s.

## Struttura
| Percorso | Contenuto |
|---|---|
| `src/Reel.tsx` | **Timeline completa**: scene, foto, grafiche, titoli. Tempi in secondi del **video originale**; la conversione al montaggio è automatica |
| `src/data/edl.json` | Lista dei tagli (pause, sguardo all'orologio a ~1:21) e accelerazioni (max +15%) generata da `tools/build_edl.py` |
| `src/theme.ts` | Palette, font, layout (volto nel terzo superiore, banda grafiche sul busto, sottotitoli a 470 px dal bordo inferiore) e mappa dei tempi `outToOrig` / `origToOut` |
| `src/components/Talk.tsx` | Inquadratura: volto tenuto a y≈600 grazie al face tracking (`src/data/face.ts`), scala quasi fissa, unico zoom sulla copertina del libro |
| `src/components/Captions.tsx` | Sottotitoli karaoke (parola attiva oro, parole chiave più grandi), sempre visibili, anche sul quadro |
| `src/data/captions.ts` | Testo e tempi parola per parola (Whisper + correzioni manuali + verifica con VAD) |
| `src/components/Graphics.tsx` | Mappa, portafoglio Berkshire, interesse composto, grafico 1.000 € (19,9% vs 10,4%), lezioni, curva di mercato, trasferimento impazienti→pazienti, quadro incorniciato, end card |
| `audio/compose.py` | Colonna sonora originale ed effetti sonori sintetizzati, mappati sul montaggio tramite `edl.json` |
| `audio/mix.sh` | Mix finale: voce trattata + effetti sonori (senza musica di sottofondo dalla v3), −14 LUFS / −1,5 dBTP |
| `tools/build_edl.py`, `tools/apply_edl.py` | Generano i tagli e il video/voce montati |
| `CREDITS.md` | Autori e licenze di tutte le immagini |

## Rigenerare il video montato (non versionato, ~200 MB)
Il sorgente è HDR (HLG, BT.2020): viene convertito in SDR BT.709 con tone-mapping per mantenere colori e contrasto reali.
```bash
python3 tools/build_edl.py audio16k.wav words.json edl.json            # opzionale: rigenera i tagli
python3 tools/apply_edl.py SORGENTE.mp4 src/data/edl.json public/media/talk_edit.mp4 voce_montata.wav
```

## Modificare
```bash
npm i
npx remotion studio
```
- Testo/tempo di una grafica: `src/Reel.tsx`.
- Parola dei sottotitoli: `src/data/captions.ts` (`k: true` = parola evidenziata).

## Render
```bash
npx remotion render ReelBuffett video.mp4 --muted --crf=14
python3 audio/compose.py audio/out && audio/mix.sh voce_montata.wav
ffmpeg -i video.mp4 -i audio/out/final_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest reel.mp4
```
`remotion.config.ts` punta al Chromium dell'ambiente cloud; su un altro computer rimuovere la riga `setBrowserExecutable`.

## Altri formati
| Formato | Come si ottiene |
|---|---|
| **YouTube 16:9** (1920×1080) | `npx remotion render ReelBuffettWide video_16x9.mp4 --muted --crf=14` + stesso mix audio. Stessa timeline: il video a sinistra (pannello 960 px), titoli e sottotitoli a destra; grafiche a tutto schermo ridimensionate nel pannello sinistro, foto e end card impaginate in orizzontale (`LayoutCtx` in `src/theme.ts`, wrapper `B`/`F` in `src/Reel.tsx`) |
| **LinkedIn 4:5** (1080×1350) | composizione `ReelBuffettLinkedIn`: copertina di 1,2 s (fotogramma fermo + "Le 4 regole che mi ha lasciato Warren Buffett", `src/components/Cover.tsx`), poi il reel; ritaglio `crop=1080:1350:0:190`. Audio con musica malinconica originale bassa: `python3 audio/compose.py audio/out && python3 audio/compose_melancholic.py audio/out 1.2 && audio/mix_linkedin.sh voce_montata.wav 1.2` |
