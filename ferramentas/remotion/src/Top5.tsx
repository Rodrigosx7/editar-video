import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./top5-palavras.json";

type W = { w: string; s: number; e: number };
const WORDS = palavras as W[];

// trechos da narração (s), tirados do tempo de cada palavra (Whisper)
const T = { hook: 0, r5: 5.82, r4: 17.44, r3: 28.22, r2: 41.92, r1: 52.96, alerta: 63.6, cta: 69.52, fim: 74 };

// palavras em laranja
const KEYS = ["react", "linux", "karpathy", "239", "arquivo", "pediu", "everything", "claude", "319", "200", "pronto", "superpowers", "335", "teste", "apaga", "pocock", "343", "perguntas", "tarefas", "rea", "494", "reversa", "recria", "47", "44", "suspeito", "skills", "links"];

// legenda sincronizada: blocos de até 3 palavras (quebra em pontuação), palavra atual em destaque
const BLOCKS: W[][] = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const next = WORDS[i + 1];
    const pausa = next && next.s - w.e > 0.35;
    if (cur.length >= 3 || /[.,!?:]$/.test(w.w) || pausa || !next) { out.push(cur); cur = []; }
  });
  return out;
})();

const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const b = BLOCKS.find((bl, i) => t >= bl[0].s - 0.05 && t < (BLOCKS[i + 1] ? BLOCKS[i + 1][0].s - 0.05 : bl[bl.length - 1].e + 0.6));
  if (!b) return null;
  const inB = interpolate(t, [b[0].s - 0.05, b[0].s + 0.08], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 1440, left: 70, right: 70, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 76, letterSpacing: -2, lineHeight: 1.1, zIndex: 10, opacity: inB, transform: `translateY(${(1 - inB) * 16}px)` }}>
      {b.map((w, i) => {
        const limpa = w.w.toLowerCase().replace(/[.,!?:]/g, "");
        const k = KEYS.some((kk) => limpa.startsWith(kk));
        const atual = t >= w.s && t < w.e + 0.05;
        return <span key={i} style={{ color: k ? C.or : C.ink, marginRight: 18, display: "inline-block", transform: `scale(${atual ? 1.08 : 1})` }}>{w.w}</span>;
      })}
    </div>
  );
};

// gancho: skills de IA passaram React e Linux
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const rows: [string, number, boolean][] = [["skills de IA", 343, true], ["react", 247, false], ["linux", 232, false]];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", flexDirection: "column", gap: 10, paddingTop: 240 }}>
        <Kin t="AS SKILLS DE IA" w={300} size={84} d={0} />
        <Kin t="PASSARAM" w={800} size={190} d={8} bar />
      </AbsoluteFill>
      {rows.map(([n, v, hi], i) => {
        const from = [2, 0, 1][i];
        const y = interpolate(f, [70, 86], [from, i], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const p = useSp(20 + i * 6);
        return (
          <div key={n} style={{ position: "absolute", top: 760 + y * 150, left: 90, right: 90, display: "flex", alignItems: "center", gap: 24, opacity: p }}>
            <span style={{ fontFamily: F, fontWeight: 700, fontSize: 44, color: hi ? C.or : C.ink, width: 60 }}>{Math.round(y) + 1}º</span>
            <div style={{ flex: 1, height: 110, borderRadius: 24, background: hi ? C.or : C.card, border: `2px solid ${hi ? C.or : C.line}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px" }}>
              <span style={{ fontFamily: F, fontWeight: 600, fontSize: 50, color: hi ? "#fff" : C.ink }}>{n}</span>
              <span style={{ fontFamily: F, fontWeight: 300, fontSize: 40, color: hi ? "#fff" : "#555" }}>★ {v}k</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

// cena de cada posição: número, card com logo e estrelas, 3 tópicos sincronizados com a fala
type Topico = [string, number]; // texto, segundo em que aparece (tempo absoluto)
const Rank: React.FC<{ n: number; t0: number; repo: string; nome: string; stars: number; logo: string; logoBg?: string; tag: string; topicos: Topico[]; alerta?: number }> = ({ n, t0, repo, nome, stars, logo, logoBg = "#fff", tag, topicos, alerta }) => {
  const f = useCurrentFrame();
  const a = useSp(0, 10);
  const b = useSp(8);
  const lg = useSp(14, 9);
  const v = Math.round(interpolate(f, [12, 50], [0, stars], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const al = alerta ? useSp(s(alerta - t0), 9) : 0;
  return (
    <>
      <div style={{ position: "absolute", top: 190, left: 90, display: "flex", alignItems: "flex-end", gap: 24 }}>
        <span style={{ fontFamily: F, fontWeight: 800, fontSize: 250, lineHeight: 0.8, color: C.or, letterSpacing: -12, transform: `scale(${a})`, transformOrigin: "left bottom", display: "inline-block" }}>{n}º</span>
        <span style={{ fontFamily: F, fontWeight: 300, fontSize: 44, color: "#3A3A3A", marginBottom: 10, opacity: b }}>lugar</span>
      </div>
      <div style={{ position: "absolute", top: 470, left: 90, right: 90, background: C.card, border: `2px solid ${C.line}`, borderRadius: 34, padding: "30px 36px", display: "flex", gap: 30, alignItems: "center", opacity: b, transform: `translateY(${(1 - b) * 50}px)` }}>
        <div style={{ width: 170, height: 170, borderRadius: 36, overflow: "hidden", background: logoBg, border: `2px solid ${C.line}`, flexShrink: 0, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${lg}) rotate(${(1 - lg) * -10}deg)` }}>
          <Img src={staticFile(`top5/${logo}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "monospace", fontSize: 26, color: "#666", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{repo}</div>
          <div style={{ fontFamily: F, fontWeight: 600, fontSize: 66, color: C.ink, letterSpacing: -2, lineHeight: 1.02 }}>{nome}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10 }}>
            <span style={{ fontFamily: F, fontWeight: 800, fontSize: 58, color: C.or }}>★ {v}k</span>
            <span style={{ fontFamily: F, fontWeight: 400, fontSize: 26, color: C.ink, background: C.bg, border: `2px solid ${C.line}`, borderRadius: 30, padding: "6px 16px" }}>{tag}</span>
          </div>
        </div>
      </div>
      {topicos.map(([txt, at], i) => {
        const p = useSp(s(at - t0), 12);
        return (
          <div key={i} style={{ position: "absolute", top: 790 + i * 150, left: 90, right: 90, display: "flex", gap: 24, alignItems: "center", opacity: p, transform: `translateX(${(1 - p) * -50}px)` }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: C.or, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 36, display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontFamily: F, fontWeight: 600, fontSize: 44, color: C.ink, lineHeight: 1.15, letterSpacing: -1 }}>{txt}</div>
          </div>
        );
      })}
      {alerta !== undefined && (
        <div style={{ position: "absolute", top: 1240, left: 90, right: 90, background: C.ink, borderRadius: 26, padding: "22px 30px", display: "flex", gap: 20, alignItems: "center", opacity: al, transform: `scale(${0.8 + al * 0.2}) rotate(${(1 - al) * -3}deg)` }}>
          <span style={{ fontSize: 46 }}>⚠️</span>
          <span style={{ fontFamily: F, fontWeight: 600, fontSize: 40, color: "#fff" }}>+47 mil estrelas em <span style={{ color: C.or }}>44 horas</span>. suspeito.</span>
        </div>
      )}
    </>
  );
};

const R5: React.FC = () => <Rank n={5} t0={T.r5} repo="multica-ai/andrej-karpathy-skills" nome="Karpathy Skills" stars={239} logo="multica.png" logoBg="#2b2b2b" tag="1 arquivo só" topicos={[["regras do Andrej Karpathy", 10.22], ["antes de mexer, explica o plano", 12.86], ["só altera o que você pediu", 15.56]]} />;
const R4: React.FC = () => <Rank n={4} t0={T.r4} repo="affaan-m/everything-claude-code" nome="Everything Claude Code" stars={319} logo="ecc-icon.svg" logoBg="#fff" tag="200+ skills" topicos={[["200+ skills e dezenas de agentes", 21.42], ["revisão, testes, segurança, memória", 24.86], ["tudo pronto pra usar", 27.82]]} />;
const R3: React.FC = () => <Rank n={3} t0={T.r3} repo="obra/superpowers" nome="Superpowers" stars={335} logo="superpowers.png" tag="método completo" topicos={[["primeiro planeja", 34.4], ["escreve o teste antes do código", 35.48], ["sem teste? apaga e refaz", 38.38]]} />;
const R2: React.FC = () => <Rank n={2} t0={T.r2} repo="mattpocock/skills" nome="Matt Pocock Skills" stars={343} logo="mattpocock.png" tag="coleção" topicos={[["te entrevista antes de programar", 46.52], ["escreve a especificação", 49.18], ["quebra em tarefas pequenas", 50.62]]} />;
const R1: React.FC = () => <Rank n={1} t0={T.r1} repo="morluto/rea" nome="REA" stars={494} logo="rea.png" tag="engenharia reversa" topicos={[["estuda um app pronto", 58.8], ["descobre como a função funciona", 60.0], ["recria no seu projeto", 62.04]]} alerta={T.alerta} />;

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const q = useSp(20, 9);
  const pulse = f > 30 ? 1 + Math.max(0, Math.sin((f - 30) / 6)) * 0.04 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 20, paddingBottom: 300 }}>
      <Kin t="COMENTA" w={300} size={110} d={0} />
      <div style={{ transform: `scale(${pulse})` }}><Kin t="SKILLS" w={800} size={240} d={6} bar /></div>
      <div style={{ fontFamily: F, fontWeight: 300, fontSize: 52, color: C.ink, textAlign: "center", marginTop: 30, opacity: q }}>
        que eu te mando a <span style={{ fontWeight: 700, color: C.or }}>lista com os links.</span>
      </div>
    </AbsoluteFill>
  );
};

const scenes: [number, number, React.FC, string][] = [
  [T.hook, T.r5, Hook, "impacto"],
  [T.r5, T.r4, R5, "whoosh"],
  [T.r4, T.r3, R4, "whoosh"],
  [T.r3, T.r2, R3, "whoosh"],
  [T.r2, T.r1, R2, "whoosh"],
  [T.r1, T.cta, R1, "impacto"],
  [T.cta, T.fim, Cta, "sucesso"],
];

export const TOP5_FRAMES = s(T.fim);

export const Top5: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [TOP5_FRAMES - 20, TOP5_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, opacity: fadeOut }}>
      <Bg />
      <div style={{ position: "absolute", top: 110, width: "100%", display: "flex", justifyContent: "center", zIndex: 5 }}>
        <div style={{ fontFamily: F, fontWeight: 400, fontSize: 30, color: "#3A3A3A", background: "#fff", border: `2px solid ${C.line}`, borderRadius: 40, padding: "8px 26px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.or }} />top 5 skills do GitHub
        </div>
      </div>
      {scenes.map(([a, b, Comp, sfx], i) => (
        <Sequence key={i} from={s(a)} durationInFrames={s(b) - s(a)}>
          <Comp />
          {i > 0 && <Wipe />}
          <Audio src={staticFile(`${sfx}.wav`)} volume={0.2} />
        </Sequence>
      ))}
      <Legenda />
      <Sequence from={s(T.alerta)} durationInFrames={30}><Audio src={staticFile("buzz.wav")} volume={0.15} /></Sequence>
      <Audio src={staticFile("voz-top5.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, TOP5_FRAMES - 60, TOP5_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" }) * (fr > s(T.cta) + 60 ? 1.8 : 1)} />
    </AbsoluteFill>
  );
};
