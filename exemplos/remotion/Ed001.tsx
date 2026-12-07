import "@fontsource-variable/manrope";
import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, Easing,
} from "remotion";
import dados from "../public/ed001/palavras.json";

// Paleta Impulse
const MARINHO = "#021F4A", ROYAL = "#023882", ELETRICO = "#0158CF", CEU = "#0297F9", CIANO = "#0CE4FC", CLARO = "#F7FAFC";
const FONTE = "'Manrope Variable', Manrope, sans-serif";
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);

const FALA = dados.dur; // 13.66
const FIM = FALA + 2.6; // card final
export const ED001_FRAMES = f(FIM);

// Seções (segundos, no tempo já cortado)
const A_FIM = 3.08, B_FIM = 6.9, C_FIM = 8.36;
const DESTAQUES = ["concorrente", "venda", "impulse", "site", "google", "profissional", "shopee", "mercado", "livre"];

// zoom por trecho entre cortes (alterna para esconder o jump cut)
const ZOOMS = [1.0, 1.1, 1.0, 1.15, 1.0, 1.28, 1.0, 1.08, 1.0, 1.08, 1.0];

const useSpr = (inicio: number, damping = 14) => {
  const frame = useCurrentFrame();
  return spring({ frame: frame - f(inicio), fps: FPS, config: { damping } });
};

// ---------- Vídeo (rosto) ----------
const Rosto: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const split = t < A_FIM || (t >= C_FIM && t < FALA);
  let idx = dados.cuts.findIndex((c) => t < c);
  if (idx < 0) idx = ZOOMS.length - 1;
  const inicioTrecho = idx === 0 ? 0 : dados.cuts[idx - 1];
  const alvo = ZOOMS[idx];
  // zoom com ease rápido no começo do trecho
  const p = interpolate(t - inicioTrecho, [0, 0.18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const anterior = idx === 0 ? alvo : ZOOMS[idx - 1];
  let escala = anterior + (alvo - anterior) * p;
  // shake leve em "venda"
  const vendaT = 6.08;
  const shake = t > vendaT && t < vendaT + 0.25 ? Math.sin((t - vendaT) * 90) * 10 * (1 - (t - vendaT) / 0.25) : 0;
  if (split) {
    // metade de baixo: rosto (centro do rosto ~35% da altura do quadro)
    return (
      <AbsoluteFill style={{ top: 960, height: 960, overflow: "hidden" }}>
        <OffthreadVideo src={staticFile("ed001/cortado.mp4")}
          style={{ width: 1080, height: 1920, position: "absolute", top: -190, transform: `scale(${escala * 1.05})`, transformOrigin: "50% 35%" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo src={staticFile("ed001/cortado.mp4")}
        style={{ width: 1080, height: 1920, transform: `translateX(${shake}px) scale(${escala})`, transformOrigin: "50% 32%" }} />
    </AbsoluteFill>
  );
};

// ---------- Legenda palavra a palavra ----------
type Palavra = { w: string; s: number; e: number };
const juntarPalavras = (): Palavra[] => {
  const out: Palavra[] = [];
  for (const p of dados.words as Palavra[]) {
    if (p.w.startsWith("-") && out.length) { out[out.length - 1] = { ...out[out.length - 1], w: out[out.length - 1].w + p.w, e: p.e }; continue; }
    out.push({ ...p });
  }
  return out;
};
const PALAVRAS = juntarPalavras();
// grupos de até 3 palavras, quebrando em pontuação
const GRUPOS: Palavra[][] = (() => {
  const g: Palavra[][] = []; let cur: Palavra[] = [];
  PALAVRAS.forEach((p) => { cur.push(p); if (cur.length >= 3 || /[.,]$/.test(p.w)) { g.push(cur); cur = []; } });
  if (cur.length) g.push(cur); return g;
})();
const limpa = (w: string) => w.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");

const Legenda: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t >= FALA || (t >= B_FIM && t < C_FIM)) return null; // seção C tem o título grande
  const grupo = GRUPOS.find((g, i) => t >= g[0].s - 0.05 && t < (GRUPOS[i + 1]?.[0].s ?? FALA) - 0.05);
  if (!grupo) return null;
  if (!grupo.some((p) => t >= p.s - 0.02)) return null;
  const split = t < A_FIM || t >= C_FIM;
  const top = split ? 960 - 70 : 1250;
  return (
    <AbsoluteFill style={{ top, height: 140, justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 18, padding: "14px 30px", borderRadius: 28, background: split ? "white" : "transparent", boxShadow: split ? "0 10px 30px rgba(2,31,74,.25)" : "none" }}>
        {grupo.filter((p) => t >= p.s - 0.02).map((p, i) => {
          const s = spring({ frame: frame - f(p.s), fps: FPS, config: { damping: 12, stiffness: 200 } });
          const dest = DESTAQUES.includes(limpa(p.w));
          const ativo = t >= p.s;
          return (
            <span key={i} style={{
              fontFamily: FONTE, fontWeight: 800, fontSize: split ? 64 : 78, letterSpacing: -1,
              color: dest ? CEU : split ? MARINHO : "white",
              WebkitTextStroke: split ? undefined : "3px #021F4A",
              paintOrder: "stroke fill",
              textShadow: split ? undefined : "0 6px 18px rgba(0,0,0,.45)",
              opacity: ativo ? 1 : 0.0,
              transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px) scale(${interpolate(s, [0, 1], [0.85, 1])})`,
              display: "inline-block",
            }}>{p.w.replace(/[.,]$/, "")}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Seção A: busca no Google ----------
const BUSCA = "dentista em Paracatu";
const CardBusca: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const entra = useSpr(0, 16);
  const n = Math.floor(interpolate(t, [0.15, 1.3], [0, BUSCA.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const cursor = Math.floor(frame / 8) % 2 === 0;
  const res = (i: number) => spring({ frame: frame - f(1.85 + i * 0.12), fps: FPS, config: { damping: 15 } });
  const marca = spring({ frame: frame - f(2.6), fps: FPS, config: { damping: 10 } });
  return (
    <AbsoluteFill style={{ height: 960, background: `linear-gradient(160deg, ${CLARO} 0%, #E6F1FD 100%)`, padding: "120px 70px 0", fontFamily: FONTE, transform: `translateY(${interpolate(entra, [0, 1], [-60, 0])}px)`, opacity: entra }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: ROYAL, marginBottom: 28 }}>seu cliente pesquisa:</div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: "white", borderRadius: 60, padding: "28px 40px", boxShadow: "0 14px 40px rgba(2,56,130,.18)", border: `3px solid ${CEU}` }}>
        <svg width="46" height="46" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" stroke={ELETRICO} strokeWidth="2.6" fill="none" /><line x1="15.5" y1="15.5" x2="21" y2="21" stroke={ELETRICO} strokeWidth="2.6" strokeLinecap="round" /></svg>
        <span style={{ fontSize: 52, fontWeight: 600, color: MARINHO }}>{BUSCA.slice(0, n)}<span style={{ opacity: cursor && n < BUSCA.length + 1 ? 1 : 0, color: CEU }}>|</span></span>
      </div>
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 22 }}>
        {[0, 1, 2].map((i) => {
          const r = res(i);
          const primeiro = i === 0;
          return (
            <div key={i} style={{ background: "white", borderRadius: 26, padding: "26px 34px", opacity: r, transform: `translateY(${interpolate(r, [0, 1], [40, 0])}px) scale(${primeiro ? 1 + marca * 0.04 : 1})`, boxShadow: primeiro ? `0 0 0 ${marca * 6}px ${CEU}, 0 14px 40px rgba(2,151,249,${0.35 * marca})` : "0 8px 24px rgba(2,31,74,.08)", display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ width: 70, height: 70, borderRadius: 18, background: primeiro ? CEU : "#DCE6F2", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 40, fontWeight: 800 }}>{primeiro ? "★" : ""}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 40, fontWeight: 800, color: primeiro ? MARINHO : "#9AA9BC" }}>{primeiro ? "Seu concorrente" : i === 1 ? "Outro consultório" : "Mais um concorrente"}</div>
                <div style={{ height: 14, width: primeiro ? "70%" : "55%", borderRadius: 8, background: "#E3EAF3", marginTop: 12 }} />
              </div>
              {primeiro && <div style={{ fontSize: 30, fontWeight: 800, color: "white", background: ELETRICO, borderRadius: 30, padding: "8px 20px", opacity: marca }}>1º lugar</div>}
            </div>
          );
        })}
        <div style={{ fontSize: 34, fontWeight: 700, color: "#9AA9BC", textAlign: "center", marginTop: 6, opacity: res(3) }}>…e a sua empresa? não aparece.</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Seção B: lista de problemas ----------
const ITENS_B = [{ t: "Sem site", s: 3.26 }, { t: "Sem perfil no Google", s: 4.24 }, { t: "Venda perdida todo dia", s: 5.7 }];
const ListaProblemas: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + A_FIM;
  return (
    <AbsoluteFill style={{ top: 150, alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
        {ITENS_B.map((it, i) => {
          const s = spring({ frame: frame - f(it.s - A_FIM), fps: FPS, config: { damping: 12 } });
          const risco = interpolate(t - it.s, [0.15, 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const ultimo = i === 2;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, background: ultimo ? MARINHO : "white", borderRadius: 26, padding: "22px 34px", fontFamily: FONTE, fontWeight: 800, fontSize: 52, color: ultimo ? "white" : MARINHO, boxShadow: "0 16px 40px rgba(0,0,0,.3)", opacity: s, transform: `translateX(${interpolate(s, [0, 1], [-120, 0])}px) rotate(${interpolate(s, [0, 1], [-4, 0])}deg)` }}>
              <div style={{ width: 58, height: 58, borderRadius: 29, background: ultimo ? CIANO : "#FFE3E3", color: ultimo ? MARINHO : "#E5484D", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, transform: `scale(${risco})` }}>✕</div>
              <span style={{ position: "relative" }}>{it.t}
                {!ultimo && <span style={{ position: "absolute", left: 0, top: "52%", height: 6, width: `${risco * 100}%`, background: "#E5484D", borderRadius: 3 }} />}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Seção C: "A Impulse resolve isso" ----------
const Virada: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [0, 3, 10], [0, 0.85, 0], { extrapolateRight: "clamp" });
  const a = spring({ frame: frame - f(7.2 - B_FIM), fps: FPS, config: { damping: 11 } });
  const b = spring({ frame: frame - f(7.58 - B_FIM), fps: FPS, config: { damping: 13 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(2,31,74,.85) 0%, rgba(2,31,74,0) 45%)` }} />
      <AbsoluteFill style={{ background: CEU, opacity: flash }} />
      <AbsoluteFill style={{ top: 170, alignItems: "center", fontFamily: FONTE }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, transform: `scale(${interpolate(a, [0, 1], [0.6, 1])})`, opacity: a }}>
          <Img src={staticFile("ed001/impulse-avatar-c4-1080px.png")} style={{ width: 130, height: 130, borderRadius: 30, boxShadow: `0 0 50px ${CIANO}` }} />
          <span style={{ fontSize: 130, fontWeight: 800, color: "white", letterSpacing: -3, textShadow: `0 0 40px ${CEU}` }}>Impulse</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 64, fontWeight: 800, color: CIANO, opacity: b, transform: `translateY(${interpolate(b, [0, 1], [30, 0])}px)` }}>resolve isso.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Seção D: serviços ----------
const SERVICOS = [
  { t: "Site", sub: "rápido, no seu domínio", s: 8.54, icone: "🌐" },
  { t: "Perfil no Google", sub: "aparecer no Google e no Maps", s: 9.04, icone: "📍" },
  { t: "E-mail profissional", sub: "com o nome da empresa", s: 10.22, icone: "✉️" },
  { t: "Shopee e Mercado Livre", sub: "vender online", s: 11.38, icone: "🛒" },
];
const CardsServicos: React.FC = () => {
  const frame = useCurrentFrame();
  const entra = spring({ frame, fps: FPS, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ height: 960, background: `linear-gradient(160deg, ${CLARO} 0%, #E6F1FD 100%)`, padding: "110px 60px 0", fontFamily: FONTE, opacity: entra }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: MARINHO, marginBottom: 30 }}>o que a <span style={{ color: CEU }}>Impulse</span> faz:</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {SERVICOS.map((sv, i) => {
          const s = spring({ frame: frame - f(sv.s - C_FIM), fps: FPS, config: { damping: 11 } });
          const ativo = frame / FPS + C_FIM >= sv.s;
          return (
            <div key={i} style={{ background: "white", borderRadius: 30, padding: "30px 28px", height: 300, boxShadow: ativo ? `0 0 0 4px ${CEU}, 0 18px 40px rgba(2,151,249,.22)` : "0 8px 24px rgba(2,31,74,.08)", opacity: interpolate(s, [0, 1], [0.15, 1]), transform: `scale(${interpolate(s, [0, 1], [0.8, 1])})` }}>
              <div style={{ width: 84, height: 84, borderRadius: 22, background: `linear-gradient(135deg, ${ELETRICO}, ${CIANO})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 46 }}>{sv.icone}</div>
              <div style={{ fontSize: 42, fontWeight: 800, color: MARINHO, marginTop: 22, lineHeight: 1.05 }}>{sv.t}</div>
              <div style={{ fontSize: 28, fontWeight: 600, color: "#6B7C93", marginTop: 10 }}>{sv.sub}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Card final ----------
const CardFinal: React.FC = () => {
  const frame = useCurrentFrame();
  const fundo = spring({ frame, fps: FPS, config: { damping: 20 } });
  const a = spring({ frame: frame - 4, fps: FPS, config: { damping: 10 } });
  const b = spring({ frame: frame - 12, fps: FPS, config: { damping: 13 } });
  const c = spring({ frame: frame - 20, fps: FPS, config: { damping: 13 } });
  const orbita = frame * 2;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${ELETRICO} 0%, ${ROYAL} 45%, ${MARINHO} 100%)`, clipPath: `circle(${fundo * 150}% at 50% 50%)`, alignItems: "center", justifyContent: "center", fontFamily: FONTE }}>
      <div style={{ position: "absolute", width: 620, height: 620, borderRadius: "50%", border: `4px dashed ${CIANO}55`, transform: `rotate(${orbita}deg)`, top: 420 }} />
      <Img src={staticFile("ed001/impulse-avatar-c4-1080px.png")} style={{ width: 300, height: 300, borderRadius: 70, transform: `scale(${a})`, boxShadow: `0 0 80px ${CIANO}88`, marginTop: -120 }} />
      <div style={{ fontSize: 96, fontWeight: 800, color: "white", marginTop: 70, opacity: b, transform: `translateY(${interpolate(b, [0, 1], [40, 0])}px)` }}>@impulseptu</div>
      <div style={{ marginTop: 34, fontSize: 52, fontWeight: 800, color: MARINHO, background: CIANO, borderRadius: 60, padding: "20px 54px", opacity: c, transform: `scale(${interpolate(c, [0, 1], [0.7, 1])})` }}>Chama no direct</div>
      <div style={{ marginTop: 36, fontSize: 38, fontWeight: 600, color: "#BFD9F7", opacity: c }}>Paracatu e Noroeste de Minas</div>
    </AbsoluteFill>
  );
};

// ---------- Sons ----------
const Sfx: React.FC<{ s: number; src: string; v?: number }> = ({ s, src, v = 0.35 }) => (
  <Sequence from={f(s)} layout="none"><Audio src={staticFile(`ed001/${src}.wav`)} volume={v} /></Sequence>
);

export const Ed001: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: MARINHO }}>
      <Sequence durationInFrames={f(FALA)}><Rosto /></Sequence>
      <Sequence durationInFrames={f(A_FIM)}><CardBusca /></Sequence>
      <Sequence from={f(A_FIM)} durationInFrames={f(B_FIM - A_FIM)}><ListaProblemas /></Sequence>
      <Sequence from={f(B_FIM)} durationInFrames={f(C_FIM - B_FIM)}><Virada /></Sequence>
      <Sequence from={f(C_FIM)} durationInFrames={f(FALA - C_FIM)}><CardsServicos /></Sequence>
      <Legenda />
      <Sequence from={f(FALA)}><CardFinal /></Sequence>

      {/* trilha: baixinha sob a voz, sobe no final */}
      <Audio src={staticFile("ed001/cur_uplifting.wav")} volume={() => interpolate(frame, [0, f(FALA) - 6, f(FALA) + 6, ED001_FRAMES - 20, ED001_FRAMES], [0.07, 0.07, 0.3, 0.3, 0], { extrapolateRight: "clamp" })} />
      {/* digitação */}
      {[0.2, 0.38, 0.55, 0.72, 0.9, 1.08, 1.25].map((s) => <Sfx key={s} s={s} src="tick" v={0.18} />)}
      <Sfx s={1.85} src="pop" v={0.25} />
      <Sfx s={2.6} src="ding" v={0.22} />
      <Sfx s={A_FIM - 0.1} src="whoosh" v={0.3} />
      {ITENS_B.map((it) => <Sfx key={it.s} s={it.s} src="clique" v={0.3} />)}
      <Sfx s={6.08} src="impacto" v={0.2} />
      <Sfx s={B_FIM - 0.12} src="whoosh" v={0.35} />
      <Sfx s={7.2} src="sucesso" v={0.25} />
      <Sfx s={C_FIM - 0.1} src="whoosh" v={0.25} />
      {SERVICOS.map((sv) => <Sfx key={sv.s} s={sv.s} src="pop" v={0.25} />)}
      <Sfx s={FALA} src="whoosh" v={0.35} />
      <Sfx s={FALA + 0.5} src="ding" v={0.3} />
    </AbsoluteFill>
  );
};
