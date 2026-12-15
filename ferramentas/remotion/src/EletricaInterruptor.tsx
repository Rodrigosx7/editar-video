import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./interruptor-palavras.json";

// Curso de elétrica residencial, aula prática: lógica do interruptor simples + lâmpada e como ligar.
// Método: retoma a aula 2, analogia (registro) antes do termo, esquema montado fio a fio, passo zero = desligar e testar.
type Palavra = { w: string; s: number; e: number };
const W = palavras as Palavra[];
const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const tw = (w: string, depois = 0) => {
  const k = norm(w);
  const p = W.find((x) => x.s >= depois - 0.01 && norm(x.w).startsWith(k));
  return p ? p.s : depois;
};
const FIM_VOZ = W[W.length - 1].e;
const FASE = "#E8322B";
const RET = "#F2B705";
const NEU = "#4FB3FF";
const TERRA = "#1FB86A";
const AMARELO = "#FFC21A";
const VERDE = "#1FB86A";
const VERM = "#E8322B";

const T_NAO = tw("nao");
const T_AULA = tw("aula");
const T_RECAP = tw("na", 11.9);
const T_REG = tw("pensa");
const T_LOG = tw("a", 23.5);
const T_LIGA = tw("interruptor", 31.8);
const T_PQ = tw("e", 38.1);
const T_P0 = tw("agora");
const T_PASSOS = tw("um", 51.7);
const T_EMENDA = tw("emendas");
const T_TESTA = tw("liga", 69);
const T_ELET = tw("nao", 70.8);
const T_RES = tw("resumindo");
const T_CTA = tw("salva");
const T_FIM = FIM_VOZ + 1.5;

const KEYS = ["interruptor", "energia", "manda", "caminho", "corrente", "registro", "agua", "fase", "retorno", "neutro", "lampada", "acende", "apaga", "tensao", "disjuntor", "zero", "borne", "meio", "rosca", "azulclaro", "terra", "verde", "amarelo", "carcaca", "conector", "cobre", "testa", "eletricista", "salva", "segue", "2"];
const d = (w: string, depois: number, t0: number) => s(tw(w, depois) - t0);

// ---------- peças ----------
const Selo: React.FC<{ t: React.ReactNode; d: number; x: number; y: number; bg?: string; cor?: string; rot?: number; size?: number }> = ({ t, d: dd, x, y, bg = C.or, cor = "#fff", rot = -4, size = 44 }) => {
  const p = useSp(dd, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, background: bg, color: cor, fontFamily: F, fontWeight: 800, fontSize: size, padding: "14px 28px", borderRadius: 22, transform: `scale(${p}) rotate(${rot}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,.18)", whiteSpace: "nowrap", zIndex: 6 }}>{t}</div>
  );
};

const Lamp: React.FC<{ luz: number; r?: number }> = ({ luz, r = 95 }) => (
  <g>
    <circle cx="0" cy="0" r={r * 2.1} fill={AMARELO} opacity={0.28 * luz} />
    <circle cx="0" cy="0" r={r * 1.45} fill={AMARELO} opacity={0.3 * luz} />
    <circle cx="0" cy="0" r={r} fill={luz > 0.5 ? "#FFE27A" : "#F1F1EC"} stroke={C.ink} strokeWidth="6" />
    <path d={`M${-r * 0.32} ${-r * 0.1} q${r * 0.16} ${-r * 0.3} ${r * 0.32} 0 t${r * 0.32} 0`} fill="none" stroke={luz > 0.5 ? C.or : C.mute} strokeWidth="6" />
  </g>
);

// esquema: quadro, interruptor, lâmpada; cada fio se desenha a partir do seu frame
type CircProps = { fase?: number; ret?: number; neu?: number; terra?: number; aberto: number; fluxo: boolean; luz: number; shade?: boolean; rotulos?: boolean; destaque?: "fase" | "ret" | "neu" | "terra" };
const PTS: [number, number][] = [[280, 110], [800, 110], [900, 250], [900, 640], [590, 640], [540, 700], [490, 640], [170, 640], [170, 280]];
const posNoLaco = (u: number) => {
  const seg = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1]));
  const tot = seg.reduce((a, b) => a + b, 0);
  let x = (((u % 1) + 1) % 1) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (x <= seg[i]) { const k = x / seg[i]; return [PTS[i][0] + (PTS[i + 1][0] - PTS[i][0]) * k, PTS[i][1] + (PTS[i + 1][1] - PTS[i][1]) * k]; }
    x -= seg[i];
  }
  return PTS[0];
};
const Circuito: React.FC<CircProps> = ({ fase, ret, neu, terra, aberto, fluxo, luz, shade, rotulos = true, destaque }) => {
  const f = useCurrentFrame();
  const pr = (st?: number) => (st === undefined ? 0 : interpolate(f, [st, st + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const pf = pr(fase), pre = pr(ret), pn = pr(neu), pt = pr(terra);
  const fio = (dpath: string, cor: string, p: number, nome: string, key: string) => (
    <g key={key} opacity={destaque && destaque !== key ? 0.35 : 1}>
      <path d={dpath} fill="none" stroke={C.ink} strokeWidth={destaque === key ? 30 : 24} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      <path d={dpath} fill="none" stroke={cor} strokeWidth={destaque === key ? 20 : 15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      {nome && null}
    </g>
  );
  const ang = -38 * aberto;
  return (
    <svg width={1080} height={1000} viewBox="0 0 1080 1000" style={{ position: "absolute", top: 380, left: 0, overflow: "visible" }}>
      {/* quadro */}
      <rect x="60" y="40" width="220" height="240" rx="22" fill="#fff" stroke={C.ink} strokeWidth="6" />
      {[0, 1, 2].map((i) => <rect key={i} x={92 + i * 56} y="110" width="40" height="90" rx="8" fill={i === 1 ? C.ink : "#ECECEA"} />)}
      <text x="170" y="252" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="34" fill={C.ink}>QUADRO</text>
      {/* luminária metálica */}
      {shade && <polygon points="470,588 610,588 700,705 380,705" fill="#B9BDC2" stroke={C.ink} strokeWidth="6" strokeLinejoin="round" opacity={terra === undefined ? 1 : 1} />}
      {/* fios */}
      {fio("M280 110 H800", FASE, pf, "FASE", "fase")}
      {fio("M900 250 V640 H590", RET, pre, "RETORNO", "ret")}
      {fio("M170 280 V640 H490", NEU, pn, "NEUTRO", "neu")}
      {terra !== undefined && (
        <g opacity={destaque && destaque !== "terra" ? 0.35 : 1}>
          <path d="M110 280 V760 H400 V705" fill="none" stroke={C.ink} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pt} />
          <path d="M110 280 V760 H400 V705" fill="none" stroke={TERRA} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pt} />
          <path d="M110 280 V760 H400 V705" fill="none" stroke={AMARELO} strokeWidth="15" strokeDasharray="0.02 0.03" pathLength={1} opacity={pt > 0.98 ? 1 : 0} />
        </g>
      )}
      {/* rótulos */}
      {rotulos && (
        <g fontFamily={F} fontWeight={800} fontSize="40">
          <text x="540" y="80" textAnchor="middle" fill={FASE} opacity={pf}>FASE</text>
          <text x="950" y="470" fill="#C99300" opacity={pre} transform="rotate(90 950 470)" textAnchor="middle">RETORNO</text>
          <text x="330" y="610" textAnchor="middle" fill="#1E86D6" opacity={pn}>NEUTRO</text>
          {terra !== undefined && <text x="250" y="815" textAnchor="middle" fill={TERRA} opacity={pt}>TERRA</text>}
        </g>
      )}
      {/* interruptor */}
      <rect x="760" y="50" width="200" height="260" rx="26" fill="#fff" stroke={C.ink} strokeWidth="6" />
      <circle cx="800" cy="110" r="14" fill={C.ink} />
      <circle cx="900" cy="250" r="14" fill={C.ink} />
      <g transform={`rotate(${ang} 800 110)`}><line x1="800" y1="110" x2="900" y2="250" stroke={C.ink} strokeWidth="14" strokeLinecap="round" /></g>
      <text x="740" y="300" textAnchor="end" fontFamily={F} fontWeight={800} fontSize="30" fill={aberto > 0.5 ? C.mute : VERDE}>{aberto > 0.5 ? "DESLIGADO" : "LIGADO"}</text>
      {/* bocal + lâmpada */}
      <rect x="490" y="600" width="100" height="80" rx="10" fill="#5A5A5A" stroke={C.ink} strokeWidth="6" />
      <g transform="translate(540 772)"><Lamp luz={luz} /></g>
      {/* elétrons */}
      {fluxo && Array.from({ length: 14 }).map((_, i) => {
        const [x, y] = posNoLaco(f * 0.012 + i / 14);
        return <circle key={i} cx={x} cy={y} r="10" fill={AMARELO} stroke={C.ink} strokeWidth="3" />;
      })}
    </svg>
  );
};

const Placa: React.FC<{ x: number; y: number; on: boolean; size: number }> = ({ x, y, on, size }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 1.4, borderRadius: size * 0.14, background: "#fff", border: `6px solid ${C.line}`, boxShadow: "0 20px 40px rgba(0,0,0,.12)", display: "flex", justifyContent: "center", alignItems: "center" }}>
    <div style={{ width: size * 0.36, height: size * 0.7, borderRadius: size * 0.08, background: "#ECECEA", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, height: "50%", top: on ? 0 : "50%", background: "#fff", border: `4px solid ${C.ink}`, borderRadius: size * 0.06 }} />
    </div>
  </div>
);

// ---------- cenas ----------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const on = f >= s(tw("interruptor") - 0.1);
  const pe = useSp(d("energia", 0, 0) - 2, 10);
  return (
    <>
      <Placa x={120} y={520} on={on} size={330} />
      <svg width="420" height="420" viewBox="-210 -210 420 420" style={{ position: "absolute", left: 560, top: 540, overflow: "visible" }}><Lamp luz={on ? 1 : 0} r={110} /></svg>
      <div style={{ position: "absolute", left: 420, top: 1080, display: "flex", alignItems: "center", gap: 12, transform: `scale(${pe})`, fontFamily: F, fontWeight: 800, fontSize: 64, color: C.or }}>energia →</div>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 70, color: C.ink, opacity: pe }}>ele manda energia?</div>
    </>
  );
};

const NaoManda: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_NAO;
  const ab = d("abre", t0, t0), fe = d("fecha", t0, t0);
  const aberto = f < ab ? 0 : f < fe ? 1 : 0;
  const xp = useSp(0, 7);
  return (
    <>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${xp}) rotate(-4deg)` }}>
        <div style={{ background: VERM, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 90, padding: "10px 40px", borderRadius: 26 }}>✕ NÃO MANDA</div>
      </div>
      <Circuito fase={-999} ret={-999} neu={-999} aberto={aberto} fluxo={aberto < 0.5} luz={aberto < 0.5 ? 1 : 0} rotulos={false} />
      <Selo t="só abre e fecha o caminho" d={d("caminho", t0, t0) - 4} x={190} y={1230} rot={-3} bg={C.ink} size={52} />
    </>
  );
};

const Titulo: React.FC = () => (
  <>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 320, gap: 10 }}>
      <Kin t="AULA" w={800} size={160} d={0} />
      <Kin t="PRÁTICA" w={800} size={160} d={4} bar />
    </AbsoluteFill>
    <Selo t="1 · a lógica" d={d("logica", T_AULA, T_AULA)} x={170} y={820} rot={-3} bg={C.ink} size={58} />
    <Selo t="2 · como ligar" d={d("ligar", T_AULA, T_AULA)} x={480} y={960} rot={3} bg={C.or} size={58} />
  </>
);

const Recap: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_RECAP;
  const dIda = d("ida", t0, t0);
  const p = interpolate(f, [dIda - 6, dIda + 10], [0, 1], clamp);
  const rect: [number, number][] = [[200, 560], [880, 560], [880, 1080], [200, 1080], [200, 560]];
  const pos = (u: number) => {
    const per = 2 * (680 + 520);
    let x = (((u % 1) + 1) % 1) * per;
    for (let i = 0; i < 4; i++) {
      const L = Math.hypot(rect[i + 1][0] - rect[i][0], rect[i + 1][1] - rect[i][1]);
      if (x <= L) { const k = x / L; return [rect[i][0] + (rect[i + 1][0] - rect[i][0]) * k, rect[i][1] + (rect[i + 1][1] - rect[i][1]) * k]; }
      x -= L;
    }
    return rect[0];
  };
  return (
    <>
      <Selo t="↺ na aula 2" d={0} x={360} y={300} rot={-3} bg={C.ink} size={54} />
      <svg width="1080" height="1300" viewBox="0 0 1080 1300" style={{ position: "absolute", top: 0, left: 0 }}>
        <rect x="200" y="560" width="680" height="520" rx="40" fill="none" stroke={C.ink} strokeWidth="16" opacity={p} />
        {p > 0.5 && Array.from({ length: 12 }).map((_, i) => { const [x, y] = pos(f * 0.01 + i / 12); return <circle key={i} cx={x} cy={y} r="14" fill={AMARELO} stroke={C.ink} strokeWidth="3" />; })}
        <text x="540" y="530" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="56" fill={C.or} opacity={p}>ida →</text>
        <text x="540" y="1150" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="56" fill={NEU} opacity={interpolate(f, [d("volta", t0, t0) - 4, d("volta", t0, t0) + 4], [0, 1], clamp)}>← volta</text>
      </svg>
      <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 220, height: 220, borderRadius: 50, background: "#2F8CFF", color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 150, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${useSp(d("corrente", t0, t0) - 4, 9)})` }}>A</div>
      </div>
    </>
  );
};

const Registro: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_REG;
  const tA = d("aberto", t0, t0), tF = d("fechado", t0, t0);
  const aberto = interpolate(f, [tA - 4, tA + 4, tF - 2, tF + 6], [0, 1, 1, 0], clamp);
  const off = 9 * Math.max(0, Math.min(f, tF + 2) - (tA - 2));
  const di = d("interruptor", t0, t0);
  return (
    <>
      <div style={{ position: "absolute", top: 760, left: 40, width: 1000, height: 130, background: "#C9D8EA", border: `8px solid #6F8FB8`, borderRadius: 30, overflow: "hidden" }}>
        {Array.from({ length: 20 }).map((_, i) => {
          const x = ((i * 70 + off) % 1400) - 200;
          return <div key={i} style={{ position: "absolute", top: 34 + (i % 3) * 18, left: x, width: 34, height: 26, borderRadius: 14, background: "#2F8CFF", opacity: 0.9 }} />;
        })}
      </div>
      {/* registro */}
      <div style={{ position: "absolute", top: 700, left: 470, width: 140, height: 250, background: "#D9D9D4", border: `8px solid ${C.ink}`, borderRadius: 24 }} />
      <div style={{ position: "absolute", top: 600, left: 330, width: 420, height: 46, background: C.or, border: `6px solid ${C.ink}`, borderRadius: 23, transformOrigin: "50% 50%", transform: `rotate(${90 * (1 - aberto)}deg)` }} />
      <div style={{ position: "absolute", top: 600, left: 515, width: 50, height: 120, background: C.ink, borderRadius: 10 }} />
      <Selo t="aberto: passa" d={tA} x={110} y={420} rot={-4} bg="#2F8CFF" size={52} />
      <Selo t="fechado: para tudo" d={tF} x={520} y={1010} rot={3} bg={C.ink} size={52} />
      <Selo t="interruptor = registro da corrente" d={di} x={90} y={1200} rot={-2} bg={C.or} size={52} />
    </>
  );
};

const Logica: React.FC = () => {
  const t0 = T_LOG;
  return <Circuito fase={d("fase", t0, t0)} ret={d("retorno", t0, t0)} neu={d("neutro", t0, t0)} aberto={1} fluxo={false} luz={0} />;
};

const LigaDesliga: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_LIGA;
  const fe = d("fecha", t0, t0), ab = d("abre", t0, t0);
  const aberto = f < fe ? 1 : f < ab ? 0 : 1;
  return (
    <>
      <Circuito fase={-999} ret={-999} neu={-999} aberto={aberto} fluxo={aberto < 0.5} luz={aberto < 0.5 ? 1 : 0} />
      {f < ab - 4 ? <Selo t="✓ caminho fechado: acende" d={fe} x={150} y={1260} rot={-3} bg={VERDE} size={50} /> : <Selo t="✕ caminho aberto: apaga" d={ab} x={170} y={1260} rot={3} bg={C.ink} size={50} />}
    </>
  );
};

const MiniBocal: React.FC<{ v: string; ok: boolean }> = ({ v, ok }) => {
  const f = useCurrentFrame();
  const pis = !ok && Math.floor(f / 6) % 2 === 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <svg width="200" height="230" viewBox="-100 -60 200 230"><rect x="-45" y="-55" width="90" height="70" rx="10" fill="#5A5A5A" stroke={C.ink} strokeWidth="5" /><g transform="translate(0 85)"><Lamp luz={0} r={70} /></g></svg>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 80, color: ok ? VERDE : VERM, opacity: pis ? 0.4 : 1 }}>{v}</div>
    </div>
  );
};
const PorQue: React.FC = () => {
  const t0 = T_PQ;
  const L = useSp(d("fase", t0, t0) - 4, 10);
  const R = useSp(d("neutro", t0, t0) - 4, 10);
  const card = (p: number, x: number, titulo: string, v: string, ok: boolean) => (
    <div style={{ position: "absolute", top: 380, left: x, width: 450, height: 760, background: "#fff", border: `5px solid ${ok ? VERDE : VERM}`, borderRadius: 40, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${p})` }}>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, color: C.ink, textAlign: "center", padding: "0 20px" }}>{titulo}</div>
      <div style={{ fontFamily: F, fontWeight: 700, fontSize: 32, color: C.mute }}>interruptor desligado</div>
      <MiniBocal v={v} ok={ok} />
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 110, color: ok ? VERDE : VERM, lineHeight: 1 }}>{ok ? "✓" : "✕"}</div>
    </div>
  );
  return (
    <>
      {card(L, 50, "fase no interruptor", "0 V", true)}
      {card(R, 580, "neutro no interruptor", "127 V", false)}
      <Selo t="desligado = bocal sem tensão" d={d("sem", t0 + 3, t0)} x={120} y={1200} rot={-3} bg={C.ink} size={52} />
    </>
  );
};

const Passo0: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_P0;
  const dd = d("desliga", t0, t0);
  const off = interpolate(f, [dd, dd + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const dt = d("teste", t0, t0);
  const v = Math.round(interpolate(f, [dt + 4, dt + 22], [127, 0], clamp));
  const pt = useSp(dt - 4, 10);
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 290 }}><Kin t="PASSO 0" w={800} size={140} d={d("passo", t0, t0)} bar /></AbsoluteFill>
      <div style={{ position: "absolute", top: 560, left: 90, width: 360, height: 520, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 30 }}>
        <div style={{ position: "absolute", left: 110, top: 70, width: 140, height: 320, borderRadius: 24, background: "#ECECEA" }} />
        <div style={{ position: "absolute", left: 122, top: 80 + off * 160, width: 116, height: 140, borderRadius: 18, background: off > 0.5 ? VERDE : VERM }} />
        <div style={{ position: "absolute", bottom: 26, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 42, color: off > 0.5 ? VERDE : VERM }}>{off > 0.5 ? "DESLIGADO" : "LIGADO"}</div>
      </div>
      {/* teste de tensão */}
      <div style={{ position: "absolute", top: 560, left: 560, width: 400, height: 560, background: "#FFC21A", border: `6px solid ${C.ink}`, borderRadius: 40, transform: `scale(${pt})`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 50, gap: 30 }}>
        <div style={{ width: 300, height: 160, background: "#DDEFD9", border: `6px solid ${C.ink}`, borderRadius: 16, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: F, fontWeight: 800, fontSize: 96, color: v === 0 ? VERDE : C.ink }}>{v} V</div>
        <div style={{ width: 160, height: 160, borderRadius: 80, background: "#fff", border: `6px solid ${C.ink}` }} />
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 34, color: C.ink }}>teste de tensão</div>
      </div>
      <Selo t="✓ sem energia" d={d("energia", t0, t0)} x={580} y={1170} rot={3} bg={VERDE} size={54} />
    </>
  );
};

const Bocal: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_PASSOS;
  const p = useSp(d("contato", t0, t0) - 6, 10);
  const r = interpolate(f, [d("rosca", t0, t0) - 2, d("rosca", t0, t0) + 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 700, top: 1110, width: 340, height: 330, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 30, transform: `scale(${p})`, boxShadow: "0 16px 30px rgba(0,0,0,.12)", zIndex: 5 }}>
      <svg width="340" height="330" viewBox="0 0 340 330">
        <rect x="90" y="40" width="160" height="190" rx="12" fill="#ECECEA" stroke={C.ink} strokeWidth="5" />
        {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M95 ${60 + i * 28} L245 ${74 + i * 28}`} stroke={r > 0.5 ? NEU : C.mute} strokeWidth="7" />)}
        <circle cx="170" cy="230" r="22" fill={RET} stroke={C.ink} strokeWidth="5" />
        <text x="170" y="290" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="30" fill="#C99300">meio = retorno</text>
        <text x="170" y="322" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="30" fill="#1E86D6" opacity={r}>rosca = neutro</text>
      </svg>
    </div>
  );
};
const Passos: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_PASSOS;
  const t1 = d("um", t0, t0), t2 = d("dois", t0, t0), t3 = d("tres", t0, t0), t4 = d("quatro", t0, t0);
  const passo = f < t2 ? 1 : f < t3 ? 2 : f < t4 ? 3 : 4;
  const info: [string, string, string][] = [
    ["FASE", "→ borne do interruptor", FASE],
    ["RETORNO", "→ contato do meio do bocal", "#C99300"],
    ["NEUTRO", "→ rosca do bocal (azul-claro)", "#1E86D6"],
    ["TERRA", "→ carcaça de metal (verde e amarelo)", TERRA],
  ];
  const ini = [t1, t2, t3, t4][passo - 1];
  const p = interpolate(f, [ini, ini + 8], [0, 1], clamp);
  const [nome, txt, cor] = info[passo - 1];
  const dest = (["fase", "ret", "neu", "terra"] as const)[passo - 1];
  return (
    <>
      <div style={{ position: "absolute", top: 230, left: 80, right: 80, display: "flex", alignItems: "center", gap: 26, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, zIndex: 6 }}>
        <div style={{ width: 130, height: 130, borderRadius: 34, background: C.ink, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 96, display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>{passo}</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 46, color: C.ink, lineHeight: 1.15 }}><span style={{ color: cor }}>{nome}</span> {txt}</div>
      </div>
      <Circuito fase={t1 + 2} ret={t2 + 6} neu={t3 + 6} terra={t4 + 10} aberto={1} fluxo={false} luz={0} shade destaque={dest} />
      {passo >= 2 && passo <= 3 && <Bocal />}
    </>
  );
};

const Emendas: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_EMENDA;
  const dc = d("conector", t0, t0);
  const fecha = interpolate(f, [dc, dc + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const entra = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="EMENDAS FIRMES" w={800} size={100} d={0} /></AbsoluteFill>
      {[FASE, RET, NEU].map((c, i) => (
        <div key={i} style={{ position: "absolute", top: 640 + i * 140, left: 40, width: 360 * entra + 80, height: 46, background: c, border: `5px solid ${C.ink}`, borderRadius: 23 }} />
      ))}
      <div style={{ position: "absolute", top: 560, left: 440, width: 520, height: 470, background: "rgba(255,255,255,.75)", border: `8px solid ${C.ink}`, borderRadius: 40 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", top: 70 + i * 140, left: 150, width: 300, height: 64, background: C.or, border: `6px solid ${C.ink}`, borderRadius: 20, transformOrigin: "0% 50%", transform: `rotate(${-40 * (1 - fecha)}deg)` }} />
        ))}
      </div>
      <Selo t="conector de alavanca" d={dc} x={480} y={460} rot={3} bg={C.ink} size={44} />
      <Selo t="✓ sem cobre aparecendo" d={d("cobre", t0, t0)} x={170} y={1120} rot={-3} bg={VERDE} size={56} />
    </>
  );
};

const Testa: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_TESTA;
  const dt = d("testa", t0, t0);
  const fech = f >= dt;
  return (
    <>
      <Selo t="disjuntor: LIGADO" d={0} x={300} y={250} rot={-3} bg={VERDE} size={52} />
      <Circuito fase={-999} ret={-999} neu={-999} terra={-999} shade aberto={fech ? 0 : 1} fluxo={fech} luz={fech ? 1 : 0} rotulos={false} />
      <Selo t="✓ funcionou" d={dt + 4} x={330} y={1250} rot={3} bg={VERDE} size={60} />
    </>
  );
};

const Eletricista: React.FC = () => {
  const t0 = T_ELET;
  const L: [string, number][] = [["não sabe qual fio é a fase", d("sabe", t0, t0)], ["não tem fio terra", d("tem", t0, t0)], ["o disjuntor desarma", d("desarma", t0, t0)]];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="PARE SE…" w={800} size={120} d={0} /></AbsoluteFill>
      {L.map(([t, dd], i) => {
        const p = useSp(dd - 3, 10);
        return (
          <div key={i} style={{ position: "absolute", top: 520 + i * 170, left: 100, right: 100, display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `3px solid ${C.line}`, borderRadius: 34, padding: "24px 30px", opacity: p, transform: `translateX(${(1 - p) * 600}px)` }}>
            <div style={{ fontSize: 60 }}>⚠</div>
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 52, color: C.ink }}>{t}</div>
          </div>
        );
      })}
      <Selo t="chama um eletricista" d={d("eletricista", t0, t0) - 4} x={180} y={1080} rot={-3} bg={VERM} size={70} />
    </>
  );
};

const Resumo: React.FC = () => {
  const t0 = T_RES;
  const L: [string, string, string, number][] = [
    ["FASE", "passa pelo interruptor", FASE, d("fase", t0, t0)],
    ["RETORNO", "acende a lâmpada", "#C99300", d("retorno", t0, t0)],
    ["NEUTRO", "fecha o caminho", "#1E86D6", d("neutro", t0, t0)],
  ];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="RESUMINDO" w={800} size={110} d={0} bar /></AbsoluteFill>
      {L.map(([n, t, cor, dd], i) => {
        const p = useSp(dd - 2, 10);
        return (
          <div key={i} style={{ position: "absolute", top: 560 + i * 200, left: 90, right: 90, display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `3px solid ${C.line}`, borderRadius: 36, padding: "26px 30px", opacity: p, transform: `translateX(${(1 - p) * 600}px)` }}>
            <div style={{ width: 26, height: 100, borderRadius: 13, background: cor === "#C99300" ? RET : cor === "#1E86D6" ? NEU : cor }} />
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 54, color: C.ink }}><span style={{ color: cor }}>{n}</span> {t}</div>
          </div>
        );
      })}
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
      <Selo t="próxima aula →" d={d("proxima", T_CTA, T_CTA)} x={330} y={1150} rot={-3} bg={C.ink} size={52} />
    </>
  );
};

// ---------- camadas fixas ----------
const PUNCH = [["nao", 3.4], "caminho", ["registro", 22], ["fase", 23.6], ["retorno", 26.6], ["neutro", 29], "acende", "apaga", ["neutro", 40], ["tensao", 43.5], "zero", ["um", 51.7], ["dois", 54], ["tres", 59], ["quatro", 62.7], "cobre", "testa", "eletricista", "salva"].map((x) => (Array.isArray(x) ? tw(x[0] as string, x[1] as number) : tw(x as string)));
const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let k = 0;
  PUNCH.forEach((t) => { const dt = f - s(t); if (dt >= 0 && dt < 18) k = Math.max(k, Math.exp(-dt / 5)); });
  const sc = 1 + 0.06 * k;
  const sx = Math.sin(f * 2.3) * 12 * k;
  const sy = Math.cos(f * 1.7) * 9 * k;
  return <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${sc})` }}>{children}</AbsoluteFill>;
};

const Topo: React.FC = () => {
  const f = useCurrentFrame();
  const prog = interpolate(f, [0, s(T_CTA)], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, height: 14, width: `${prog * 100}%`, background: C.or, zIndex: 12 }} />
      <div style={{ position: "absolute", top: 150, left: 90, display: "flex", alignItems: "center", gap: 14, fontFamily: F, fontWeight: 700, fontSize: 34, color: C.ink, background: "#fff", border: `2px solid ${C.line}`, padding: "10px 24px", borderRadius: 40, zIndex: 11 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.or }} />elétrica residencial · prática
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
  [0, T_NAO, Hook, "clique"],
  [T_NAO, T_AULA, NaoManda, "impacto"],
  [T_AULA, T_RECAP, Titulo, "impacto"],
  [T_RECAP, T_REG, Recap, "whoosh"],
  [T_REG, T_LOG, Registro, "whoosh"],
  [T_LOG, T_LIGA, Logica, "whoosh"],
  [T_LIGA, T_PQ, LigaDesliga, "whoosh"],
  [T_PQ, T_P0, PorQue, "whoosh"],
  [T_P0, T_PASSOS, Passo0, "impacto"],
  [T_PASSOS, T_EMENDA, Passos, "whoosh"],
  [T_EMENDA, T_TESTA, Emendas, "whoosh"],
  [T_TESTA, T_ELET, Testa, "whoosh"],
  [T_ELET, T_RES, Eletricista, "impacto"],
  [T_RES, T_CTA, Resumo, "impacto"],
  [T_CTA, T_FIM, Cta, "sucesso"],
];

const POPS = [tw("energia"), tw("caminho"), tw("logica"), tw("ligar"), tw("ida"), tw("volta", 15), tw("aberto"), tw("fase", 23.6), tw("retorno", 26.6), tw("neutro", 29), tw("fase", 38.5), tw("neutro", 40), tw("um", 51.7), tw("dois", 54), tw("tres", 59), tw("quatro", 62.7), tw("contato"), tw("rosca"), tw("sabe"), tw("tem", 72.5), tw("desarma"), tw("fase", 77.5), tw("retorno", 80.5), tw("neutro", 82), tw("segue"), tw("proxima")];
const CLIQUES = [tw("interruptor") - 0.1, tw("abre"), tw("fecha"), tw("fecha", 33.5), tw("abre", 36.5), tw("desliga", 46.8), tw("conector"), tw("liga", 69), tw("testa")];
const DINGS = [tw("acende"), tw("testa") + 0.15];
const IMPACTOS = [tw("zero"), tw("eletricista"), tw("registro", 22)];
const BUZZ = [tw("neutro", 40)];
const TICKS = [tw("fechado"), tw("teste") + 0.2, tw("teste") + 0.45];

export const INTERRUPTOR_FRAMES = s(T_FIM);

export const EletricaInterruptor: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [INTERRUPTOR_FRAMES - 20, INTERRUPTOR_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  const som = (lista: number[], arq: string, vol: number, dur: number, pre = 0) => lista.map((t, i) => (
    <Sequence key={`${arq}${i}`} from={Math.max(0, s(t) - pre)} durationInFrames={dur}><Audio src={staticFile(arq)} volume={vol} /></Sequence>
  ));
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
      {som(POPS, "pop.wav", 0.18, 20, 2)}
      {som(CLIQUES, "clique.wav", 0.25, 15)}
      {som(DINGS, "ding.wav", 0.16, 30)}
      {som(IMPACTOS, "impacto.wav", 0.17, 30)}
      {som(BUZZ, "buzz.wav", 0.12, 30)}
      {som(TICKS, "tick.wav", 0.12, 10)}
      <Topo />
      <Legenda top={1480} />
      <Audio src={staticFile("voz-eletrica-interruptor.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, INTERRUPTOR_FRAMES - 60, INTERRUPTOR_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
