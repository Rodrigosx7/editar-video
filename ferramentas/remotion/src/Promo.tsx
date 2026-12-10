import "@fontsource-variable/inter-tight";
import React from "react";
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from "remotion";

// Estilo de referência: fundo claro com grade de pontos, título preto em negrito,
// rótulo pequeno acima, ícones laranja, legenda pequena embaixo com palavra laranja.
export const C = { bg: "#F3F3F1", ink: "#111111", mute: "#8A8A8A", or: "#FF5A1F", card: "#FFFFFF", line: "#E2E2DE" };
export const F = "'Inter Tight Variable', sans-serif";
export const s = (t: number) => Math.round(t * 30);

// início de cada trecho da narração (s), medido por silencedetect
const T = [0, 3.88, 5.95, 8.07, 12.79, 16.84, 22.07, 26.8, 30.9, 38];

export const useSp = (delay = 0, damping = 14) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping } });
};
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Bg: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg, backgroundImage: `radial-gradient(${C.line} 2.5px, transparent 2.5px)`, backgroundSize: "44px 44px" }} />
);

export const Head: React.FC<{ label: string; title: string; badge?: string }> = ({ label, title, badge }) => {
  const a = useSp(0);
  const b = useSp(6);
  const c = useSp(14, 8);
  return (
    <div style={{ position: "absolute", top: 210, left: 90, right: 90 }}>
      <div style={{ fontFamily: F, fontWeight: 300, fontSize: 42, color: "#3A3A3A", opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 112, color: C.ink, letterSpacing: -4, lineHeight: 1.05, opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>{title}</div>
        {badge && <div style={{ minWidth: 76, height: 76, borderRadius: 38, background: C.or, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 44, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 18px", transform: `scale(${c})` }}>{badge}</div>}
      </div>
    </div>
  );
};

export const Caption: React.FC<{ text: string; keys: string[]; dur: number }> = ({ text, keys, dur }) => {
  const f = useCurrentFrame();
  const words = text.split(" ");
  const per = Math.max(4, Math.floor((dur - 6) / words.length));
  const chunk = 3;
  const idx = Math.min(words.length - 1, Math.floor(f / per));
  const start = Math.floor(idx / chunk) * chunk;
  const shown = words.slice(start, start + chunk);
  return (
    <div style={{ position: "absolute", top: 1470, left: 70, right: 70, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 70, letterSpacing: -2, lineHeight: 1.15, zIndex: 10 }}>
      {shown.map((w, i) => {
        const k = keys.some((kk) => w.toLowerCase().replace(/[.,!?:]/g, "").startsWith(kk.replace(/[!]/g, "")));
        const on = start + i <= idx;
        return <span key={start + i} style={{ color: k ? C.or : C.ink, opacity: on ? 1 : 0.35, marginRight: 16, display: "inline-block", transform: `scale(${start + i === idx ? 1.06 : 1})` }}>{w}</span>;
      })}
    </div>
  );
};

export const Icon: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 110 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: C.or, display: "flex", justifyContent: "center", alignItems: "center", fontSize: size * 0.5, color: "#fff", fontFamily: F, fontWeight: 800, flexShrink: 0 }}>{children}</div>
);

export const Kin: React.FC<{ t: string; w: number; size: number; d: number; bar?: boolean; strike?: number }> = ({ t, w, size, d, bar, strike = 0 }) => {
  const p = useSp(d, 11);
  return (
    <div style={{ position: "relative", alignSelf: "center", fontFamily: F, fontWeight: w, fontSize: size, lineHeight: 0.95, letterSpacing: w > 500 ? -6 : -2, color: bar ? "#fff" : C.ink, background: bar ? C.or : "transparent", padding: bar ? "6px 26px 12px" : 0,
      opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + p * 0.1})` }}>
      {t}
      {strike > 0 && <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 14, background: C.ink, transformOrigin: "left", transform: `scaleX(${strike}) rotate(-4deg)` }} />}
    </div>
  );
};
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [88, 102], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 18, paddingBottom: 260 }}>
      <Kin t="VOCÊ GRAVA EM" w={300} size={84} d={0} />
      <Kin t="10 MIN" w={800} size={230} d={6} />
      <Kin t="E EDITA EM" w={300} size={84} d={38} />
      <Kin t="3 HORAS" w={800} size={190} d={44} bar strike={strike} />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const txt = "> edita meu vídeo";
  const n = Math.min(txt.length, Math.floor(f / 2));
  const p = useSp(4);
  return (
    <>
      <Head label="e se o" title="Claude Code" />
      <div style={{ position: "absolute", top: 560, left: 90, right: 90, background: C.ink, borderRadius: 36, padding: 50, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
        <div style={{ display: "flex", gap: 14, marginBottom: 40 }}>{["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 24, height: 24, borderRadius: 12, background: c }} />)}</div>
        <div style={{ fontFamily: "monospace", fontSize: 58, color: "#fff" }}>{txt.slice(0, n)}<span style={{ color: C.or, opacity: Math.floor(f / 8) % 2 }}>▌</span></div>
      </div>
    </>
  );
};

const Folder: React.FC<{ t: string; i: number }> = ({ t, i }) => {
  const p = useSp(10 + i * 7, 10);
  const x = 90 + (i % 2) * 470, y = 560 + Math.floor(i / 2) * 300;
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 26, transform: `scale(${p})` }}>
      <svg width="130" height="104" viewBox="0 0 130 104"><path d="M0 14 Q0 0 14 0 H50 L62 14 H116 Q130 14 130 28 V90 Q130 104 116 104 H14 Q0 104 0 90 Z" fill={C.or} /></svg>
      <span style={{ fontFamily: F, fontWeight: 600, fontSize: 48, color: C.ink }}>{t}</span>
    </div>
  );
};
const S3: React.FC = () => (
  <>
    <Head label="conheça a skill" title="editar-video" />
    {["transcrever", "cortar", "legendar", "animar"].map((t, i) => <Folder key={t} t={t} i={i} />)}
  </>
);

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const words = ["você", "grava", "em", "dez", "minutos"];
  const blocks = [3, 1.2, 4, 1, 2.5, 0.9, 3.2];
  const k = interpolate(f, [55, 95], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <Head label="com Whisper ela" title="transcreve" />
      <div style={{ position: "absolute", top: 560, left: 90, right: 90, display: "flex", flexWrap: "wrap", gap: 18 }}>
        {words.map((w, i) => {
          const p = interpolate(f, [6 + i * 6, 14 + i * 6], [0, 1], clamp);
          return <div key={i} style={{ fontFamily: F, fontWeight: 700, fontSize: 48, color: C.ink, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, padding: "14px 26px", opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>{w}<span style={{ color: C.or, fontSize: 28, marginLeft: 10 }}>{(i * 0.42).toFixed(2)}s</span></div>;
        })}
      </div>
      <div style={{ position: "absolute", top: 900, left: 90, right: 90, height: 150, display: "flex", alignItems: "center" }}>
        {blocks.map((b, i) => {
          const sil = i % 2 === 1;
          return <div key={i} style={{ width: sil ? b * 70 * (1 - k) : b * 70, height: sil ? 150 : 120, margin: sil ? 0 : "0 4px", borderRadius: 16, background: sil ? `repeating-linear-gradient(45deg, ${C.ink}33 0 12px, transparent 12px 24px)` : C.or, opacity: sil ? 1 - k : 1 }} />;
        })}
      </div>
      <div style={{ position: "absolute", top: 1100, left: 90, fontFamily: F, fontWeight: 300, fontSize: 40, color: "#555", opacity: k }}>✂ pausas e tropeços: cortados</div>
    </>
  );
};

const S5: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [70, 80], [1, 1.25], clamp);
  const p = useSp(40, 10);
  return (
    <>
      <Head label="e monta tudo" title="na tela" />
      <div style={{ position: "absolute", top: 520, left: 240, width: 600, height: 640, borderRadius: 40, overflow: "hidden", background: "#2b2b2b" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})` }}>
          <div style={{ position: "absolute", left: 190, top: 130, width: 220, height: 220, borderRadius: 110, background: "#555" }} />
          <div style={{ position: "absolute", left: 90, top: 380, width: 420, height: 380, borderRadius: 210, background: "#555" }} />
        </div>
        <div style={{ position: "absolute", bottom: 50, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 40 }}>
          {["legenda", "palavra", "a", "palavra"].map((w, i) => <span key={i} style={{ color: i === Math.min(3, Math.floor(f / 9)) ? C.or : "#fff", marginRight: 12 }}>{w}</span>)}
        </div>
        {f > 70 && <div style={{ position: "absolute", top: 24, right: 24, fontFamily: F, fontWeight: 800, fontSize: 30, color: "#fff", background: C.or, padding: "8px 16px", borderRadius: 12 }}>zoom 125%</div>}
      </div>
      <div style={{ position: "absolute", top: 1200, left: 90, right: 90, background: C.card, border: `2px solid ${C.line}`, borderRadius: 30, padding: "28px 36px", display: "flex", gap: 26, alignItems: "center", transform: `translateY(${(1 - p) * 200}px)`, opacity: p, boxShadow: "0 20px 50px #0002" }}>
        <Icon size={80}>▤</Icon>
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 48, color: C.ink }}>cards animados</div>
      </div>
    </>
  );
};

const Num: React.FC<{ to: number; label: string; delay: number; top: number }> = ({ to, label, delay, top }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [delay, delay + 30], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const p = useSp(delay);
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90, display: "flex", alignItems: "baseline", gap: 30, opacity: p }}>
      <span style={{ fontFamily: F, fontWeight: 800, fontSize: 200, color: C.or, lineHeight: 1, letterSpacing: -6 }}>{v}</span>
      <span style={{ fontFamily: F, fontWeight: 600, fontSize: 58, color: C.ink }}>{label}</span>
    </div>
  );
};
const S6: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Head label="a biblioteca tem" title="de tudo" />
      <Num to={60} label="animações de texto" delay={0} top={520} />
      <Num to={10} label="transições" delay={35} top={760} />
      <div style={{ position: "absolute", top: 1040, left: 90, right: 90, display: "flex", gap: 9, alignItems: "center", height: 200, opacity: interpolate(f, [70, 85], [0, 1], clamp) }}>
        {[...Array(32)].map((_, i) => {
          const duck = i > 10 && i < 22 ? 0.35 : 1;
          return <div key={i} style={{ flex: 1, height: (40 + Math.abs(Math.sin(f / 5 + i * 0.7)) * 150) * duck, borderRadius: 8, background: duck < 1 ? C.ink : C.or }} />;
        })}
      </div>
      <div style={{ position: "absolute", top: 1280, left: 90, fontFamily: F, fontWeight: 300, fontSize: 38, color: "#555", opacity: interpolate(f, [80, 95], [0, 1], clamp) }}>sons + trilha que abaixa sob a voz</div>
    </>
  );
};

const Check: React.FC<{ t: string; v: string; d: number; i: number }> = ({ t, v, d, i }) => {
  const f = useCurrentFrame();
  const p = useSp(d - 30);
  const ok = f > d;
  return (
    <div style={{ position: "absolute", top: 560 + i * 200, left: 90, right: 90, display: "flex", alignItems: "center", gap: 30, background: C.card, border: `2px solid ${ok ? C.or : C.line}`, borderRadius: 30, padding: "30px 40px", opacity: p, transform: `translateX(${(1 - p) * -80}px)` }}>
      <div style={{ width: 72, height: 72, borderRadius: 36, background: ok ? C.or : C.line, color: "#fff", fontSize: 44, fontWeight: 800, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${ok ? 1 : 0.8})` }}>{ok ? "✓" : ""}</div>
      <span style={{ fontFamily: F, fontWeight: 600, fontSize: 54, color: C.ink, flex: 1 }}>{t}</span>
      <span style={{ fontFamily: F, fontWeight: 300, fontSize: 38, color: "#555" }}>{v}</span>
    </div>
  );
};
const S7: React.FC = () => (
  <>
    <Head label="antes de entregar" title="confere tudo" badge="✓" />
    <Check t="volume" v="-14 LUFS" d={40} i={0} />
    <Check t="quadros pretos" v="nenhum" d={60} i={1} />
    <Check t="zonas seguras" v="ok" d={80} i={2} />
  </>
);

const Approve: React.FC<{ t: string; i: number }> = ({ t, i }) => {
  const f = useCurrentFrame();
  const p = useSp(i * 14);
  const done = f > 18 + i * 14;
  return (
    <div style={{ position: "absolute", top: 560 + i * 190, left: 90, right: 90, display: "flex", justifyContent: "space-between", alignItems: "center", background: C.card, border: `2px solid ${C.line}`, borderRadius: 30, padding: "30px 40px", opacity: p, transform: `scale(${0.85 + p * 0.15})` }}>
      <span style={{ fontFamily: F, fontWeight: 600, fontSize: 58, color: C.ink }}>{t}</span>
      <span style={{ fontFamily: F, fontWeight: 800, fontSize: 36, color: done ? "#fff" : C.ink, background: done ? C.or : C.line, padding: "14px 28px", borderRadius: 18 }}>{done ? "✓ aprovado" : "aprovar"}</span>
    </div>
  );
};
const S8: React.FC = () => {
  const p = useSp(75, 9);
  return (
    <>
      <Head label="você só aprova" title="3 coisas" badge="3" />
      {["o plano", "os efeitos", "a prévia"].map((t, i) => <Approve key={t} t={t} i={i} />)}
      <div style={{ position: "absolute", top: 1180, left: 90, fontFamily: F, fontWeight: 800, fontSize: 64, color: C.or, transform: `scale(${p})`, transformOrigin: "left" }}>o resto é com ela.</div>
    </>
  );
};

const S9: React.FC = () => {
  const f = useCurrentFrame();
  const q = useSp(66, 9);
  const pulse = 1 + Math.max(0, Math.sin((f - 80) / 6)) * 0.04 * (f > 80 ? 1 : 0);
  return (
    <>
      <Head label="grátis e" title="open source" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 20, paddingTop: 200 }}>
        <Kin t="COMENTA" w={300} size={110} d={58} />
        <div style={{ transform: `scale(${pulse})` }}><Kin t="SKILL" w={800} size={260} d={64} bar /></div>
        <div style={{ fontFamily: F, fontWeight: 300, fontSize: 52, color: C.ink, textAlign: "center", marginTop: 30, opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>
          que eu te mando o <span style={{ fontWeight: 700, color: C.or }}>link no direct.</span>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const Wipe: React.FC = () => {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, 8], [0, -1920], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ background: C.or, transform: `translateY(${y}px)` }} />;
};

type Sc = [number, number, React.FC, string, string, string[]];
const scenes: Sc[] = [
  [T[0], T[1], S1, "impacto", "você grava em dez minutos e edita em três horas?", ["três", "horas"]],
  [T[1], T[2], S2, "clique", "e se o Claude Code editasse por você?", ["claude", "code"]],
  [T[2], T[3], S3, "pop", "conheça a skill editar vídeo!", ["editar", "vídeo"]],
  [T[3], T[4], S4, "whoosh", "transcreve cada palavra e corta pausas e tropeços sozinha", ["palavra", "corta", "sozinha"]],
  [T[4], T[5], S5, "pop", "legenda palavra a palavra, cards animados, zoom nos cortes", ["legenda", "cards", "zoom"]],
  [T[5], T[6], S6, "whoosh", "sessenta animações, dez transições, efeitos e trilha com ducking", ["sessenta", "dez", "ducking"]],
  [T[6], T[7], S7, "whoosh", "antes de entregar ela confere tudo: volume, quadros pretos, zonas seguras", ["confere", "tudo"]],
  [T[7], T[8], S8, "clique", "você só aprova o plano, os efeitos e a prévia. o resto é com ela!", ["aprova", "ela"]],
  [T[8], T[9], S9, "sucesso", "", []],
];

export const PROMO_FRAMES = s(T[T.length - 1]);

export const Promo: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [PROMO_FRAMES - 20, PROMO_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, opacity: fadeOut }}>
      <Bg />
      <div style={{ position: "absolute", top: 110, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: F, fontWeight: 400, fontSize: 30, color: "#3A3A3A", background: "#fff", border: `2px solid ${C.line}`, borderRadius: 40, padding: "8px 26px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.or }} />skill editar-video
        </div>
      </div>
      {scenes.map(([a, b, Comp, sfx, cap, keys], i) => {
        const dur = s(b) - s(a);
        return (
          <Sequence key={i} from={s(a)} durationInFrames={dur}>
            <Comp />
            {cap && <Caption text={cap} keys={keys} dur={dur} />}
            {i > 0 && <Wipe />}
            <Audio src={staticFile(`${sfx}.wav`)} volume={0.22} />
          </Sequence>
        );
      })}
      {[40, 60, 80].map((d) => <Sequence key={d} from={s(T[6]) + d} durationInFrames={20}><Audio src={staticFile("ding.wav")} volume={0.16} /></Sequence>)}
      <Audio src={staticFile("voz.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, PROMO_FRAMES - 60, PROMO_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" }) * (fr > s(T[8]) + 60 ? 1.8 : 1)} />
    </AbsoluteFill>
  );
};
