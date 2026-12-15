import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./eletrica-palavras.json";

// Curso de elétrica residencial, aula 1 (tensão, corrente e potência). Reel narrado (voz Roberta),
// telas desenhadas e animadas, cenas e elementos no tempo das palavras.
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
const COBRE = "#D9822B";
const VERM = "#E8322B";

// início de cada cena (s)
const T_LAMP = tw("acender");
const T_MIN = tw("e", 4.4);
const T_AULA = tw("aula");
const T_CANO = tw("pensa");
const T_TENS = tw("a", 14.5);
const T_REDE = tw("na", 18.3);
const T_CORR = tw("a", 23.4);
const T_POT = tw("e", 26.7);
const T_CONTA = tw("a", 30.6);
const T_LED = tw("uma", 34.5);
const T_CHUV = tw("um", 36.8);
const T_600 = tw("da", 39);
const T_25 = tw("num", 41.5);
const T_FINO = tw("agora");
const T_RES = tw("isso", 48.8);
const T_OHM = tw("e", 50.6);
const T_QUENTE = tw("so", 55);
const T_FOGO = tw("e", 57.8);
const T_AULA2 = tw("na", 60.8);
const T_CTA = tw("salva");
const T_FIM = FIM_VOZ + 1.5;

const KEYS = ["chuveiro", "600", "lampada", "minuto", "tensao", "corrente", "potencia", "agua", "pressao", "volts", "127", "220", "amperes", "watts", "vezes", "9", "5500", "25", "fino", "resistencia", "ohm", "esquenta", "incendio", "choque", "machuca", "salva", "segue"];
// d(palavra, depois, inicioDaCena) -> quadro relativo à cena
const d = (w: string, depois: number, t0: number) => s(tw(w, depois) - t0);

// ---------- peças ----------
const Selo: React.FC<{ t: React.ReactNode; d: number; x: number; y: number; bg?: string; cor?: string; rot?: number; size?: number }> = ({ t, d: dd, x, y, bg = C.or, cor = "#fff", rot = -4, size = 44 }) => {
  const p = useSp(dd, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, background: bg, color: cor, fontFamily: F, fontWeight: 800, fontSize: size, padding: "14px 28px", borderRadius: 22, transform: `scale(${p}) rotate(${rot}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,.18)", whiteSpace: "nowrap", zIndex: 6 }}>{t}</div>
  );
};

const Num: React.FC<{ ate: number; d: number; dur?: number; suf?: string; size: number; cor?: string; de?: number }> = ({ ate, d: dd, dur = 20, suf = "", size, cor = C.ink, de = 0 }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [dd, dd + dur], [de, ate], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const p = useSp(dd - 2, 10);
  return <span style={{ display: "inline-block", fontFamily: F, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.05, color: cor, lineHeight: 1, transform: `scale(${p})` }}>{v.toLocaleString("pt-BR")}{suf}</span>;
};

const Chuveiro: React.FC<{ h: number; agua?: boolean }> = ({ h, agua = true }) => {
  const f = useCurrentFrame();
  return (
    <svg width={h} height={h * 1.3} viewBox="0 0 100 130">
      <path d="M12 6 H58 Q68 6 68 16 V30" stroke={C.ink} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M42 30 H94 L86 46 H50 Z" fill={C.ink} />
      {agua && Array.from({ length: 14 }).map((_, i) => {
        const x = 52 + (i % 7) * 5.4;
        const y = 50 + ((f * 3.2 + i * 23) % 78);
        return <rect key={i} x={x} y={y} width="2.6" height="9" rx="1.3" fill={AZUL} opacity={1 - (y - 50) / 80} />;
      })}
    </svg>
  );
};

const Lamp: React.FC<{ h: number; on: number }> = ({ h, on }) => (
  <svg width={h} height={h} viewBox="0 0 64 64" style={{ overflow: "visible" }}>
    {on > 0 && <circle cx="32" cy="25" r={26 + on * 8} fill={AMARELO} opacity={0.3 * on} />}
    <path d="M32 6 C20 6 13 15 13 25 C13 33 19 37 22 43 H42 C45 37 51 33 51 25 C51 15 44 6 32 6 Z" fill={on > 0.4 ? AMARELO : "#D9D9D4"} />
    <rect x="23" y="46" width="18" height="5" rx="2" fill="#777" />
    <rect x="25" y="53" width="14" height="5" rx="2" fill="#777" />
  </svg>
);

const Grade: React.FC<{ n: number; top: number }> = ({ n, top }) => (
  <div style={{ position: "absolute", top, left: 90, width: 900, display: "flex", flexWrap: "wrap" }}>
    {Array.from({ length: 600 }).map((_, i) => {
      const on = i < n;
      return (
        <div key={i} style={{ width: 30, height: 30, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ width: 19, height: 19, borderRadius: 10, background: on ? AMARELO : "#DCDCD7", boxShadow: on ? `0 0 12px ${AMARELO}` : "none" }} />
        </div>
      );
    })}
  </div>
);

// cano com água (ou fio com elétrons) correndo
const Cano: React.FC<{ top: number; th: number; vel: number; left?: number; w?: number; tipo?: "agua" | "fio"; cor?: string; op?: number }> = ({ top, th, vel, left = 90, w = 900, tipo = "agua", cor, op = 1 }) => {
  const f = useCurrentFrame();
  const fio = tipo === "fio";
  const fundo = cor ?? (fio ? COBRE : AZUL);
  const n = Math.max(6, Math.round(w / 60));
  return (
    <div style={{ position: "absolute", top: top - th / 2, left, width: w, height: th, borderRadius: th / 2, background: fio ? fundo : "#E7F1FF", border: `6px solid ${fio ? "#8A4B12" : "#9BB7D9"}`, overflow: "hidden", opacity: op, boxShadow: "0 16px 34px rgba(0,0,0,.12)" }}>
      {!fio && <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${AZUL} 0 46px, #5FA8FF 46px 70px)`, backgroundPositionX: f * vel }} />}
      {Array.from({ length: n }).map((_, i) => {
        const x = ((i * (w / n) + f * vel) % (w + 40)) - 20;
        const r = Math.max(8, th * 0.16);
        return <div key={i} style={{ position: "absolute", left: x, top: th / 2 - r - 6 + (i % 2 ? -th * 0.18 : th * 0.18), width: r * 2, height: r * 2, borderRadius: r, background: fio ? AMARELO : "rgba(255,255,255,.75)", boxShadow: fio ? `0 0 14px ${AMARELO}` : "none" }} />;
      })}
    </div>
  );
};

const Medidor: React.FC<{ v: number; max: number; un: string; size: number; x: number; y: number; d: number; cor?: string }> = ({ v, max, un, size, x, y, d: dd, cor = C.or }) => {
  const p = useSp(dd, 10);
  const f = useCurrentFrame();
  const val = interpolate(f, [dd + 4, dd + 26], [0, v], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const ang = -90 + 180 * Math.min(1.05, val / max);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, transform: `scale(${p})`, zIndex: 5 }}>
      <svg width={size} height={size * 0.66} viewBox="0 0 200 132">
        <path d="M16 112 A84 84 0 0 1 184 112" fill="none" stroke={C.line} strokeWidth="18" strokeLinecap="round" />
        <path d="M16 112 A84 84 0 0 1 184 112" fill="none" stroke={cor} strokeWidth="18" strokeLinecap="round" strokeDasharray="264" strokeDashoffset={264 * (1 - Math.min(1, val / max))} />
        <g transform={`rotate(${ang} 100 112)`}><path d="M96 112 L100 34 L104 112 Z" fill={C.ink} /></g>
        <circle cx="100" cy="112" r="10" fill={C.ink} />
      </svg>
      <div style={{ textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: size * 0.2, color: C.ink, marginTop: -4 }}>{Math.round(val)} {un}</div>
    </div>
  );
};

const Letra: React.FC<{ t: string; d: number; cor: string; size: number; sub?: string }> = ({ t, d: dd, cor, size, sub }) => {
  const p = useSp(dd, 8);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: size, color: cor, lineHeight: 1 }}>{t}</div>
      {sub && <div style={{ fontFamily: F, fontWeight: 600, fontSize: 36, color: C.mute, marginTop: 8 }}>{sub}</div>}
    </div>
  );
};

const Raio: React.FC<{ h: number; cor?: string }> = ({ h, cor = AMARELO }) => (
  <svg width={h} height={h} viewBox="0 0 64 64"><path d="M36 4 L12 36 H30 L26 60 L52 26 H34 Z" fill={cor} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" /></svg>
);

const Pilula: React.FC<{ t: string; l: string; cor: string; d: number; y: number }> = ({ t, l, cor, d: dd, y }) => {
  const p = useSp(dd, 10);
  return (
    <div style={{ position: "absolute", top: y, left: 160, right: 160, display: "flex", alignItems: "center", gap: 30, background: "#fff", border: `3px solid ${C.line}`, borderRadius: 40, padding: "22px 34px", transform: `translateX(${(1 - p) * 700}px) rotate(${(1 - p) * 8}deg)`, opacity: p, boxShadow: "0 12px 26px rgba(0,0,0,.1)" }}>
      <div style={{ width: 96, height: 96, borderRadius: 26, background: cor, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 60, display: "flex", justifyContent: "center", alignItems: "center" }}>{l}</div>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink, letterSpacing: -2 }}>{t}</div>
    </div>
  );
};

// ---------- cenas ----------
const HookA: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(0, 10);
  const igual = d("igual", 0, 0);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 330, transform: `scale(${0.6 + p * 0.4}) rotate(${(1 - p) * -10}deg)` }}><Chuveiro h={560} /></div>
      {f >= igual - 2 && <Selo t="= ?" d={igual} x={700} y={1080} size={90} rot={6} />}
    </AbsoluteFill>
  );
};

const HookB: React.FC = () => {
  const f = useCurrentFrame();
  const fim = d("600", T_LAMP, T_LAMP) + 6;
  const n = Math.round(interpolate(f, [0, fim], [0, 600], { ...clamp, easing: Easing.in(Easing.quad) }));
  const hit = f >= fim;
  return (
    <>
      <div style={{ position: "absolute", top: 300, left: 90 }}><Chuveiro h={180} /></div>
      <div style={{ position: "absolute", top: 360, left: 330, fontFamily: F, fontWeight: 800, fontSize: 120, color: C.ink }}>=</div>
      <div style={{ position: "absolute", top: 330, left: 450, display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: F, fontWeight: 800, fontSize: 190, color: hit ? C.or : C.ink, letterSpacing: -10, lineHeight: 1 }}>{n}</span>
        <Lamp h={110} on={hit ? 1 : 0.3} />
      </div>
      <Grade n={n} top={700} />
      {hit && <Selo t="ao mesmo tempo" d={fim} x={420} y={600} rot={-5} />}
    </>
  );
};

const Minuto: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(0, 10);
  const ring = interpolate(f, [0, s(T_AULA - T_MIN)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 380, transform: `scale(${p})` }}>
        <svg width="560" height="560" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="86" fill="#fff" stroke={C.line} strokeWidth="14" />
          <circle cx="100" cy="100" r="86" fill="none" stroke={C.or} strokeWidth="14" strokeLinecap="round" strokeDasharray="540" strokeDashoffset={540 * (1 - ring)} transform="rotate(-90 100 100)" />
          <text x="100" y="98" textAnchor="middle" fontFamily="Inter Tight Variable" fontWeight="800" fontSize="64" fill={C.ink}>1</text>
          <text x="100" y="138" textAnchor="middle" fontFamily="Inter Tight Variable" fontWeight="700" fontSize="26" fill={C.mute}>MINUTO</text>
        </svg>
      </div>
      <Selo t="por quê?" d={d("entender", T_MIN, T_MIN)} x={600} y={330} rot={6} size={52} />
    </AbsoluteFill>
  );
};

const Titulo: React.FC = () => (
  <>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="AULA 1" w={800} size={210} d={0} bar /></AbsoluteFill>
    <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 46, color: C.mute }}>curso de elétrica residencial</div>
    <Pilula t="TENSÃO" l="V" cor={C.or} d={d("tensao", T_AULA, T_AULA)} y={700} />
    <Pilula t="CORRENTE" l="A" cor={AZUL} d={d("corrente", T_AULA, T_AULA)} y={890} />
    <Pilula t="POTÊNCIA" l="W" cor={C.ink} d={d("potencia", T_AULA, T_AULA)} y={1080} />
  </>
);

const CanoAgua: React.FC = () => {
  const f = useCurrentFrame();
  const da = d("agua", T_CANO, T_CANO);
  const m = interpolate(f, [da - 4, da + 8], [0, 1], clamp);
  return (
    <>
      <Cano top={820} th={150} vel={9} tipo="fio" op={1 - m} />
      <Cano top={820} th={190} vel={9} op={m} />
      <Selo t="⚡ eletricidade" d={d("eletricidade", T_CANO, T_CANO)} x={120} y={560} rot={-5} bg={C.ink} />
      <Selo t="💧 água" d={da} x={600} y={1000} rot={5} bg={AZUL} />
    </>
  );
};

const Tensao: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 1 + Math.sin(f / 4) * 0.08;
  const dv = d("volts", T_TENS, T_TENS);
  return (
    <>
      {/* caixa d'água empurrando */}
      <div style={{ position: "absolute", top: 380, left: 90, width: 260, height: 360, borderRadius: 24, background: "#E7F1FF", border: "6px solid #9BB7D9", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${80 + Math.sin(f / 10) * 4}%`, background: AZUL }} />
      </div>
      <Cano top={700} th={120} left={340} w={650} vel={14} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", top: 560, left: 420 + i * 150, fontFamily: F, fontWeight: 800, fontSize: 90, color: C.or, transform: `scale(${pulso}) translateX(${((f * 4 + i * 30) % 40)}px)`, opacity: 0.9 }}>›</div>
      ))}
      <Selo t="PRESSÃO" d={d("pressao", T_TENS, T_TENS)} x={420} y={420} rot={-4} size={56} />
      <Medidor v={220} max={250} un="V" size={420} x={330} y={880} d={dv - 4} />
      <Selo t="VOLTS" d={dv} x={680} y={880} rot={6} bg={C.ink} size={56} />
    </>
  );
};

const Rede: React.FC = () => {
  const d127 = d("127", T_REDE, T_REDE);
  const d220 = d("220", T_REDE, T_REDE);
  const Card: React.FC<{ v: number; dd: number; x: number; cor: string }> = ({ v, dd, x, cor }) => {
    const p = useSp(dd - 3, 9);
    return (
      <div style={{ position: "absolute", top: 520, left: x, width: 410, height: 470, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 40, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", transform: `scale(${p}) rotate(${(1 - p) * 12}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,.12)" }}>
        <Raio h={110} cor={cor} />
        <Num ate={v} d={dd} dur={14} size={170} cor={cor} />
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 70, color: C.ink }}>VOLTS</div>
      </div>
    );
  };
  return (
    <>
      <Selo t="🏠 na sua casa" d={0} x={300} y={340} rot={-3} bg={C.ink} size={52} />
      <Card v={127} dd={d127} x={80} cor={AZUL} />
      <Card v={220} dd={d220} x={590} cor={C.or} />
      <Selo t="depende da região" d={d("depende", T_REDE, T_REDE)} x={250} y={1060} rot={4} size={54} />
    </>
  );
};

const Corrente: React.FC = () => {
  const da = d("amperes", T_CORR, T_CORR);
  return (
    <>
      <Selo t="QUANTA ÁGUA PASSA" d={d("quanta", T_CORR, T_CORR)} x={170} y={360} rot={-4} size={56} />
      <Cano top={640} th={170} vel={22} />
      <Cano top={900} th={110} vel={22} tipo="fio" />
      <Medidor v={10} max={40} un="A" size={400} x={340} y={1010} d={da - 4} cor={AZUL} />
      <Selo t="AMPÈRES" d={da} x={690} y={1000} rot={6} bg={AZUL} size={56} />
    </>
  );
};

const Potencia: React.FC = () => {
  const f = useCurrentFrame();
  const dt = d("trabalho", T_POT, T_POT);
  const giro = f * 6;
  const brilho = interpolate(f, [dt, dt + 12], [0, 1], clamp);
  return (
    <>
      <Cano top={520} th={110} left={90} w={430} vel={16} />
      <div style={{ position: "absolute", top: 400, left: 470, width: 300, height: 300, transform: `rotate(${giro}deg)` }}>
        <svg width="300" height="300" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke={C.ink} strokeWidth="6" />
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x="47" y="6" width="6" height="22" fill={AZUL} transform={`rotate(${i * 45} 50 50)`} />)}
          <circle cx="50" cy="50" r="9" fill={C.ink} />
        </svg>
      </div>
      <div style={{ position: "absolute", top: 760, left: 380 }}><Lamp h={320} on={brilho} /></div>
      <Selo t="TRABALHO" d={dt} x={110} y={760} rot={-5} size={56} />
      <Selo t="WATTS" d={d("watts", T_POT, T_POT)} x={680} y={1120} rot={5} bg={C.ink} size={60} />
    </>
  );
};

const Formula: React.FC = () => {
  const t0 = T_CONTA;
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}><Kin t="A CONTA" w={800} size={90} d={0} /></AbsoluteFill>
      <div style={{ position: "absolute", top: 620, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 26 }}>
        <Letra t="P" d={d("potencia", t0 + 0.8, t0)} cor={C.ink} size={230} sub="watts" />
        <Letra t="=" d={d("e", tw("potencia", t0 + 0.8), t0)} cor={C.mute} size={180} />
        <Letra t="V" d={d("tensao", t0, t0)} cor={C.or} size={230} sub="volts" />
        <Letra t="×" d={d("vezes", t0, t0)} cor={C.mute} size={180} />
        <Letra t="I" d={d("corrente", t0, t0)} cor={AZUL} size={230} sub="ampères" />
      </div>
      <Selo t="simples!" d={d("simples", t0, t0)} x={650} y={480} rot={7} size={50} />
    </>
  );
};

const Led: React.FC = () => {
  const f = useCurrentFrame();
  const dl = d("lampada", T_LED, T_LED);
  const on = interpolate(f, [dl, dl + 8], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 360, left: 290 }}><Lamp h={500} on={on} /></div>
      <div style={{ position: "absolute", top: 920, left: 0, right: 0, textAlign: "center" }}><Num ate={9} d={d("9", T_LED, T_LED)} dur={8} suf=" W" size={220} /></div>
    </>
  );
};

const ChuvW: React.FC = () => {
  const f = useCurrentFrame();
  const dn = d("5500", T_CHUV, T_CHUV);
  const barra = interpolate(f, [dn, dn + 22], [0.012, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <div style={{ position: "absolute", top: 320, left: 90 }}><Chuveiro h={300} /></div>
      <div style={{ position: "absolute", top: 420, left: 440 }}><Num ate={5500} d={dn} dur={22} suf=" W" size={150} cor={C.or} /></div>
      {/* barras de comparação */}
      <div style={{ position: "absolute", top: 800, left: 90, fontFamily: F, fontWeight: 700, fontSize: 40, color: C.mute }}>LED 9 W</div>
      <div style={{ position: "absolute", top: 860, left: 90, width: 900 * 0.012 + 10, height: 70, borderRadius: 14, background: AMARELO }} />
      <div style={{ position: "absolute", top: 980, left: 90, fontFamily: F, fontWeight: 700, fontSize: 40, color: C.mute }}>CHUVEIRO</div>
      <div style={{ position: "absolute", top: 1040, left: 90, width: 900 * barra, height: 110, borderRadius: 18, background: C.or, boxShadow: "0 12px 30px rgba(255,90,31,.35)" }} />
    </>
  );
};

const Grade600: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [0, s(T_25 - T_600) - 10], [0, 600], { ...clamp, easing: Easing.out(Easing.quad) }));
  const total = Math.round(interpolate(f, [0, s(T_25 - T_600) - 10], [0, 611], { ...clamp, easing: Easing.out(Easing.quad) }));
  return (
    <>
      <div style={{ position: "absolute", top: 300, left: 90, display: "flex", alignItems: "baseline", gap: 20 }}>
        <span style={{ fontFamily: F, fontWeight: 800, fontSize: 200, color: C.or, letterSpacing: -10, lineHeight: 1 }}>{total}</span>
        <span style={{ fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink }}>lâmpadas</span>
      </div>
      <Grade n={n} top={620} />
      <Selo t="5.500 ÷ 9 = 611" d={s(T_25 - T_600) - 16} x={330} y={1240} rot={-4} bg={C.ink} size={52} />
    </>
  );
};

const Amperes: React.FC = () => {
  const t0 = T_25;
  const d220 = d("220", t0, t0);
  const d25 = d("25", t0, t0);
  return (
    <>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24, alignItems: "baseline" }}>
        <Letra t="5.500 W" d={2} cor={C.ink} size={110} />
        <Letra t="÷" d={d220 - 2} cor={C.mute} size={110} />
        <Letra t="220 V" d={d220} cor={C.or} size={110} />
      </div>
      <Medidor v={25} max={40} un="A" size={560} x={260} y={520} d={d25 - 6} cor={AZUL} />
      <Selo t="= 25 A" d={d25} x={640} y={560} rot={8} bg={AZUL} size={70} />
      <Cano top={1250} th={100} vel={30} tipo="fio" />
    </>
  );
};

const Fino: React.FC = () => {
  const f = useCurrentFrame();
  const df = d("fino", T_FINO, T_FINO);
  const th = interpolate(f, [df - 2, df + 10], [220, 70], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const vel = interpolate(f, [df, df + 12], [18, 5], clamp);
  return (
    <>
      <Cano top={760} th={th} vel={vel} />
      <Selo t="cano fino" d={df} x={120} y={480} rot={-5} bg={C.ink} size={56} />
      <Selo t="menos água" d={d("menos", T_FINO, T_FINO)} x={560} y={960} rot={5} bg={AZUL} size={56} />
    </>
  );
};

const Resist: React.FC = () => {
  const f = useCurrentFrame();
  const dr = d("resistencia", T_RES, T_RES);
  const draw = interpolate(f, [dr - 6, dr + 14], [1, 0], clamp);
  return (
    <>
      <svg width="900" height="300" viewBox="0 0 300 100" style={{ position: "absolute", top: 520, left: 90 }}>
        <path d="M0 50 H70 L82 20 L106 80 L130 20 L154 80 L178 20 L202 80 L218 50 H300" fill="none" stroke={C.ink} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * draw} />
      </svg>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 900 }}><Letra t="R" d={dr} cor={C.or} size={260} sub="resistência (Ω)" /></AbsoluteFill>
    </>
  );
};

const Ohm: React.FC = () => {
  const t0 = T_OHM;
  const dO = d("ohm", t0, t0);
  const p = useSp(dO - 2, 10);
  const base = tw("tensao", t0 + 0.8);
  return (
    <>
      <div style={{ position: "absolute", top: 300, left: 240, transform: `scale(${p})` }}>
        <svg width="600" height="520" viewBox="0 0 120 104">
          <path d="M60 4 L116 100 H4 Z" fill="#fff" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
          <path d="M30 60 H90 M60 60 V100" stroke={C.ink} strokeWidth="3" />
          <text x="60" y="50" textAnchor="middle" fontFamily="Inter Tight Variable" fontWeight="800" fontSize="28" fill={C.or}>V</text>
          <text x="38" y="92" textAnchor="middle" fontFamily="Inter Tight Variable" fontWeight="800" fontSize="24" fill={C.ink}>R</text>
          <text x="82" y="92" textAnchor="middle" fontFamily="Inter Tight Variable" fontWeight="800" fontSize="24" fill={AZUL}>I</text>
        </svg>
      </div>
      <Selo t="LEI DE OHM" d={dO} x={330} y={240} rot={-4} bg={C.ink} size={54} />
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, alignItems: "flex-start" }}>
        <Letra t="V" d={s(base - t0)} cor={C.or} size={190} />
        <Letra t="=" d={s(base - t0) + 4} cor={C.mute} size={150} />
        <Letra t="R" d={d("resistencia", base, t0)} cor={C.ink} size={190} />
        <Letra t="×" d={d("vezes", base, t0)} cor={C.mute} size={150} />
        <Letra t="I" d={d("corrente", base, t0)} cor={AZUL} size={190} />
      </div>
    </>
  );
};

const Quente: React.FC = () => {
  const f = useCurrentFrame();
  const de = d("esquenta", T_QUENTE, T_QUENTE);
  const h = interpolate(f, [0, de + 10], [0, 1], clamp);
  const cor = h < 0.5 ? `rgb(${217 + 15 * h * 2}, ${130 - 80 * h * 2}, ${43 - 20 * h * 2})` : `rgb(232, ${50 + 120 * (h - 0.5) * 2}, ${23 + 60 * (h - 0.5) * 2})`;
  return (
    <>
      <Cano top={780} th={60} vel={34} tipo="fio" cor={cor} />
      <div style={{ position: "absolute", top: 700, left: 90, right: 90, height: 160, borderRadius: 80, boxShadow: `0 0 ${90 * h}px ${40 * h}px rgba(255,80,20,${0.55 * h})` }} />
      {f > de && Array.from({ length: 8 }).map((_, i) => {
        const t = (f - de + i * 9) % 60;
        return <div key={i} style={{ position: "absolute", left: 140 + i * 105, top: 700 - t * 6, width: 60 + t, height: 60 + t, borderRadius: 100, background: "#8E8E8E", opacity: 0.4 * (1 - t / 60) }} />;
      })}
      <Selo t="corrente demais" d={d("corrente", T_QUENTE, T_QUENTE)} x={120} y={980} rot={-4} bg={AZUL} size={54} />
      <Selo t="🔥 ESQUENTA" d={de} x={520} y={1100} rot={5} bg={VERM} size={60} />
    </>
  );
};

const Fogo: React.FC = () => {
  const f = useCurrentFrame();
  const di = d("incendio", T_FOGO, T_FOGO);
  const chama = interpolate(f, [di - 6, di + 6], [0, 1], clamp);
  const pisca = Math.floor(f / 5) % 2 === 0;
  return (
    <>
      <svg width="700" height="700" viewBox="0 0 100 100" style={{ position: "absolute", top: 380, left: 190 }}>
        <path d="M10 48 L50 12 L90 48 V92 H10 Z" fill="#fff" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
        <g transform={`translate(50 88) scale(${chama * (1 + Math.sin(f / 2) * 0.06)}, ${chama * (1 + Math.cos(f / 3) * 0.1)})`}>
          <path d="M0 0 C-22 0 -24 -22 -12 -36 C-10 -26 -4 -24 -2 -30 C2 -40 0 -48 6 -56 C10 -44 24 -34 22 -16 C21 -6 12 0 0 0 Z" fill={VERM} />
          <path d="M0 0 C-10 0 -12 -10 -6 -18 C-4 -12 0 -12 2 -18 C8 -12 12 -6 10 -2 C8 0 4 0 0 0 Z" fill={AMARELO} />
        </g>
      </svg>
      {f >= di && <div style={{ position: "absolute", top: 300, left: 320, background: pisca ? VERM : C.ink, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 80, padding: "12px 40px", borderRadius: 24, transform: "rotate(-4deg)" }}>PERIGO</div>}
    </>
  );
};

const Aula2: React.FC = () => {
  const f = useCurrentFrame();
  const dc = d("choque", T_AULA2, T_AULA2);
  const pisca = f > dc && Math.floor(f / 4) % 2 === 0;
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="AULA 2" w={800} size={160} d={0} bar /></AbsoluteFill>
      {/* tomada padrão brasileiro */}
      <div style={{ position: "absolute", top: 600, left: 340, width: 400, height: 400, borderRadius: 60, background: "#fff", border: `6px solid ${C.line}`, display: "flex", justifyContent: "center", alignItems: "center", boxShadow: "0 20px 40px rgba(0,0,0,.12)" }}>
        <div style={{ width: 250, height: 250, borderRadius: 125, background: "#ECECEA", position: "relative" }}>
          {[[70, 95], [150, 95], [110, 160]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 34, height: 34, borderRadius: 17, background: C.ink }} />)}
        </div>
      </div>
      {f > dc && <div style={{ position: "absolute", top: 560, left: 640, opacity: pisca ? 1 : 0.3 }}><Raio h={200} /></div>}
      <Selo t="CHOQUE" d={dc} x={110} y={640} rot={-6} bg={VERM} size={58} />
      <Selo t="quem machuca é a CORRENTE?" d={d("machuca", T_AULA2, T_AULA2)} x={120} y={1080} rot={3} bg={C.ink} size={50} />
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
      <Selo t="próxima: aula 2 →" d={d("proxima", T_CTA, T_CTA)} x={300} y={1150} rot={-3} bg={C.ink} size={52} />
    </>
  );
};

// ---------- camadas fixas ----------
const PUNCH = [tw("chuveiro"), tw("600"), tw("minuto"), tw("aula"), tw("volts"), tw("127"), tw("220"), tw("amperes"), tw("watts"), tw("vezes"), tw("5500"), tw("600", 39), tw("25"), tw("fino"), tw("ohm"), tw("esquenta"), tw("incendio"), tw("choque"), tw("salva")];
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
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.or }} />elétrica residencial · aula 1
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
        const k = KEYS.some((kk) => norm(w.w).startsWith(kk));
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
  [0, T_LAMP, HookA, "impacto"],
  [T_LAMP, T_MIN, HookB, "whoosh"],
  [T_MIN, T_AULA, Minuto, "whoosh"],
  [T_AULA, T_CANO, Titulo, "impacto"],
  [T_CANO, T_TENS, CanoAgua, "whoosh"],
  [T_TENS, T_REDE, Tensao, "whoosh"],
  [T_REDE, T_CORR, Rede, "whoosh"],
  [T_CORR, T_POT, Corrente, "whoosh"],
  [T_POT, T_CONTA, Potencia, "whoosh"],
  [T_CONTA, T_LED, Formula, "whoosh"],
  [T_LED, T_CHUV, Led, "whoosh"],
  [T_CHUV, T_600, ChuvW, "whoosh"],
  [T_600, T_25, Grade600, "whoosh"],
  [T_25, T_FINO, Amperes, "whoosh"],
  [T_FINO, T_RES, Fino, "whoosh"],
  [T_RES, T_OHM, Resist, "whoosh"],
  [T_OHM, T_QUENTE, Ohm, "whoosh"],
  [T_QUENTE, T_FOGO, Quente, "whoosh"],
  [T_FOGO, T_AULA2, Fogo, "whoosh"],
  [T_AULA2, T_CTA, Aula2, "impacto"],
  [T_CTA, T_FIM, Cta, "sucesso"],
];

const POPS = [
  tw("igual"), tw("entender"), tw("tensao", 9), tw("corrente", 10), tw("potencia", 10.5),
  tw("eletricidade"), tw("agua", 13), tw("pressao"), tw("depende"), tw("quanta"),
  tw("trabalho"), tw("potencia", 31.5), tw("tensao", 32), tw("vezes"), tw("corrente", 32.5), tw("lampada", 34.5), tw("9"),
  tw("menos"), tw("resistencia", 49), tw("tensao", 52), tw("resistencia", 52.5), tw("vezes", 52.5), tw("corrente", 52.5),
  tw("corrente", 55), tw("machuca"), tw("segue"), tw("proxima"),
].filter((t, i, a) => a.indexOf(t) === i);
const IMPACTOS = [tw("600"), tw("minuto"), tw("volts"), tw("127"), tw("220"), tw("amperes"), tw("watts"), tw("5500"), tw("25"), tw("fino"), tw("ohm"), tw("incendio"), tw("choque")];
const BUZZ = [tw("esquenta"), tw("incendio")];
// ticks rápidos enquanto as lâmpadas acendem
const TICKS: number[] = [];
for (let t = T_LAMP; t < tw("600") - 0.05; t += 0.12) TICKS.push(t);
for (let t = T_600; t < T_25 - 0.5; t += 0.1) TICKS.push(t);

export const ELETRICA1_FRAMES = s(T_FIM);

export const EletricaAula1: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [ELETRICA1_FRAMES - 20, ELETRICA1_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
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
        <Sequence key={`t${i}`} from={s(t)} durationInFrames={6}><Audio src={staticFile("tick.wav")} volume={0.07} /></Sequence>
      ))}
      <Topo />
      <Legenda top={1480} />
      <Audio src={staticFile("voz-eletrica-aula1.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, ELETRICA1_FRAMES - 60, ELETRICA1_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
