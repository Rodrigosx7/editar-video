import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./eletrica2-palavras.json";

// Curso de elétrica residencial, aula 2: no choque, quem machuca é a corrente.
// Método: retoma a aula 1, analogia antes do termo, uma ideia por tela, conta na tela, resumo no fim.
type Palavra = { w: string; s: number; e: number };
const W = palavras as Palavra[];
const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const tw = (w: string, depois = 0) => {
  const k = norm(w);
  const p = W.find((x) => x.s >= depois - 0.01 && norm(x.w).startsWith(k));
  return p ? p.s : depois;
};
const FIM_VOZ = W[W.length - 1].e;
const AZUL = "#2F8CFF";
const AMARELO = "#FFC21A";
const VERM = "#E8322B";
const VERDE = "#1FB86A";
const PELE = "#F2C9A0";

// início de cada cena (s)
const T_TOM = tw("a", 4.0);
const T_PQ = tw("por");
const T_AULA = tw("aula");
const T_RECAP = tw("na", 14.0);
const T_BORR = tw("volta");
const T_CANO = tw("um", 22.6);
const T_ESTR = tw("o", 24.9);
const T_MACA = tw("na", 30.3);
const T_TOM2 = tw("na", 34.6);
const T_OHM = tw("e", 36.9);
const T_SECA = tw("pele");
const T_MOLH = tw("pele", 49);
const T_ESC = tw("1", 56.4);
const T_SEG = tw("por", 64.4);
const T_RES = tw("resumindo");
const T_AULA3 = tw("na", 76.5);
const T_CTA = tw("salva");
const T_FIM = FIM_VOZ + 1.5;

const KEYS = ["choque", "milhares", "volts", "127", "matar", "machuca", "corrente", "tensao", "empurra", "passa", "agua", "gotinha", "balde", "estrago", "instante", "acaba", "resistencia", "corpo", "seca", "molhada", "100", "1000", "ohms", "1", "miliampere", "formiga", "10", "50", "trava", "parar", "disjuntor", "resiste", "30", "salva", "segue"];
const d = (w: string, depois: number, t0: number) => s(tw(w, depois) - t0);

// ---------- peças ----------
const Selo: React.FC<{ t: React.ReactNode; d: number; x: number; y: number; bg?: string; cor?: string; rot?: number; size?: number }> = ({ t, d: dd, x, y, bg = C.or, cor = "#fff", rot = -4, size = 44 }) => {
  const p = useSp(dd, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, background: bg, color: cor, fontFamily: F, fontWeight: 800, fontSize: size, padding: "14px 28px", borderRadius: 22, transform: `scale(${p}) rotate(${rot}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,.18)", whiteSpace: "nowrap", zIndex: 6 }}>{t}</div>
  );
};

const Letra: React.FC<{ t: string; d: number; cor: string; size: number; sub?: string }> = ({ t, d: dd, cor, size, sub }) => {
  const p = useSp(dd, 8);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: size, color: cor, lineHeight: 1, whiteSpace: "nowrap" }}>{t}</div>
      {sub && <div style={{ fontFamily: F, fontWeight: 600, fontSize: 36, color: C.mute, marginTop: 8 }}>{sub}</div>}
    </div>
  );
};

const Raio: React.FC<{ h: number; cor?: string }> = ({ h, cor = AMARELO }) => (
  <svg width={h} height={h} viewBox="0 0 64 64"><path d="M36 4 L12 36 H30 L26 60 L52 26 H34 Z" fill={cor} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" /></svg>
);

const Tomada: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.15, background: "#fff", border: `6px solid ${C.line}`, display: "flex", justifyContent: "center", alignItems: "center", boxShadow: "0 20px 40px rgba(0,0,0,.12)" }}>
    <div style={{ width: size * 0.62, height: size * 0.62, borderRadius: size, background: "#ECECEA", position: "relative" }}>
      {[[0.28, 0.38], [0.6, 0.38], [0.44, 0.64]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, width: size * 0.085, height: size * 0.085, borderRadius: size, background: C.ink }} />)}
    </div>
  </div>
);

// mão desenhada (palma + dedos)
const Mao: React.FC<{ h: number; molhada?: number }> = ({ h, molhada = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={h} height={h} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      <rect x="22" y="44" width="52" height="50" rx="16" fill={PELE} stroke={C.ink} strokeWidth="3" />
      {[24, 37, 50, 63].map((x, i) => <rect key={i} x={x} y={14 + (i === 0 || i === 3 ? 8 : 0)} width="11" height="42" rx="5.5" fill={PELE} stroke={C.ink} strokeWidth="3" />)}
      <rect x="66" y="50" width="11" height="32" rx="5.5" fill={PELE} stroke={C.ink} strokeWidth="3" transform="rotate(-35 71 66)" />
      {molhada > 0 && Array.from({ length: 6 }).map((_, i) => {
        const y = ((f * 2.2 + i * 17) % 70) - 10;
        return <path key={i} d={`M${28 + i * 8} ${y} q-3 6 0 8 q3 -2 0 -8`} fill={AZUL} opacity={molhada} transform={`scale(1.4) translate(${-10} 0)`} />;
      })}
    </svg>
  );
};

// fluxo de água (gota ou jato)
const Particulas: React.FC<{ x: number; y: number; w: number; h: number; n: number; vel: number; cor: string; r: number }> = ({ x, y, w, h, n, vel, cor, r }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const py = (f * vel + i * (h / n)) % h;
        const px = (i * 37) % w;
        return <div key={i} style={{ position: "absolute", left: x + px, top: y + py, width: r * 2, height: r * 2.6, borderRadius: r, background: cor }} />;
      })}
    </>
  );
};

const Medidor: React.FC<{ v: number; max: number; un: string; size: number; x: number; y: number; d: number; cor?: string; casas?: number }> = ({ v, max, un, size, x, y, d: dd, cor = C.or, casas = 0 }) => {
  const p = useSp(dd, 10);
  const f = useCurrentFrame();
  const val = interpolate(f, [dd + 4, dd + 22], [0, v], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const frac = Math.min(1.04, val / max);
  const ang = -90 + 180 * frac;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, transform: `scale(${p})`, zIndex: 5 }}>
      <svg width={size} height={size * 0.66} viewBox="0 0 200 132">
        <path d="M16 112 A84 84 0 0 1 184 112" fill="none" stroke={C.line} strokeWidth="18" strokeLinecap="round" />
        <path d="M16 112 A84 84 0 0 1 184 112" fill="none" stroke={cor} strokeWidth="18" strokeLinecap="round" strokeDasharray="264" strokeDashoffset={264 * (1 - Math.min(1, frac))} />
        <g transform={`rotate(${ang} 100 112)`}><path d="M96 112 L100 34 L104 112 Z" fill={C.ink} /></g>
        <circle cx="100" cy="112" r="10" fill={C.ink} />
      </svg>
      <div style={{ textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: size * 0.17, color: C.ink, marginTop: -4 }}>{val.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })} {un}</div>
    </div>
  );
};

const Resistor: React.FC<{ w: number; th: number; cor?: string }> = ({ w, th, cor = C.ink }) => {
  const n = 7;
  const seg = (w * 0.6) / n;
  let dpath = `M0 ${th} H${w * 0.2}`;
  for (let i = 0; i < n; i++) dpath += ` L${w * 0.2 + seg * (i + 0.5)} ${i % 2 ? th * 1.8 : th * 0.2}`;
  dpath += ` L${w * 0.8} ${th} H${w}`;
  return (
    <svg width={w} height={th * 2} viewBox={`0 0 ${w} ${th * 2}`}><path d={dpath} fill="none" stroke={cor} strokeWidth={Math.max(6, th * 0.22)} strokeLinejoin="round" strokeLinecap="round" /></svg>
  );
};

const Corpo: React.FC<{ h: number; fluxo?: number; cor?: string }> = ({ h, fluxo = 0, cor = C.ink }) => {
  const f = useCurrentFrame();
  // caminho mão esquerda -> peito -> pé direito
  const pts = [[14, 46], [30, 40], [50, 46], [54, 70], [58, 96], [62, 120]];
  const len = pts.length - 1;
  return (
    <svg width={h * 0.62} height={h} viewBox="0 0 80 130" style={{ overflow: "visible" }}>
      <circle cx="40" cy="16" r="11" fill="#fff" stroke={cor} strokeWidth="3.5" />
      <path d="M26 32 H54 Q60 32 60 40 V74 H20 V40 Q20 32 26 32 Z" fill="#fff" stroke={cor} strokeWidth="3.5" />
      <path d="M22 38 L8 60 M58 38 L72 60" stroke={cor} strokeWidth="7" strokeLinecap="round" />
      <path d="M30 74 V122 M50 74 V122" stroke={cor} strokeWidth="9" strokeLinecap="round" />
      {fluxo > 0 && Array.from({ length: 8 }).map((_, i) => {
        const t = ((f * 0.05 * fluxo + i / 8) % 1) * len;
        const k = Math.floor(t);
        const a = pts[k], b = pts[Math.min(k + 1, len)];
        const u = t - k;
        return <circle key={i} cx={a[0] + (b[0] - a[0]) * u} cy={a[1] + (b[1] - a[1]) * u} r="3.4" fill={AMARELO} stroke={C.ink} strokeWidth="1" />;
      })}
    </svg>
  );
};

const Card: React.FC<{ l: string; t: string; cor: string; d: number; x: number; y: number }> = ({ l, t, cor, d: dd, x, y }) => {
  const p = useSp(dd, 10);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 400, height: 420, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 40, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 18, transform: `scale(${p}) rotate(${(1 - p) * 12}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,.12)" }}>
      <div style={{ width: 150, height: 150, borderRadius: 40, background: cor, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 100, display: "flex", justifyContent: "center", alignItems: "center" }}>{l}</div>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 62, color: C.ink }}>{t}</div>
    </div>
  );
};

// ---------- cenas ----------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const chega = interpolate(f, [0, 22], [-260, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dv = d("milhares", 0, 0);
  const v = Math.round(interpolate(f, [dv - 8, dv + 8], [0, 10000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const faisca = f >= 20 && f < 34;
  return (
    <>
      {/* porta e maçaneta */}
      <div style={{ position: "absolute", top: 260, left: 560, width: 420, height: 1100, background: "#E9E2D8", border: `6px solid #CDBFAE`, borderRadius: 18 }} />
      <div style={{ position: "absolute", top: 760, left: 600, width: 170, height: 170, borderRadius: 100, background: "#C9C9C9", border: `8px solid #8E8E8E`, boxShadow: "inset -10px -10px 0 rgba(0,0,0,.1)" }} />
      <div style={{ position: "absolute", top: 700, left: 80 + chega, transform: "rotate(90deg)" }}><Mao h={340} /></div>
      {faisca && (
        <svg width="200" height="200" viewBox="0 0 100 100" style={{ position: "absolute", top: 740, left: 430 }}>
          <path d="M10 50 L35 30 L45 60 L65 25 L75 55 L95 40" fill="none" stroke={AZUL} strokeWidth="7" strokeLinejoin="round" />
          <circle cx="95" cy="40" r="10" fill={AZUL} opacity={0.5} />
        </svg>
      )}
      <div style={{ position: "absolute", top: 310, left: 80, opacity: interpolate(f, [dv - 10, dv - 6], [0, 1], clamp), fontFamily: F, fontWeight: 800, fontSize: 170, color: AZUL, letterSpacing: -8, lineHeight: 1 }}>{v.toLocaleString("pt-BR")}<span style={{ fontSize: 90 }}> V</span></div>
      <Selo t="✓ não machuca" d={d("nao", 0, 0)} x={110} y={1080} rot={-5} bg={VERDE} size={56} />
    </>
  );
};

const Tomada1: React.FC = () => {
  const f = useCurrentFrame();
  const dm = d("matar", T_TOM, T_TOM);
  const pisca = f >= dm && Math.floor((f - dm) / 4) % 2 === 0;
  return (
    <>
      {f >= dm && <AbsoluteFill style={{ background: VERM, opacity: pisca ? 0.18 : 0.06 }} />}
      <div style={{ position: "absolute", top: 520, left: 290 }}><Tomada size={500} /></div>
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center" }}><Letra t="só 127 V" d={d("127", T_TOM, T_TOM) - 2} cor={C.ink} size={150} /></div>
      <Selo t="⚠ PODE MATAR" d={dm} x={230} y={1090} rot={-4} bg={VERM} size={76} />
    </>
  );
};

const PorQue: React.FC = () => {
  const p = useSp(4, 8);
  return (
    <>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "space-around" }}><Letra t="10.000 V" d={0} cor={AZUL} size={104} sub="maçaneta" /><Letra t="127 V" d={3} cor={VERM} size={104} sub="tomada" /></div>
      <div style={{ position: "absolute", top: 700, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 520, color: C.or, lineHeight: 1, transform: `scale(${p}) rotate(${(1 - p) * 20}deg)` }}>?</div>
    </>
  );
};

const Titulo: React.FC = () => {
  const dc = d("corrente", T_AULA, T_AULA);
  const p = useSp(dc, 10);
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 320 }}><Kin t="AULA 2" w={800} size={210} d={0} bar /></AbsoluteFill>
      <div style={{ position: "absolute", top: 580, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 46, color: C.mute }}>curso de elétrica residencial</div>
      <Selo t="⚡ no choque" d={d("choque", T_AULA, T_AULA)} x={300} y={720} rot={-3} bg={C.ink} size={56} />
      <div style={{ position: "absolute", top: 900, left: 120, right: 120, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 40, padding: "30px 20px", textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink, transform: `scale(${p})` }}>
        quem machuca é a <span style={{ color: "#fff", background: AZUL, padding: "0 18px", borderRadius: 16 }}>CORRENTE</span>
      </div>
    </>
  );
};

const Recap: React.FC = () => (
  <>
    <Selo t="↺ na aula 1" d={0} x={340} y={330} rot={-3} bg={C.ink} size={54} />
    <Card l="V" t="empurra" cor={C.or} d={d("empurra", T_RECAP, T_RECAP) - 4} x={80} y={520} />
    <Card l="A" t="passa" cor={AZUL} d={d("passa", T_RECAP, T_RECAP) - 4} x={600} y={520} />
  </>
);

const Borrifador: React.FC = () => {
  const f = useCurrentFrame();
  const dg = d("gotinha", T_BORR, T_BORR);
  const gy = interpolate(f, [dg - 4, dg + 14], [0, 420], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <>
      <svg width="420" height="600" viewBox="0 0 70 100" style={{ position: "absolute", top: 450, left: 120 }}>
        <rect x="14" y="40" width="40" height="58" rx="8" fill="#DDEBFF" stroke={C.ink} strokeWidth="2.5" />
        <rect x="16" y="62" width="36" height="34" rx="6" fill={AZUL} opacity={0.6} />
        <path d="M22 40 V28 H48 V40" fill="#fff" stroke={C.ink} strokeWidth="2.5" />
        <path d="M18 20 H60 V30 H18 Z" fill={C.ink} />
        <path d="M30 30 L24 46" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      </svg>
      {f >= dg - 4 && <div style={{ position: "absolute", left: 560, top: 560 + gy, width: 40, height: 52, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: AZUL }} />}
      <Medidor v={90} max={100} un="%" size={380} x={590} y={330} d={d("pressao", T_BORR, T_BORR) - 6} />
      <Selo t="pressão alta" d={d("pressao", T_BORR, T_BORR)} x={620} y={240} rot={3} bg={C.ink} size={44} />
      <Selo t="só 1 gotinha" d={dg} x={520} y={1150} rot={5} bg={AZUL} size={56} />
    </>
  );
};

const CanoAberto: React.FC = () => {
  const f = useCurrentFrame();
  const nivel = interpolate(f, [4, s(T_ESTR - T_CANO)], [0.05, 0.95], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 380, left: 0, width: 520, height: 120, background: "#9BB7D9", borderRadius: "0 30px 30px 0", border: `6px solid #6F8FB8` }} />
      <div style={{ position: "absolute", top: 440, left: 440, width: 130, height: 640, background: `linear-gradient(${AZUL}, #5FA8FF)`, borderRadius: 40, opacity: 0.9 }} />
      <Particulas x={450} y={480} w={110} h={580} n={14} vel={26} cor="#fff" r={8} />
      {/* balde */}
      <svg width="520" height="460" viewBox="0 0 100 90" style={{ position: "absolute", top: 960, left: 250 }}>
        <defs><clipPath id="bd"><path d="M8 10 H92 L82 88 H18 Z" /></clipPath></defs>
        <rect x="0" y={88 - 78 * nivel} width="100" height="90" fill={AZUL} clipPath="url(#bd)" />
        <path d="M8 10 H92 L82 88 H18 Z" fill="none" stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M10 12 Q50 -18 90 12" fill="none" stroke={C.ink} strokeWidth="3" />
      </svg>
      <Selo t="um balde!" d={d("balde", T_CANO, T_CANO)} x={620} y={820} rot={5} bg={AZUL} size={60} />
    </>
  );
};

const Estrago: React.FC = () => {
  const f = useCurrentFrame();
  const dq = d("quanta", T_ESTR, T_ESTR);
  const barra = interpolate(f, [dq, dq + 16], [0.02, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dc = d("corrente", T_ESTR + 2, T_ESTR);
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 320 }}><Kin t="O ESTRAGO" w={800} size={110} d={0} /></AbsoluteFill>
      <div style={{ position: "absolute", top: 560, left: 90, fontFamily: F, fontWeight: 700, fontSize: 42, color: C.mute }}>💧 gotinha</div>
      <div style={{ position: "absolute", top: 620, left: 90, width: 18, height: 80, borderRadius: 12, background: AZUL }} />
      <div style={{ position: "absolute", top: 760, left: 90, fontFamily: F, fontWeight: 700, fontSize: 42, color: C.mute }}>🪣 balde</div>
      <div style={{ position: "absolute", top: 820, left: 90, width: 900 * barra, height: 110, borderRadius: 18, background: AZUL }} />
      <div style={{ position: "absolute", top: 990, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 700, fontSize: 54, color: C.ink }}>depende de <b style={{ color: AZUL }}>quanto passa</b></div>
      {f >= dc - 6 && <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Letra t="= CORRENTE (A)" d={dc - 4} cor={C.or} size={96} /></div>}
    </>
  );
};

const Maca: React.FC = () => {
  const f = useCurrentFrame();
  const da = d("acaba", T_MACA, T_MACA);
  const nivel = interpolate(f, [da - 2, da + 8], [1, 0], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Letra t="maçaneta" d={0} cor={AZUL} size={90} /></div>
      {/* potinho de energia guardada */}
      <div style={{ position: "absolute", top: 560, left: 400, width: 280, height: 380, borderRadius: 36, border: `8px solid ${C.ink}`, background: "#fff", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${nivel * 30}%`, background: AZUL }} />
      </div>
      <div style={{ position: "absolute", top: 520, left: 470, width: 140, height: 40, background: C.ink, borderRadius: 10 }} />
      {nivel > 0.1 && <div style={{ position: "absolute", top: 820, left: 495 }}><Raio h={90} /></div>}
      <Selo t="pouquinha" d={d("pouquinha", T_MACA, T_MACA)} x={120} y={680} rot={-5} bg={AZUL} size={54} />
      <Selo t="⏱ acaba num instante" d={da} x={260} y={1020} rot={4} bg={C.ink} size={54} />
    </>
  );
};

const Tomada2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Letra t="tomada" d={0} cor={VERM} size={90} /></div>
      <div style={{ position: "absolute", top: 560, left: 90 }}><Tomada size={340} /></div>
      <div style={{ position: "absolute", top: 700, left: 430, width: 560, height: 70, borderRadius: 35, background: "#FFE9B0", overflow: "hidden" }}>
        {Array.from({ length: 10 }).map((_, i) => <div key={i} style={{ position: "absolute", top: 17, left: ((i * 60 + f * 14) % 600) - 30, width: 36, height: 36, borderRadius: 18, background: AMARELO, boxShadow: `0 0 12px ${AMARELO}` }} />)}
      </div>
      <div style={{ position: "absolute", top: 830, left: 600, fontFamily: F, fontWeight: 800, fontSize: 220, color: C.or, lineHeight: 1 }}>∞</div>
      <Selo t="não acaba" d={d("nao", T_TOM2, T_TOM2)} x={150} y={1030} rot={-4} bg={VERM} size={60} />
    </>
  );
};

const Ohm: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_OHM;
  const dc = d("corrente", t0, t0);
  const dcorpo = d("corpo", t0, t0);
  const morph = interpolate(f, [dcorpo - 6, dcorpo + 6], [0, 1], clamp);
  return (
    <>
      <Selo t="quanto passa?" d={0} x={300} y={320} rot={-3} bg={C.ink} size={54} />
      <div style={{ position: "absolute", top: 480, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, alignItems: "flex-start" }}>
        <Letra t="I" d={dc} cor={AZUL} size={180} sub="corrente" />
        <Letra t="=" d={dc + 4} cor={C.mute} size={150} />
        <Letra t="V" d={d("tensao", t0, t0)} cor={C.or} size={180} sub="tensão" />
        <Letra t="÷" d={d("dividida", t0, t0)} cor={C.mute} size={150} />
        <div style={{ position: "relative" }}>
          <div style={{ opacity: 1 - morph }}><Letra t="R" d={d("resistencia", t0, t0)} cor={C.ink} size={180} sub="resistência" /></div>
          {morph > 0 && <div style={{ position: "absolute", top: -40, left: -40, opacity: morph, transform: `scale(${0.6 + morph * 0.4})` }}><Corpo h={300} /></div>}
        </div>
      </div>
      <Selo t="R = o seu corpo" d={dcorpo} x={290} y={1000} rot={4} bg={C.or} size={64} />
    </>
  );
};

const Seca: React.FC = () => {
  const t0 = T_SECA;
  const d100 = d("100000", t0, t0);
  const dm = d("1", 47, t0);
  return (
    <>
      <Selo t="☀ pele seca" d={0} x={90} y={320} rot={-4} bg={C.or} size={56} />
      <div style={{ position: "absolute", top: 440, left: 80, transform: "rotate(-8deg)" }}><Mao h={300} /></div>
      <div style={{ position: "absolute", top: 520, left: 420 }}><Resistor w={560} th={80} /></div>
      <div style={{ position: "absolute", top: 720, left: 420, width: 560, textAlign: "center" }}><Letra t="100.000 Ω" d={d100} cor={C.ink} size={96} /></div>
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Letra t="127 ÷ 100.000" d={d100 + 10} cor={C.mute} size={70} /></div>
      <Medidor v={1.3} max={150} un="mA" size={420} x={330} y={960} d={dm - 6} cor={VERDE} casas={1} />
      <Selo t="só formiga" d={d("formiga", t0, t0)} x={640} y={1180} rot={5} bg={VERDE} size={52} />
    </>
  );
};

const Molhada: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_MOLH;
  const d1000 = d("1000", t0, t0);
  const d127 = d("127", t0, t0);
  const encolhe = interpolate(f, [d1000 - 6, d1000 + 6], [1, 0.45], clamp);
  return (
    <>
      <Selo t="💧 pele molhada" d={0} x={90} y={320} rot={-4} bg={AZUL} size={56} />
      <div style={{ position: "absolute", top: 440, left: 80, transform: "rotate(-8deg)" }}><Mao h={300} molhada={1} /></div>
      <div style={{ position: "absolute", top: 520 + 80 * (1 - encolhe), left: 420 }}><Resistor w={560} th={80 * encolhe} cor={AZUL} /></div>
      <div style={{ position: "absolute", top: 720, left: 420, width: 560, textAlign: "center" }}><Letra t="1.000 Ω" d={d1000} cor={AZUL} size={96} /></div>
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Letra t="127 ÷ 1.000" d={d1000 + 10} cor={C.mute} size={70} /></div>
      <Medidor v={127} max={150} un="mA" size={420} x={330} y={960} d={d127 - 6} cor={VERM} />
      <Selo t="×100" d={d("100", t0 + 5, t0)} x={700} y={1060} rot={8} bg={VERM} size={110} />
    </>
  );
};

const Escala: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_ESC;
  const niveis: [number, string, string, number][] = [
    [1, "você sente", "🖐", d("1", t0, t0)],
    [10, "trava, não solta", "✊", d("10", t0, t0)],
    [50, "respiração e coração", "❤", d("50", t0, t0)],
  ];
  const yOf = (ma: number) => 1280 - (Math.log10(ma) + 0.3) / 2.5 * 900;
  const alvo = f < niveis[1][3] ? 1 : f < niveis[2][3] ? 10 : f < s(tw("coracao", t0) - t0) ? 50 : 127;
  const pos = interpolate(f, [0, 8], [yOf(0.6), yOf(1)], clamp);
  const y = f < 8 ? pos : yOf(alvo);
  return (
    <>
      <Selo t="o que a corrente faz" d={0} x={250} y={1330} rot={-3} bg={C.ink} size={50} />
      <div style={{ position: "absolute", left: 180, top: 380, width: 40, height: 920, borderRadius: 20, background: `linear-gradient(${VERM}, ${AMARELO} 55%, ${VERDE})` }} />
      {niveis.map(([ma, t, ic, dd], i) => {
        const p = interpolate(f, [dd - 2, dd + 8], [0, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: 240, top: yOf(ma) - 50, display: "flex", alignItems: "center", gap: 22, opacity: 0.25 + 0.75 * p, transform: `translateX(${(1 - p) * 60}px)` }}>
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 68, color: C.ink, width: 220, whiteSpace: "nowrap" }}>{ma} mA</div>
            <div style={{ fontSize: 60 }}>{ic}</div>
            <div style={{ fontFamily: F, fontWeight: 700, fontSize: 44, color: C.ink, whiteSpace: "nowrap" }}>{t}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 120, top: y - 30, width: 0, height: 0, borderTop: "30px solid transparent", borderBottom: "30px solid transparent", borderLeft: `50px solid ${C.ink}`, transition: "none" }} />
      {alvo === 127 && <Selo t="pele molhada: 127 mA" d={s(tw("coracao", t0) - t0)} x={260} y={yOf(127) - 70} rot={-3} bg={VERM} size={50} />}
    </>
  );
};

const Seguranca: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_SEG;
  const dx = d("combinam", t0, t0);
  const dd = d("desliga", t0, t0);
  const off = interpolate(f, [dd, dd + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const xp = useSp(dx, 8);
  return (
    <>
      <div style={{ position: "absolute", top: 330, left: 120 }}><Mao h={260} molhada={1} /></div>
      <div style={{ position: "absolute", top: 360, left: 560 }}><Tomada size={240} /></div>
      <div style={{ position: "absolute", top: 300, left: 120, width: 760, height: 360, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: F, fontWeight: 800, fontSize: 380, color: VERM, transform: `scale(${xp})`, lineHeight: 1 }}>✕</div>
      {/* disjuntor */}
      <div style={{ position: "absolute", top: 760, left: 380, width: 320, height: 460, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 30, opacity: interpolate(f, [dd - 30, dd - 18], [0, 1], clamp) }}>
        <div style={{ position: "absolute", left: 100, top: 70, width: 120, height: 300, borderRadius: 24, background: "#ECECEA" }} />
        <div style={{ position: "absolute", left: 110, top: 80 + off * 150, width: 100, height: 130, borderRadius: 18, background: off > 0.5 ? VERDE : VERM, transition: "none" }} />
        <div style={{ position: "absolute", bottom: 18, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 44, color: off > 0.5 ? VERDE : VERM }}>{off > 0.5 ? "DESLIGADO" : "LIGADO"}</div>
      </div>
      <Selo t="desliga o disjuntor" d={dd + 4} x={250} y={1240} rot={-3} bg={C.ink} size={58} />
    </>
  );
};

const Resumo: React.FC = () => {
  const t0 = T_RES;
  const L: [string, string, string, number][] = [
    ["V", "a tensão empurra", C.or, d("empurra", t0, t0)],
    ["R", "o corpo resiste", C.ink, d("corpo", t0, t0)],
    ["A", "a corrente machuca", AZUL, d("corrente", t0, t0)],
  ];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="RESUMINDO" w={800} size={110} d={0} bar /></AbsoluteFill>
      {L.map(([l, t, cor, dd], i) => {
        const p = useSp(dd - 2, 10);
        return (
          <div key={i} style={{ position: "absolute", top: 560 + i * 200, left: 110, right: 110, display: "flex", alignItems: "center", gap: 30, background: "#fff", border: `3px solid ${C.line}`, borderRadius: 36, padding: "22px 30px", opacity: p, transform: `translateX(${(1 - p) * 600}px)` }}>
            <div style={{ width: 110, height: 110, borderRadius: 30, background: cor, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 70, display: "flex", justifyContent: "center", alignItems: "center" }}>{l}</div>
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 60, color: C.ink }}>{t}</div>
          </div>
        );
      })}
    </>
  );
};

const Aula3: React.FC = () => {
  const f = useCurrentFrame();
  const d30 = d("30", T_AULA3, T_AULA3);
  const pisca = Math.floor(f / 8) % 2 === 0;
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="AULA 3" w={800} size={160} d={0} bar /></AbsoluteFill>
      <div style={{ position: "absolute", top: 560, left: 190, width: 700, height: 560, background: "#D9D9D4", borderRadius: 30, border: `6px solid ${C.ink}`, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 90, height: 260, borderRadius: 16, background: "#fff", border: `4px solid ${C.ink}` }} />)}
        <div style={{ width: 190, height: 300, borderRadius: 20, background: pisca ? C.or : C.ink, border: `4px solid ${C.ink}`, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: F, fontWeight: 800, fontSize: 160, color: "#fff" }}>?</div>
      </div>
      <Selo t="desliga antes de 30 mA" d={d30} x={170} y={1180} rot={-3} bg={C.ink} size={60} />
    </>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 1 + Math.sin(f / 5) * 0.04;
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 320, gap: 30 }}>
        <svg width="260" height="300" viewBox="0 0 64 74" style={{ transform: `scale(${pulso})` }}><path d="M8 4 H56 V70 L32 54 L8 70 Z" fill={C.or} /></svg>
        <Kin t="SALVA" w={800} size={150} d={0} />
        <Kin t="E ME SEGUE" w={800} size={110} d={d("segue", T_CTA, T_CTA)} bar />
      </AbsoluteFill>
      <Selo t="próxima: aula 3 →" d={d("proxima", T_CTA, T_CTA)} x={300} y={1150} rot={-3} bg={C.ink} size={52} />
    </>
  );
};

// ---------- camadas fixas ----------
const PUNCH = ["milhares", "matar", ["corrente", 12], "gotinha", "balde", ["corrente", 28], "instante", ["corpo", 41], "100000", "formiga", ["1000", 50], ["127", 50], ["100", 55], ["10", 58], ["50", 61], "parar", "disjuntor", ["machuca", 75], ["30", 80], "salva"].map((x) => (Array.isArray(x) ? tw(x[0] as string, x[1] as number) : tw(x)));
const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let k = 0;
  PUNCH.forEach((t) => { const dt = f - s(t); if (dt >= 0 && dt < 18) k = Math.max(k, Math.exp(-dt / 5)); });
  const sc = 1 + 0.07 * k;
  const sx = Math.sin(f * 2.3) * 14 * k;
  const sy = Math.cos(f * 1.7) * 10 * k;
  return <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${sc})` }}>{children}</AbsoluteFill>;
};

const Topo: React.FC = () => {
  const f = useCurrentFrame();
  const prog = interpolate(f, [0, s(T_CTA)], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, height: 14, width: `${prog * 100}%`, background: C.or, zIndex: 12 }} />
      <div style={{ position: "absolute", top: 150, left: 90, display: "flex", alignItems: "center", gap: 14, fontFamily: F, fontWeight: 700, fontSize: 34, color: C.ink, background: "#fff", border: `2px solid ${C.line}`, padding: "10px 24px", borderRadius: 40, zIndex: 11 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.or }} />elétrica residencial · aula 2
      </div>
    </>
  );
};

const blocos = (words: Palavra[]) => {
  const out: Palavra[][] = [];
  let cur: Palavra[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const pausa = next && next.s - w.e > 0.3;
    if (cur.length >= 3 || /[.,!?:]$/.test(w.w) || pausa || !next) { out.push(cur); cur = []; }
  });
  return out;
};
const Legenda: React.FC<{ top: number }> = ({ top }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const B = React.useMemo(() => blocos(W), []);
  const b = B.find((bl, i) => t >= bl[0].s - 0.05 && t < (B[i + 1] ? B[i + 1][0].s - 0.05 : bl[bl.length - 1].e + 0.6));
  if (!b) return null;
  const inB = interpolate(t, [b[0].s - 0.05, b[0].s + 0.08], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 78, letterSpacing: -2, lineHeight: 1.15, zIndex: 10, opacity: inB, transform: `translateY(${(1 - inB) * 16}px)` }}>
      {b.map((w, i) => {
        const nw = norm(w.w);
        const k = KEYS.some((kk) => (/^\d/.test(kk) ? nw === kk : nw.startsWith(kk)));
        const dita = t >= w.s - 0.02;
        return (
          <React.Fragment key={i}>
            <span style={{ color: k ? C.or : C.ink, opacity: dita ? 1 : 0.35 }}>{w.w}</span>
            {i < b.length - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------- montagem ----------
const scenes: [number, number, React.FC, string][] = [
  [0, T_TOM, Hook, "pop"],
  [T_TOM, T_PQ, Tomada1, "impacto"],
  [T_PQ, T_AULA, PorQue, "whoosh"],
  [T_AULA, T_RECAP, Titulo, "impacto"],
  [T_RECAP, T_BORR, Recap, "whoosh"],
  [T_BORR, T_CANO, Borrifador, "whoosh"],
  [T_CANO, T_ESTR, CanoAberto, "whoosh"],
  [T_ESTR, T_MACA, Estrago, "whoosh"],
  [T_MACA, T_TOM2, Maca, "whoosh"],
  [T_TOM2, T_OHM, Tomada2, "whoosh"],
  [T_OHM, T_SECA, Ohm, "whoosh"],
  [T_SECA, T_MOLH, Seca, "whoosh"],
  [T_MOLH, T_ESC, Molhada, "whoosh"],
  [T_ESC, T_SEG, Escala, "whoosh"],
  [T_SEG, T_RES, Seguranca, "whoosh"],
  [T_RES, T_AULA3, Resumo, "impacto"],
  [T_AULA3, T_CTA, Aula3, "whoosh"],
  [T_CTA, T_FIM, Cta, "sucesso"],
];

const uniq = (a: number[]) => a.filter((t, i) => a.indexOf(t) === i);
const POPS = uniq([
  tw("nao"), tw("127"), tw("choque"), tw("corrente", 12), tw("empurra"), tw("passa", 17), tw("pressao"), tw("gotinha"),
  tw("quanta"), tw("pouquinha"), tw("nao", 35), tw("corrente", 38), tw("tensao", 38.5), tw("dividida"), tw("resistencia", 40),
  tw("formiga"), tw("empurra", 71), tw("corpo", 73), tw("corrente", 74), tw("segue"), tw("proxima"),
]);
const IMPACTOS = [tw("milhares"), tw("matar"), tw("balde"), tw("corrente", 28), tw("corpo", 41), tw("100000"), tw("1000", 50), tw("127", 50), tw("100", 55), tw("parar"), tw("30", 80)];
const BUZZ = [tw("matar"), tw("127", 50), tw("50", 61)];
const TICKS = [tw("1", 56.4), tw("10", 58), tw("50", 61), tw("acaba")];
const CLIQUES = [tw("desliga", 69)];

export const ELETRICA2_FRAMES = s(T_FIM);

export const EletricaAula2: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [ELETRICA2_FRAMES - 20, ELETRICA2_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, opacity: fadeOut }}>
      <Bg />
      <Punch>
        {scenes.map(([a, b, Comp], i) => (
          <Sequence key={i} from={s(a)} durationInFrames={Math.max(1, s(b) - s(a))}>
            <Comp />
            {i > 0 && <Wipe />}
          </Sequence>
        ))}
      </Punch>
      {scenes.map(([a, , , sfx], i) => (
        <Sequence key={`s${i}`} from={s(a)} durationInFrames={45}><Audio src={staticFile(`${sfx}.wav`)} volume={sfx === "whoosh" ? 0.22 : 0.2} /></Sequence>
      ))}
      {POPS.map((t, i) => (
        <Sequence key={`p${i}`} from={Math.max(0, s(t) - 2)} durationInFrames={20}><Audio src={staticFile("pop.wav")} volume={0.18} /></Sequence>
      ))}
      {IMPACTOS.map((t, i) => (
        <Sequence key={`i${i}`} from={Math.max(0, s(t))} durationInFrames={30}><Audio src={staticFile("impacto.wav")} volume={0.17} /></Sequence>
      ))}
      {BUZZ.map((t, i) => (
        <Sequence key={`b${i}`} from={Math.max(0, s(t))} durationInFrames={30}><Audio src={staticFile("buzz.wav")} volume={0.12} /></Sequence>
      ))}
      {TICKS.map((t, i) => (
        <Sequence key={`t${i}`} from={s(t)} durationInFrames={10}><Audio src={staticFile("tick.wav")} volume={0.12} /></Sequence>
      ))}
      {CLIQUES.map((t, i) => (
        <Sequence key={`c${i}`} from={s(t)} durationInFrames={15}><Audio src={staticFile("clique.wav")} volume={0.25} /></Sequence>
      ))}
      <Topo />
      <Legenda top={1480} />
      <Audio src={staticFile("voz-eletrica-aula2.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, ELETRICA2_FRAMES - 60, ELETRICA2_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
