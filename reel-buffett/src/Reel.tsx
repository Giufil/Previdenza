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
  HookTitle,
  IconBook,
  IconBuilding,
  IconDice,
  IconTag,
  LessonHeader,
  MapScene,
  MarketCurve,
  PaintingScene,
  PatienceScene,
  PortfolioScene,
  Versus,
  YearRange,
} from "./components/Graphics";
import { BAND, C, FPS, SANS, TALK_END_S, WIDE, prog, useOrigT, useWide } from "./theme";

/**
 * All times are seconds on the ORIGINAL take; the edit (cuts + speed-ups) is applied through
 * data/edl.json by useOrigT(), so every graphic stays locked to the spoken word.
 *
 * Layout rules: face in the top third, overlays on the talking head live in the torso band,
 * captions are always on. Consecutive full-screen cutaways are CHAINED: the outgoing one has
 * fadeOut={0} and ends only once the incoming one has fully faded in (end = next.start + next.fadeIn),
 * so the talking head never flashes between two images.
 */
const PF = 0.22; // PhotoFull default fade-in

/*
 * 16:9 (YouTube) mapping. Every graphic is designed on the 1080x1920 canvas; in the wide version
 *  - <B> (torso-band overlays) is scaled into the right panel,
 *  - <F> (full-screen graphics) is scaled into the left panel (its backdrop bleeds over the whole frame),
 *  - photos (PhotoFull) and the end card are laid out natively at 1920x1080.
 * In the 9:16 version both wrappers are transparent.
 */
const BS = 0.85;
const B: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const wide = useWide();
  if (!wide) return <>{children}</>;
  const x = WIDE.panelW + (WIDE.W - WIDE.panelW - 1080 * BS) / 2;
  const y = 230 - BAND.top * BS;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${BS})` }}>{children}</div>;
};
const FS = 0.88;
const F: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const wide = useWide();
  if (!wide) return <>{children}</>;
  const x = (WIDE.panelW - 1080 * FS) / 2;
  const y = (WIDE.H - 1100 * FS) / 2 - 200 * FS; // content region of the vertical design: y 200..1300
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${FS})` }}>{children}</div>;
};

/** 16:9 only: right panel backdrop, chapter label and divider */
const CHAPTERS: [number, string][] = [
  [0, "IL LIBRO"],
  [13.4, "L'ORACOLO DI OMAHA"],
  [23.7, "BERKSHIRE HATHAWAY"],
  [65.0, "LE 4 LEZIONI"],
  [68.6, "LEZIONE 01"],
  [76.4, "LEZIONE 02"],
  [82.0, "LEZIONE 03"],
  [90.3, "LEZIONE 04"],
  [103.4, "IL RICORDO"],
];
const WideBackdrop: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(70% 90% at 75% 40%, #1b1c20 0%, ${C.black} 75%)` }} />
);
const WideChrome: React.FC = () => {
  const t = useOrigT();
  const i = CHAPTERS.reduce((k, [a], j) => (t >= a ? j : k), 0);
  const p = prog(t, CHAPTERS[i][0], CHAPTERS[i][0] + 0.5);
  if (t >= 111.0) return null;
  return (
    <>
      <div style={{ position: "absolute", left: WIDE.panelW, top: 0, width: 2, height: WIDE.H, background: `linear-gradient(180deg, transparent, ${C.gold}66, transparent)` }} />
      <div style={{ position: "absolute", left: WIDE.panelW + 60, top: 70, display: "flex", alignItems: "center", gap: 16, opacity: p }}>
        <div style={{ width: 40, height: 3, background: C.gold }} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.3em", color: C.gold }}>{CHAPTERS[i][1]}</div>
      </div>
    </>
  );
};

export const Reel: React.FC = () => {
  const wide = useWide();
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      {wide ? <WideBackdrop /> : null}
      {/* ===== BASE: edited take, re-framed */}
      <Sequence name="Video" durationInFrames={Math.round(TALK_END_S * FPS)}>
        <Talk />
      </Sequence>
      {wide ? <WideChrome /> : null}

      {/* ===== SCENA 1 · HOOK */}
      <B>
      <HookTitle start={0} end={2.35} />
      </B>

      {/* ===== SCENA 2 · IL LIBRO */}
      <B>
      <KineticTitle
        start={3.65}
        end={6.0}
        zone={wide ? "band" : "top"}
        top={wide ? undefined : 235}
        lines={[
          { text: "IL PRIMO LIBRO", at: 3.75, size: 66 },
          { text: "che ho comprato", at: 4.75, size: 60, font: "serif", italic: true, color: C.gold, weight: 600 },
        ]}
      />
      </B>
      <B>
      <KineticTitle
        start={7.45}
        end={9.4}
        lines={[
          { text: "«IL METODO WARREN BUFFETT»", at: 7.5, size: 44, color: C.gold },
          { text: "Robert G. Hagstrom", at: 7.8, size: 34, weight: 600 },
        ]}
      />
      </B>
      <B>
      <KineticTitle
        start={10.0}
        end={13.25}
        lines={[
          { text: "I PRINCIPALI CONSIGLI", at: 10.5, size: 58 },
          { text: "che ho ricevuto leggendolo", at: 11.7, size: 48, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      </B>

      {/* ===== SCENA 3 · L'ORACOLO DI OMAHA */}
      <B>
      <PhotoCard
        src="img/buffett_yearbook_1947.jpg"
        start={14.75}
        end={16.45}
        aspect={392 / 480}
        rotate={2.5}
        label="WARREN BUFFETT · 1947"
        sub="annuario scolastico"
        filter="sepia(0.35) contrast(1.05)"
      />
      </B>
      <PhotoFull
        src="img/bh_meeting_2025.jpg"
        start={16.3}
        end={18.35 + 0.25}
        fadeOut={0}
        label="ASSEMBLEA BERKSHIRE HATHAWAY"
        sub="Omaha, maggio 2025"
        credit="Foto: Good-investing, CC0 (Wikimedia Commons)"
        pan={{ fromScale: 1.1, toScale: 1.15, fromX: 30, toX: -30 }}
      >
        <KineticTitle
          start={16.35}
          end={18.6}
          zone="top"
          top={300}
          scrim={false}
          lines={[
            { text: "L'INVESTITORE PIÙ", at: 16.4, size: 62 },
            { text: "famoso di sempre", at: 16.85, size: 62, font: "serif", italic: true, weight: 600, color: C.gold },
          ]}
        />
      </PhotoFull>
      <F>
      <MapScene start={18.35} end={21.25 + PF} fadeOut={0} omahaAt={19.2} nebraskaAt={20.06} />
      </F>
      <PhotoFull
        src="img/omaha_skyline.jpg"
        start={21.25}
        end={23.65}
        label="OMAHA, NEBRASKA"
        sub="la città dove è nato e ha vissuto"
        credit="Foto: Tony Webster, CC BY 2.0 (Wikimedia Commons)"
        pan={{ fromScale: 1.08, toScale: 1.14, fromX: -40, toX: 40 }}
      />

      {/* ===== SCENA 4 · BERKSHIRE HATHAWAY */}
      <B>
      <BigStat start={23.75} end={25.75} from={1930} to={1965} countA={23.8} countB={25.0} grouping={false} pre="NEL" caption="UN'AZIENDA TESSILE IN CRISI" />
      </B>
      <PhotoFull
        src="img/berkshire_fine_spinning_1944.jpg"
        start={25.7}
        end={27.55 + PF}
        fadeOut={0}
        label="BERKSHIRE FINE SPINNING"
        sub="attività degli stabilimenti tessili, 1944"
        credit="Immagine: Berkshire Fine Spinning Associates, pubblico dominio"
        filter="sepia(0.45) contrast(1.05)"
        pan={{ fromScale: 1.04, toScale: 1.1, fromY: 20, toY: -20 }}
      >
        <KineticTitle start={26.4} end={27.77} zone="top" top={300} scrim={false} lines={[{ text: "STAVA PER FALLIRE", at: 26.5, size: 66 }]} />
      </PhotoFull>
      <PhotoFull
        src="img/berkshire_cotton_1898.jpg"
        start={27.55}
        end={28.75 + PF}
        fadeOut={0}
        label="BERKSHIRE COTTON MFG. CO."
        sub="Adams, Massachusetts · 1898"
        credit="Immagine: Mason Machine Works, pubblico dominio"
        filter="sepia(0.5) contrast(1.1)"
        pan={{ fromScale: 1.0, toScale: 1.05 }}
        objectPosition="35% 50%"
      >
        <KineticTitle start={27.6} end={28.97} zone="top" top={300} scrim={false} lines={[{ text: "BERKSHIRE HATHAWAY", at: 27.72, size: 74, font: "serif", color: C.gold }]} />
      </PhotoFull>
      <PhotoFull
        src="img/kiewit_plaza.jpg"
        start={28.75}
        end={31.0 + 0.25}
        fadeOut={0}
        label="KIEWIT PLAZA, OMAHA"
        sub="storica sede di Berkshire Hathaway"
        credit="Foto: JonClee86, CC BY-SA 3.0 (Wikimedia Commons)"
        pan={{ fromScale: 1.06, toScale: 1.12, fromY: -20, toY: 20 }}
      >
        <KineticTitle
          start={29.6}
          end={31.25}
          zone="top"
          top={300}
          scrim={false}
          lines={[
            { text: "da azienda in crisi", at: 29.6, size: 46, font: "serif", italic: true, weight: 600 },
            { text: "A CASSAFORTE", at: 29.95, size: 82, color: C.gold },
          ]}
        />
      </PhotoFull>
      <F>
      <PortfolioScene start={31.0} end={36.3 + PF} fadeOut={0} cokeAt={36.0} />
      </F>
      <PhotoFull
        src="img/cocacola_bottle.jpg"
        start={36.3}
        end={37.65 + PF}
        fadeOut={0}
        label="COCA-COLA"
        sub="in portafoglio dal 1988"
        credit="Foto: Ralf Roletschek, pubblico dominio (Wikimedia Commons)"
        pan={{ fromScale: 1.0, toScale: 1.06 }}
        darken={0.1}
      />
      <PhotoFull
        src="img/apple_store.jpg"
        start={37.65}
        end={39.4}
        label="APPLE"
        sub="in portafoglio dal 2016"
        credit="Foto: Filip Troníček, CC BY-SA 4.0 (Wikimedia Commons)"
        pan={{ fromScale: 1.04, toScale: 1.1, fromY: 20, toY: -10 }}
        darken={0.15}
      />
      <B>
      <KineticTitle
        start={39.4}
        end={41.55}
        lines={[
          { text: "I PROFITTI NON LI USA", at: 40.3, size: 56 },
          { text: "li reinveste", at: 41.0, size: 62, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      </B>
      <F>
      <CompoundScene start={41.5} end={44.4} beats={[43.3, 43.86]} />
      </F>
      <B>
      <YearRange start={44.35} end={48.7} aAt={45.56} bAt={47.48} />
      </B>
      <F>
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
      </F>
      <B>
      <BigStat start={61.25} end={65.15} pre="OGGI VALE OLTRE" from={0} to={1000} countA={62.4} countB={64.3} suffix="MILIARDI $" caption="BERKSHIRE HATHAWAY" size={140} />
      </B>

      {/* ===== SCENA 5 · LE QUATTRO LEZIONI */}
      <B>
      <KineticTitle
        start={65.1}
        end={67.0}
        lines={[
          { text: "LE 4 LEZIONI", at: 65.9, size: 84, color: C.gold },
          { text: "che ho appreso dal suo libro", at: 66.3, size: 42, font: "serif", italic: true, weight: 600 },
        ]}
      />
      </B>
      <B>
      <PhotoCard
        src="img/buffett_munger_2007.jpg"
        start={66.9}
        end={68.55}
        aspect={640 / 480}
        rotate={-2}
        label="CON CHARLIE MUNGER"
        sub="assemblea Berkshire Hathaway, 2007"
        credit="Foto: TEDizen, CC BY 2.0"
      />
      </B>

      {/* LEZIONE 01 */}
      <B>
      <LessonHeader n="01" title={["NON INVESTIRE IN", "CIÒ CHE NON CAPISCI"]} start={68.6} end={76.4} titleAt={69.0} />
      </B>
      <B>
      <Versus
        start={72.0}
        end={76.4}
        left={{ title: "INVESTIRE", sub: "sai cosa compri", icon: <IconBook />, at: 72.1 }}
        right={{ title: "SCOMMETTERE", sub: "speri che vada bene", icon: <IconDice />, at: 72.9, glowAt: 75.38, glowColor: C.red }}
      />
      </B>

      {/* LEZIONE 02 */}
      <B>
      <LessonHeader n="02" title={["IL PREZZO", "NON È IL VALORE"]} start={76.4} end={81.62} titleAt={76.8} />
      </B>
      <B>
      <Versus
        start={76.95}
        end={81.62}
        left={{ title: "PREZZO", sub: "quello che paghi", icon: <IconTag />, at: 77.06, dimAt: 80.5 }}
        right={{ title: "VALORE", sub: "quello che ottieni", icon: <IconBuilding />, at: 78.2, glowAt: 78.2 }}
      />
      </B>

      {/* LEZIONE 03 (the watch glance 81.62–82.0 is cut in the EDL) */}
      <B>
      <LessonHeader n="03" title={["PRUDENTE QUANDO", "GLI ALTRI SONO AVIDI"]} start={82.0} end={83.95} titleAt={82.3} />
      </B>
      <PhotoFull
        src="img/nyse_2008.jpg"
        start={83.75}
        end={86.5 + 0.25}
        fadeOut={0}
        label="NEW YORK STOCK EXCHANGE"
        sub="agosto 2008, alla vigilia della crisi finanziaria"
        credit="Foto: Ryan Lawler, pubblico dominio (Wikimedia Commons)"
        pan={{ fromScale: 1.06, toScale: 1.12, fromX: 20, toX: -20 }}
      >
        <KineticTitle
          start={84.3}
          end={86.75}
          zone="top"
          top={300}
          scrim={false}
          lines={[
            { text: "…e coraggioso quando", at: 84.35, size: 50, font: "serif", italic: true, weight: 600 },
            { text: "GLI ALTRI HANNO PAURA", at: 85.2, size: 60, color: C.gold },
          ]}
        />
      </PhotoFull>
      <F>
      <MarketCurve start={86.5} end={90.35 + 0.3} fadeOut={0} fearAt={87.7} oppAt={88.6} />
      </F>

      {/* LEZIONE 04 · LA PAZIENZA: money flows from the impatient to the patient */}
      <F>
      <PatienceScene start={90.35} end={96.0} flowA={91.4} flowB={94.9} impAt={93.36} patAt={94.88} />
      </F>
      <B>
      <KineticTitle
        start={96.05}
        end={99.35}
        lines={[
          { text: "L'INSEGNAMENTO", at: 96.7, size: 62 },
          { text: "più grande", at: 97.3, size: 68, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      </B>
      <F>
      <PaintingScene start={99.3} end={103.45 + PF} fadeOut={0} />
      </F>

      {/* ===== SCENA 6 · IL RICORDO */}
      <PhotoFull
        src="img/buffett_selectusa_2015.jpg"
        start={103.45}
        end={105.65}
        filter="grayscale(1) contrast(1.08)"
        objectPosition="63% 30%"
        pan={{ fromScale: 1.0, toScale: 1.06 }}
        darken={0.1}
      />
      <B>
      <KineticTitle
        start={105.6}
        end={109.2}
        lines={[
          { text: "LE SUE REGOLE", at: 105.75, size: 76 },
          { text: "restano.", at: 106.3, size: 88, font: "serif", italic: true, weight: 600, color: C.gold },
        ]}
      />
      </B>
      <EndCard start={111.1} end={115.0} />

      {/* ===== CAPTIONS (always on, including over the painting) */}
      <KaraokeCaptions />
    </AbsoluteFill>
  );
};
