import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import { LegendaSync, Palavra } from "./LegendaSync";
import palavras from "./duet-palavras.json";

const W = palavras as Palavra[];
const T = { hook: 0, nome: 4.68, resumo: 9.64, email: 12.66, fecha: 15.88, apps: 20.36, voz: 25.7, previa: 28.76, cta: 33.44, fim: 37 };
const KEYS = ["claude", "duet", "sozinho", "brasil", "você", "resumo", "aprova", "nuvem", "gmail", "slack", "canva", "shopify", "seis", "voz", "apresentação", "prévia", "pro", "max", "ultra", "comenta"];
const img = (n: string) => staticFile(`duet/${n}`);

// celular com print real do app
const Phone: React.FC<{ src: string; d?: number; w?: number; top?: number; zoom?: [number, number, number] }> = ({ src, d = 0, w = 520, top = 250, zoom }) => {
  const f = useCurrentFrame();
  const p = useSp(d, 13);
  const z = zoom ? interpolate(f, [d, d + 90], [1, zoom[0]], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 1;
  return (
    <div style={{ position: "absolute", top, left: (1080 - w) / 2, width: w, height: w * 2.1675, borderRadius: 60, overflow: "hidden", border: "10px solid #111", boxShadow: "0 40px 80px rgba(0,0,0,.25)", background: "#000", opacity: p, transform: `translateY(${(1 - p) * 220}px) rotate(${(1 - p) * 6}deg)` }}>
      <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: zoom ? `${zoom[1]}% ${zoom[2]}%` : "center" }} />
    </div>
  );
};

const Selo: React.FC<{ t: string; d: number; x: number; y: number; bg?: string; cor?: string; rot?: number; size?: number }> = ({ t, d, x, y, bg = C.or, cor = "#fff", rot = -4, size = 40 }) => {
  const p = useSp(d, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, background: bg, color: cor, fontFamily: F, fontWeight: 800, fontSize: size, padding: "14px 26px", borderRadius: 22, transform: `scale(${p}) rotate(${rot}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,.18)", whiteSpace: "nowrap", zIndex: 6 }}>{t}</div>
  );
};

const Logo: React.FC<{ n: string; d: number; x: number; y: number; size?: number }> = ({ n, d, x, y, size = 150 }) => {
  const p = useSp(d, 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size * 0.24, background: "#fff", border: `2px solid ${C.line}`, display: "flex", justifyContent: "center", alignItems: "center", boxShadow: "0 14px 34px rgba(0,0,0,.15)", transform: `scale(${p}) rotate(${(1 - p) * 25}deg)`, zIndex: 6 }}>
      <Img src={img(n)} style={{ width: "66%", height: "66%", objectFit: "contain" }} />
    </div>
  );
};

const at = (t: number, t0: number) => s(t - t0);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(0, 8);
  const glow = 1 + Math.sin(f / 8) * 0.05;
  return (
    <>
      <div style={{ position: "absolute", top: 230, left: 340, width: 400, height: 400, borderRadius: 200, background: C.or, opacity: 0.18, filter: "blur(60px)", transform: `scale(${glow * p})` }} />
      <Img src={img("duet-icon.svg")} style={{ position: "absolute", top: 230, left: 340, width: 400, height: 400, transform: `scale(${p}) rotate(${(1 - p) * -20}deg)` }} />
      <AbsoluteFill style={{ alignItems: "center", flexDirection: "column", paddingTop: 700, gap: 6 }}>
        <Kin t="UM CLAUDE QUE" w={300} size={80} d={6} />
        <Kin t="TRABALHA SOZINHO" w={800} size={96} d={14} bar />
      </AbsoluteFill>
      <Selo t="🇧🇷 já chegou no Brasil" d={at(3.1, 0)} x={230} y={1110} bg={C.ink} size={44} rot={3} />
    </>
  );
};

const Nome: React.FC = () => {
  const t0 = T.nome;
  const n = useSp(at(8.1, t0), 9);
  return (
    <>
      <Phone src={img("tela1.jpg")} w={470} top={300} />
      <div style={{ position: "absolute", top: 170, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 96, letterSpacing: -4, color: C.ink }}>Claude <span style={{ color: C.or }}>Duet</span></div>
      <Selo t="não espera você perguntar" d={at(6.34, t0)} x={60} y={640} bg="#fff" cor={C.ink} size={38} rot={-5} />
      <div style={{ position: "absolute", top: 860, right: 50, width: 520, background: "#fff", borderRadius: 30, padding: "22px 26px", display: "flex", gap: 18, alignItems: "center", boxShadow: "0 18px 40px rgba(0,0,0,.2)", transform: `scale(${n}) rotate(${(1 - n) * 8}deg)`, zIndex: 6 }}>
        <Img src={img("app-icon.jpg")} style={{ width: 80, height: 80, borderRadius: 20 }} />
        <div style={{ fontFamily: F }}>
          <div style={{ fontWeight: 700, fontSize: 30, color: C.ink }}>Claude Duet <span style={{ fontWeight: 400, color: "#999", fontSize: 24 }}>agora</span></div>
          <div style={{ fontWeight: 400, fontSize: 30, color: "#333" }}>Ele vem até você 👋</div>
        </div>
      </div>
    </>
  );
};

const Resumo: React.FC = () => (
  <>
    <Phone src={img("tela2.jpg")} zoom={[1.35, 50, 25]} />
    <Selo t="☀️ todo dia de manhã" d={10} x={60} y={330} size={40} rot={-6} />
    <Selo t="resumo do que importa" d={at(11.08, T.resumo)} x={430} y={1180} bg={C.ink} size={40} rot={4} />
  </>
);

const Email: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T.email;
  const tap = at(14.08, t0);
  const r = interpolate(f, [tap, tap + 14], [0, 1], clamp);
  return (
    <>
      <Phone src={img("tela3.jpg")} zoom={[1.3, 50, 75]} />
      <Selo t="✉️ escreve o e-mail" d={8} x={60} y={330} size={40} rot={-5} />
      <div style={{ position: "absolute", left: 640, top: 1150, width: 120, height: 120, borderRadius: 60, border: `8px solid ${C.or}`, opacity: f > tap ? 1 - r : 0, transform: `scale(${0.4 + r})`, zIndex: 7 }} />
      <Selo t="✓ só envia se você aprovar" d={at(14.64, t0)} x={180} y={1260} bg={C.ink} size={42} rot={3} />
    </>
  );
};

const Fecha: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T.fecha;
  const spin = (f * 8) % 360;
  const nuvem = useSp(at(18.44, t0), 9);
  return (
    <>
      <Phone src={img("tela4.jpg")} />
      <Selo t="📴 você fecha o app" d={6} x={60} y={330} size={40} rot={-5} />
      <div style={{ position: "absolute", top: 760, right: 60, display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 30, padding: "18px 26px", boxShadow: "0 14px 34px rgba(0,0,0,.18)", opacity: useSp(at(17.12, t0)), zIndex: 6 }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, border: `6px solid ${C.line}`, borderTopColor: C.or, transform: `rotate(${spin}deg)` }} />
        <span style={{ fontFamily: F, fontWeight: 700, fontSize: 36, color: C.ink }}>continua trabalhando</span>
      </div>
      <div style={{ position: "absolute", top: 1150, left: 140, right: 140, background: C.or, borderRadius: 30, padding: "22px 0", textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 44, color: "#fff", transform: `scale(${nuvem})`, zIndex: 6 }}>☁️ computador só dele na nuvem</div>
    </>
  );
};

const Apps: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T.apps;
  const n = Math.round(interpolate(f, [at(23.84, t0), at(24.9, t0)], [0, 6000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const g = useSp(0, 14);
  const gz = interpolate(f, [0, s(5)], [1.05, 1.2], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 260, left: 40, right: 40, height: 640, borderRadius: 40, overflow: "hidden", opacity: g * 0.9 }}>
        <Img src={img("apps.png")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${gz})` }} />
      </div>
      <Logo n="gmail.png" d={at(20.98, t0)} x={90} y={960} />
      <Logo n="slack.png" d={at(21.7, t0)} x={330} y={960} />
      <Logo n="canva.png" d={at(22.38, t0)} x={570} y={960} />
      <Logo n="shopify.png" d={at(22.94, t0)} x={810} y={960} />
      <div style={{ position: "absolute", top: 1160, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 150, letterSpacing: -6, color: C.or, opacity: f > at(23.84, t0) ? 1 : 0 }}>+{n.toLocaleString("pt-BR")}<span style={{ fontSize: 60, fontWeight: 300, color: C.ink, letterSpacing: -1 }}> apps</span></div>
    </>
  );
};

const Voz: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T.voz;
  const troca = at(27.26, t0);
  const x = interpolate(f, [troca, troca + 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <div style={{ opacity: 1 - x }}><Phone src={img("tela5.jpg")} /></div>
      <div style={{ opacity: x, transform: `scale(${0.9 + x * 0.1})` }}><Phone src={img("tela6.jpg")} d={troca} /></div>
      <Selo t="🎙️ você pede por voz" d={6} x={60} y={330} size={40} rot={-5} />
      <Selo t="📊 apresentação pronta" d={troca + 4} x={360} y={1230} bg={C.ink} size={42} rot={4} />
    </>
  );
};

const Previa: React.FC = () => {
  const t0 = T.previa;
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", flexDirection: "column", paddingTop: 300, gap: 8 }}>
        <Kin t="JÁ DÁ PRA ENTRAR" w={300} size={78} d={0} />
        <Kin t="NA LISTA" w={800} size={160} d={8} bar />
      </AbsoluteFill>
      <Img src={img("app-icon.jpg")} style={{ position: "absolute", top: 760, left: 440, width: 200, height: 200, borderRadius: 48, transform: `scale(${useSp(at(29.44, t0), 9)})` }} />
      <Selo t="Pro" d={at(31.68, t0)} x={150} y={1080} size={64} rot={-6} />
      <Selo t="Max" d={at(32.22, t0)} x={420} y={1110} bg={C.ink} size={64} rot={3} />
      <Selo t="Ultra" d={at(32.8, t0)} x={690} y={1080} size={64} rot={-3} />
    </>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = f > 25 ? 1 + Math.max(0, Math.sin((f - 25) / 6)) * 0.04 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 20, paddingBottom: 300 }}>
      <Img src={img("duet-icon.svg")} style={{ width: 260, height: 260, transform: `scale(${useSp(0, 9)})` }} />
      <Kin t="COMENTA" w={300} size={110} d={4} />
      <div style={{ transform: `scale(${pulse})` }}><Kin t="DUET" w={800} size={250} d={10} bar /></div>
      <div style={{ fontFamily: F, fontWeight: 300, fontSize: 52, color: C.ink, opacity: useSp(20) }}>que eu te mando <span style={{ fontWeight: 700, color: C.or }}>o link.</span></div>
    </AbsoluteFill>
  );
};

const scenes: [number, number, React.FC, string][] = [
  [T.hook, T.nome, Hook, "impacto"],
  [T.nome, T.resumo, Nome, "whoosh"],
  [T.resumo, T.email, Resumo, "whoosh"],
  [T.email, T.fecha, Email, "whoosh"],
  [T.fecha, T.apps, Fecha, "whoosh"],
  [T.apps, T.voz, Apps, "whoosh"],
  [T.voz, T.previa, Voz, "whoosh"],
  [T.previa, T.cta, Previa, "impacto"],
  [T.cta, T.fim, Cta, "sucesso"],
];

// pops nos momentos em que algo novo entra na tela
const POPS = [3.1, 8.1, 11.08, 14.08, 14.64, 18.44, 20.98, 21.7, 22.38, 22.94, 27.26, 31.68, 32.22, 32.8];

export const DUET_FRAMES = s(T.fim);

export const Duet: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [DUET_FRAMES - 20, DUET_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, opacity: fadeOut }}>
      <Bg />
      <div style={{ position: "absolute", top: 90, width: "100%", display: "flex", justifyContent: "center", zIndex: 8 }}>
        <div style={{ fontFamily: F, fontWeight: 400, fontSize: 30, color: "#3A3A3A", background: "#fff", border: `2px solid ${C.line}`, borderRadius: 40, padding: "8px 26px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.or }} />novo da Anthropic
        </div>
      </div>
      {scenes.map(([a, b, Comp, sfx], i) => (
        <Sequence key={i} from={s(a)} durationInFrames={s(b) - s(a)}>
          <Comp />
          {i > 0 && <Wipe />}
          <Audio src={staticFile(`${sfx}.wav`)} volume={0.2} />
        </Sequence>
      ))}
      {POPS.map((t, i) => (
        <Sequence key={`p${i}`} from={s(t)} durationInFrames={20}><Audio src={staticFile("pop.wav")} volume={0.18} /></Sequence>
      ))}
      <LegendaSync words={W} keys={KEYS} top={1480} />
      <Audio src={staticFile("voz-duet.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, DUET_FRAMES - 60, DUET_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
