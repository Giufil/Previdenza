import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Talk } from "./components/Talk";
import { PhotoCard, PhotoFull } from "./components/Photo";
import { BigStat, KineticTitle } from "./components/Text";
import { KaraokeCaptions } from "./components/Captions";
import {
  ChartScene,
  CompoundScene,
  EndCard,
  Finish,
  HoldingsList,
  HookTitle,
  IconBook,
  IconBuilding,
  IconDice,
  IconTag,
  LessonHeader,
  MapScene,
  MarketCurve,
  PaintingScene,
  PatienceQuote,
  Versus,
  YearRange,
} from "./components/Graphics";
import { C, FPS } from "./theme";

/**
 * All times are seconds on the ORIGINAL take (the voice is never cut or re-timed).
 * Word timings come from src/data/captions.ts.
 */
export const Reel: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      {/* ===== BASE: original video with digital camera moves (ends with the take) */}
      <Sequence name="Video originale" durationInFrames={Math.round(112.0 * FPS)}>
        <Talk />
      </Sequence>

      {/* ===== SCENA 1 · HOOK (0–2.3s) */}
      <HookTitle start={0} end={2.35} />
      <PhotoCard
        src="img/buffett_selectusa_2015.jpg"
        start={0.55}
        end={2.3}
        width={430}
        aspect={0.82}
        rotate={-3}
        filter="grayscale(1) contrast(1.08)"
        objectPosition="50% 30%"
      />

      {/* ===== SCENA 2 · IL LIBRO (2.3–13.1s) */}
      <KineticTitle
        start={3.65}
        end={6.0}
        lines={[
          { text: "IL PRIMO LIBRO", at: 3.75, size: 70 },
          { text: "che ho comprato", at: 4.75, size: 66, font: "serif", italic: true, color: C.gold, weight: 600 },
        ]}
      />
      <KineticTitle
        start={7.45}
        end={9.4}
        lines={[
          { text: "«IL METODO WARREN BUFFETT»", at: 7.5, size: 44, color: C.gold },
          { text: "Robert G. Hagstrom", at: 7.8, size: 34, weight: 600 },
        ]}
      />
      <KineticTitle
        start={10.0}
        end={13.25}
        lines={[
          { text: "I PRINCIPALI CONSIGLI", at: 10.5, size: 62 },
          { text: "che ho ricevuto leggendolo", at: 11.7, size: 52, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />

      {/* ===== SCENA 3 · L'ORACOLO DI OMAHA (13.5–23.3s) */}
      <PhotoCard
        src="img/buffett_yearbook_1947.jpg"
        start={14.75}
        end={16.45}
        width={420}
        aspect={392 / 480}
        rotate={2.5}
        label="WARREN BUFFETT · 1947"
        sub="annuario della Woodrow Wilson High School"
        filter="sepia(0.35) contrast(1.05)"
      />
      <PhotoFull
        src="img/bh_meeting_2025.jpg"
        start={16.3}
        end={18.45}
        label="ASSEMBLEA BERKSHIRE HATHAWAY"
        sub="Omaha, maggio 2025"
        credit="Foto: Good-investing, CC0 (Wikimedia Commons)"
        pan={{ fromScale: 1.1, toScale: 1.2, fromX: 60, toX: -60 }}
      >
        <KineticTitle
          start={16.35}
          end={18.45}
          scrim={false}
          lines={[
            { text: "L'INVESTITORE PIÙ", at: 16.4, size: 62 },
            { text: "famoso di sempre", at: 16.85, size: 62, font: "serif", italic: true, weight: 600, color: C.gold },
          ]}
        />
      </PhotoFull>
      <MapScene start={18.35} end={21.35} omahaAt={19.2} nebraskaAt={20.06} />
      <PhotoFull
        src="img/omaha_skyline.jpg"
        start={21.25}
        end={23.65}
        label="OMAHA, NEBRASKA"
        sub="la città dove è nato e ha vissuto"
        credit="Foto: Tony Webster, CC BY 2.0 (Wikimedia Commons)"
        pan={{ fromScale: 1.08, toScale: 1.2, fromX: -80, toX: 80 }}
      />

      {/* ===== SCENA 4 · BERKSHIRE HATHAWAY (23.8–65s) */}
      <BigStat start={23.75} end={25.75} from={1930} to={1965} countA={23.8} countB={25.0} grouping={false} pre="NEL" caption="UN'AZIENDA TESSILE IN CRISI" />
      <PhotoFull
        src="img/berkshire_fine_spinning_1944.jpg"
        start={25.7}
        end={27.65}
        label="BERKSHIRE FINE SPINNING"
        sub="attività degli stabilimenti tessili, 1944"
        credit="Immagine: Berkshire Fine Spinning Associates, pubblico dominio"
        filter="sepia(0.45) contrast(1.05)"
        pan={{ fromScale: 1.04, toScale: 1.14, fromY: 40, toY: -40 }}
      >
        <KineticTitle start={26.4} end={27.65} scrim={false} lines={[{ text: "STAVA PER FALLIRE", at: 26.5, size: 66 }]} />
      </PhotoFull>
      <PhotoFull
        src="img/berkshire_cotton_1898.jpg"
        start={27.55}
        end={28.85}
        label="BERKSHIRE COTTON MFG. CO."
        sub="Adams, Massachusetts · 1898"
        credit="Immagine: Mason Machine Works, pubblico dominio"
        filter="sepia(0.5) contrast(1.1)"
        pan={{ fromScale: 1.0, toScale: 1.08 }}
        objectPosition="35% 50%"
      >
        <KineticTitle
          start={27.6}
          end={28.85}
          scrim={false}
          top={300}
          lines={[{ text: "BERKSHIRE HATHAWAY", at: 27.72, size: 74, font: "serif", color: C.gold }]}
        />
      </PhotoFull>
      <PhotoFull
        src="img/kiewit_plaza.jpg"
        start={28.75}
        end={31.0}
        label="KIEWIT PLAZA, OMAHA"
        sub="storica sede di Berkshire Hathaway"
        credit="Foto: JonClee86, CC BY-SA 3.0 (Wikimedia Commons)"
        pan={{ fromScale: 1.06, toScale: 1.18, fromY: -30, toY: 30 }}
      >
        <KineticTitle
          start={29.6}
          end={31.0}
          scrim={false}
          lines={[
            { text: "da azienda in crisi", at: 29.6, size: 46, font: "serif", italic: true, weight: 600 },
            { text: "A CASSAFORTE", at: 29.95, size: 82, color: C.gold },
          ]}
        />
      </PhotoFull>
      <KineticTitle start={31.0} end={36.4} lines={[{ text: "CON I PROFITTI COMPRA", at: 31.05, size: 56 }]} />
      <HoldingsList
        start={31.0}
        end={36.4}
        items={[
          { text: "INTERE AZIENDE", at: 32.1 },
          { text: "QUOTE DELLE MIGLIORI SOCIETÀ", at: 33.7 },
          { text: "ASSICURAZIONI", at: 35.2 },
        ]}
      />
      <PhotoFull
        src="img/cocacola_bottle.jpg"
        start={36.3}
        end={37.75}
        label="COCA-COLA"
        credit="Foto: Ralf Roletschek, pubblico dominio (Wikimedia Commons)"
        pan={{ fromScale: 1.0, toScale: 1.1 }}
        darken={0.1}
      />
      <PhotoFull
        src="img/apple_store.jpg"
        start={37.65}
        end={39.4}
        label="APPLE"
        sub="fino ad arrivare addirittura ad Apple"
        credit="Foto: Filip Troníček, CC BY-SA 4.0 (Wikimedia Commons)"
        pan={{ fromScale: 1.04, toScale: 1.16, fromY: 40, toY: -20 }}
        darken={0.15}
      />
      <KineticTitle
        start={39.4}
        end={41.55}
        lines={[
          { text: "I PROFITTI NON LI USA", at: 40.3, size: 58 },
          { text: "li reinveste", at: 41.0, size: 64, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      <CompoundScene start={41.5} end={44.4} beats={[43.3, 43.86]} />
      <YearRange start={44.35} end={48.7} aAt={45.56} bAt={47.48} />
      <ChartScene
        start={48.6}
        end={61.3}
        brkDraw={[48.9, 52.6]}
        spxDraw={[53.6, 56.6]}
        brkCount={[50.6, 52.3]}
        spxCount={[55.4, 56.6]}
        doubleAt={58.0}
        sixtyAt={59.5}
      />
      <BigStat start={61.25} end={65.15} pre="OGGI VALE OLTRE" from={0} to={1000} countA={62.4} countB={64.3} suffix="MILIARDI $" caption="BERKSHIRE HATHAWAY" size={150} />

      {/* ===== SCENA 5 · LE QUATTRO LEZIONI */}
      <KineticTitle
        start={65.1}
        end={68.55}
        lines={[
          { text: "LE 4 LEZIONI", at: 65.9, size: 84, color: C.gold },
          { text: "che ho appreso dal suo libro", at: 66.9, size: 44, font: "serif", italic: true, weight: 600 },
        ]}
      />
      <PhotoCard
        src="img/buffett_munger_2007.jpg"
        start={65.6}
        end={68.5}
        width={620}
        aspect={640 / 480}
        rotate={-2}
        label="CON CHARLIE MUNGER"
        sub="assemblea annuale Berkshire Hathaway, 2007"
        credit="Foto: TEDizen, CC BY 2.0"
      />

      {/* LEZIONE 01 */}
      <LessonHeader n="01" title={["NON INVESTIRE", "IN QUELLO CHE NON CAPISCI"]} start={68.6} end={71.6} titleAt={69.0} />
      <PhotoCard
        src="img/buffett_ku_2005.jpg"
        start={69.6}
        end={71.6}
        width={420}
        aspect={0.82}
        rotate={2}
        label="WARREN BUFFETT · 2005"
        credit="Foto: Mark Hirschey, CC BY-SA 2.0"
        objectPosition="50% 25%"
      />
      <KineticTitle
        start={71.6}
        end={76.4}
        lines={[
          { text: "SE NON SAI SPIEGARE", at: 71.65, size: 54 },
          { text: "COSA STAI COMPRANDO,", at: 72.5, size: 54 },
          { text: "stai scommettendo.", at: 75.35, size: 66, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      <Versus
        start={72.0}
        end={76.4}
        left={{ title: "INVESTIRE", sub: "sai cosa compri", icon: <IconBook />, at: 72.1, dimAt: 73.9 }}
        right={{ title: "SCOMMETTERE", sub: "speri che vada bene", icon: <IconDice />, at: 72.9, glowAt: 75.38, glowColor: C.red }}
      />

      {/* LEZIONE 02 */}
      <LessonHeader n="02" title={["IL PREZZO", "NON È IL VALORE"]} start={76.4} end={79.75} titleAt={76.8} />
      <Versus
        start={76.95}
        end={79.75}
        left={{ title: "PREZZO", sub: "quello che paghi", icon: <IconTag />, at: 77.06 }}
        right={{ title: "VALORE", sub: "quello che ottieni", icon: <IconBuilding />, at: 78.2, glowAt: 78.2 }}
      />
      <KineticTitle
        start={79.7}
        end={81.65}
        lines={[
          { text: "COSTARE POCO", at: 79.75, size: 70 },
          { text: "non significa essere un affare.", at: 80.5, size: 48, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />

      {/* LEZIONE 03 */}
      <LessonHeader n="03" title={["SII PRUDENTE QUANDO", "GLI ALTRI SONO AVIDI"]} start={81.6} end={83.85} titleAt={82.3} />
      <PhotoFull
        src="img/nyse_2008.jpg"
        start={83.75}
        end={86.6}
        label="NEW YORK STOCK EXCHANGE"
        sub="agosto 2008, alla vigilia della crisi finanziaria"
        credit="Foto: Ryan Lawler, pubblico dominio (Wikimedia Commons)"
        pan={{ fromScale: 1.06, toScale: 1.2, fromX: 40, toX: -40 }}
      >
        <KineticTitle
          start={84.3}
          end={86.6}
          scrim={false}
          lines={[
            { text: "…e coraggioso quando", at: 84.35, size: 50, font: "serif", italic: true, weight: 600 },
            { text: "GLI ALTRI HANNO PAURA", at: 85.2, size: 60, color: C.gold },
          ]}
        />
      </PhotoFull>
      <MarketCurve start={86.5} end={90.0} fearAt={87.7} oppAt={88.6} />

      {/* LEZIONE 04 · LA PAZIENZA */}
      <LessonHeader n="04" title={["LA PAZIENZA"]} start={90.35} end={96.0} titleAt={90.6} />
      <PatienceQuote
        start={90.85}
        end={96.0}
        parts={[
          { text: "IL MERCATO TRASFERISCE DENARO", at: 91.1 },
          { text: "DAGLI IMPAZIENTI", at: 93.36 },
          { text: "ai pazienti.", at: 94.88, gold: true, serif: true },
        ]}
      />
      <KineticTitle
        start={96.05}
        end={99.35}
        lines={[
          { text: "L'INSEGNAMENTO", at: 96.7, size: 64 },
          { text: "più grande", at: 97.3, size: 70, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      <PaintingScene start={99.3} end={103.5} />

      {/* ===== SCENA 6 · IL RICORDO */}
      <PhotoFull
        src="img/buffett_selectusa_2015.jpg"
        start={103.45}
        end={105.65}
        credit="Foto: U.S. International Trade Administration, pubblico dominio"
        filter="grayscale(1) contrast(1.08)"
        objectPosition="45% 30%"
        pan={{ fromScale: 1.0, toScale: 1.1 }}
        darken={0.1}
      />
      <KineticTitle
        start={105.6}
        end={109.2}
        lines={[
          { text: "LE SUE REGOLE", at: 105.75, size: 80 },
          { text: "restano.", at: 106.3, size: 92, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      <EndCard start={111.1} end={115.5} />

      {/* ===== CAPTIONS + finishing */}
      <KaraokeCaptions />
      <Finish />
    </AbsoluteFill>
  );
};
