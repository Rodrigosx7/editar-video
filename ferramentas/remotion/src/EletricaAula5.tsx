import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./aula5-palavras.json";

// Curso de elétrica residencial, aula 5: bitola do fio e disjuntor.
// Aparelhos em foto realista (a5-1..7.png, 941x1672, geradas pelo Rodrigo no Gemini); desenho só nos esquemas.
type Palavra = { w: string; s: number; e: number };
const W = palavras as Palavra[];
const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const tw = (w: string, depois = 0) => {
  const k = norm(w);
  const p = W.find((x) => x.s >= depois - 0.01 && norm(x.w).startsWith(k));
  return p ? p.s : depois;
};
const FIM_VOZ = W[W.length - 1].e;
const TERRA = "#1FB86A";
const AMARELO = "#FFC21A";
const VERM = "#E8322B";
const AGUA = "#3FA9F5";

const T_RECAP = tw("na", 5);
const T_TIT = tw("hoje");
const T_MANG = tw("pensa");
const T_CAL = tw("no", 20.9);
const T_BIT = tw("essa");
const T_CONTA = tw("lembra");
const T_NORMA = tw("a", 45);
const T_DISJ = tw("e", 53.8);
const T_REGRA = tw("num", 60.4);
const T_ERRO = tw("agora", 67);
const T_DER = tw("o", 72.7);
const T_BENJ = tw("o", 77.8);
const T_CONC = tw("entao", 84.4);
const T_RES = tw("resumindo");
const T_CTA = tw("salva", 96);
const T_FIM = FIM_VOZ + 1.5;

const KEYS = ["disjuntor", "desarm", "maior", "fogo", "terra", "grossura", "mangueira", "caminhao", "conta", "corrente", "esquenta", "forte", "grosso", "bitola", "milimetros", "potencia", "tensao", "chuveiro", "lampada", "norma", "iluminacao", "tomadas", "protege", "fio", "certo", "normal", "derretendo", "parede", "benjamim", "derreter", "trabalho", "aumenta", "eletricista", "segue"];
const EXATAS = ["1", "5500", "220", "25", "15", "25", "6", "24", "20", "40", "35"];
const d = (w: string, depois: number, t0: number) => s(tw(w, depois) - t0);

// ---------- peças ----------
const Selo: React.FC<{ t: React.ReactNode; d: number; x: number; y: number; bg?: string; cor?: string; rot?: number; size?: number }> = ({ t, d: dd, x, y, bg = C.or, cor = "#fff", rot = -4, size = 44 }) => {
  const p = useSp(dd, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, background: bg, color: cor, fontFamily: F, fontWeight: 800, fontSize: size, padding: "14px 28px", borderRadius: 22, transform: `scale(${p}) rotate(${rot}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,.18)", whiteSpace: "nowrap", zIndex: 6 }}>{t}</div>
  );
};

const Titulo: React.FC<{ t: React.ReactNode; top?: number; size?: number }> = ({ t, top = 236, size = 60 }) => {
  const p = useSp(0, 12);
  return <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: size, color: C.ink, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, zIndex: 4 }}>{t}</div>;
};

// foto num cartão, com zoom lento até um ponto (coordenadas da imagem original 941x1672)
const IW = 941, IH = 1672;
const CX = 70, CY = 330, CW = 940, CH = 1090;
type FotoProps = { n: number; fx: number; fy: number; z0?: number; z1?: number; dur?: number; children?: React.ReactNode; top?: number; h?: number };
const Foto: React.FC<FotoProps> = ({ n, fx, fy, z0 = 1, z1 = 1.12, dur = 150, children, top = CY, h = CH }) => {
  const f = useCurrentFrame();
  const ent = useSp(0, 13);
  const z = interpolate(f, [0, dur], [z0, z1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const k0 = Math.max(CW / IW, h / IH);
  const k = k0 * z;
  const left = Math.min(0, Math.max(CW - IW * k, CW / 2 - fx * k));
  const tp = Math.min(0, Math.max(h - IH * k, h / 2 - fy * k));
  return (
    <div style={{ position: "absolute", left: CX, top, width: CW, height: h, borderRadius: 46, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,.18)", border: "6px solid #fff", opacity: ent, transform: `scale(${0.92 + 0.08 * ent})` }}>
      <div style={{ position: "absolute", left, top: tp, width: IW, height: IH, transform: `scale(${k})`, transformOrigin: "0 0" }}>
        <Img src={staticFile(`a5-${n}.png`)} style={{ width: IW, height: IH }} />
        <svg width={IW} height={IH} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>
      </div>
    </div>
  );
};

// anel que pulsa em volta de um ponto da foto
const Anel: React.FC<{ x: number; y: number; r: number; d: number; cor: string; tracejado?: boolean }> = ({ x, y, r, d: dd, cor, tracejado }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [dd, dd + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const pul = 1 + 0.06 * Math.sin((f - dd) / 4);
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${p * pul})`}>
      <circle r={r + 14} fill="none" stroke="#fff" strokeWidth={22} opacity={0.8} />
      <circle r={r + 14} fill="none" stroke={cor} strokeWidth={12} strokeDasharray={tracejado ? "26 16" : undefined} />
    </g>
  );
};

const Raio: React.FC<{ op: number; x: number; y: number; sc?: number }> = ({ op, x, y, sc = 1 }) => (
  <svg width={300 * sc} height={700 * sc} viewBox="0 0 300 700" style={{ position: "absolute", left: x, top: y, opacity: op, zIndex: 5 }}>
    <polygon points="170,0 60,330 150,330 70,700 260,270 160,270 240,0" fill={AMARELO} stroke={C.ink} strokeWidth="10" strokeLinejoin="round" />
  </svg>
);

const XGrande: React.FC<{ p: number; top: number; size?: number }> = ({ p, top, size = 420 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `scale(${p}) rotate(-8deg)`, zIndex: 7 }}>
    <div style={{ fontFamily: F, fontWeight: 900, fontSize: size, lineHeight: 1, color: VERM, textShadow: "0 0 0 #fff, 0 10px 30px rgba(0,0,0,.25)", WebkitTextStroke: "10px #fff" }}>✕</div>
  </div>
);

// ---------- cenas ----------
// rótulo dentro da foto (coordenadas da imagem)
const Tag: React.FC<{ x: number; y: number; t: string; d: number; bg: string; size?: number; cor?: string }> = ({ x, y, t, d: dd, bg, size = 58, cor = "#fff" }) => {
  const p = useSp(dd, 9);
  const w = t.length * size * 0.6 + size;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <rect x={-w / 2 - 6} y={-size * 0.85 - 6} width={w + 12} height={size * 1.7 + 12} rx={size * 0.5} fill="#fff" opacity={0.9} />
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.7} rx={size * 0.45} fill={bg} />
      <text textAnchor="middle" y={size * 0.36} fontFamily={F} fontWeight={800} fontSize={size} fill={cor}>{t}</text>
    </g>
  );
};

// brilho de calor pulsando num ponto da foto
const Calor: React.FC<{ x: number; y: number; r: number; d: number }> = ({ x, y, r, d: dd }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [dd, dd + 12], [0, 1], clamp);
  const pul = 0.75 + 0.25 * Math.sin((f - dd) / 3);
  return (
    <g opacity={p * pul}>
      <defs><radialGradient id={`cal${x}${y}`}><stop offset="0" stopColor="#FF3B1F" stopOpacity="0.75" /><stop offset="0.6" stopColor="#FF7A1F" stopOpacity="0.35" /><stop offset="1" stopColor="#FF7A1F" stopOpacity="0" /></radialGradient></defs>
      <circle cx={x} cy={y} r={r} fill={`url(#cal${x}${y})`} />
    </g>
  );
};

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const dMaior = d("maior", 2, 0), dPode = d("pode", 3, 0), dFogo = d("fogo", 3, 0);
  const pisca = f < dPode && Math.floor(f / 5) % 2 === 0;
  const fl = (t: number) => { const dt = f - t; return dt >= 0 && dt < 8 ? 1 - dt / 8 : 0; };
  return (
    <>
      <Titulo t={<>seu disjuntor vive <span style={{ color: VERM }}>desarmando</span>?</>} top={226} size={62} />
      <Sequence durationInFrames={dPode}>
        <Foto n={5} fx={300} fy={820} z0={1.25} z1={1.45} dur={dPode}>
          <rect x={95} y={600} width={150} height={420} rx={20} fill="none" stroke={pisca ? VERM : "transparent"} strokeWidth={14} />
        </Foto>
        <Selo t="trocar por um maior?" d={dMaior - 2} x={150} y={1180} rot={-3} bg={C.ink} size={62} />
      </Sequence>
      <Sequence from={dPode}>
        <Foto n={4} fx={540} fy={760} z0={1.2} z1={1.5} dur={40}>
          <Calor x={540} y={700} r={330} d={2} />
        </Foto>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center", transform: `scale(${useSp(dFogo - dPode - 2, 7)}) rotate(-3deg)`, zIndex: 7 }}>
          <div style={{ background: VERM, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 96, padding: "6px 40px", borderRadius: 26, boxShadow: "0 12px 30px rgba(0,0,0,.25)" }}>🔥 FOGO NA CASA</div>
        </div>
      </Sequence>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.6 * fl(dPode), zIndex: 9 }} />
    </>
  );
};

const Recap: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_RECAP;
  const pT = useSp(d("terra", t0, t0) - 3, 10);
  const dash = (f * 6) % 60;
  return (
    <>
      <Titulo t={<>na aula 4: o <span style={{ color: TERRA }}>fio terra</span></>} />
      <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 380 }}>
        <rect x="140" y="60" width="300" height="240" rx="40" fill="#fff" stroke={C.ink} strokeWidth="10" />
        <text x="290" y="200" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="54" fill={C.ink}>lataria</text>
        <path d="M290 300 L290 640" stroke={C.ink} strokeWidth={50 * pT + 0.01} strokeLinecap="round" opacity={pT} />
        <path d="M290 300 L290 640" stroke={TERRA} strokeWidth={36 * pT + 0.01} strokeLinecap="round" opacity={pT} />
        <path d="M290 300 L290 640" stroke={AMARELO} strokeWidth={16} strokeLinecap="round" strokeDasharray="20 40" strokeDashoffset={-dash} opacity={pT} />
        <text x="780" y="560" textAnchor="middle" fontSize="220" opacity={0.35}>🧍</text>
        <rect x="80" y="650" width="920" height="40" rx="20" fill="#9B6A43" />
      </svg>
      <Selo t="caminho mais fácil que você" d={d("facil", t0, t0) - 3} x={130} y={1180} rot={-2} bg={TERRA} size={56} />
    </>
  );
};

const TituloAula: React.FC = () => (
  <>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, gap: 10 }}>
      <Kin t="AULA" w={800} size={170} d={0} />
      <Kin t="5" w={800} size={260} d={4} bar />
    </AbsoluteFill>
    <Selo t="a grossura do fio" d={d("grossura", T_TIT, T_TIT) - 3} x={110} y={1000} rot={-3} bg={C.ink} size={54} />
    <Selo t="+ o disjuntor certo" d={d("disjuntor", T_TIT, T_TIT) - 3} x={420} y={1120} rot={3} bg={C.or} size={54} />
  </>
);

// analogia: mangueira de jardim x caminhão-pipa
const Mangueira: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_MANG;
  const dCam = d("caminhao", t0, t0), dNao = d("nao", t0 + 5, t0);
  const forte = interpolate(f, [dCam - 4, dCam + 20], [0, 1], clamp);
  const estoura = interpolate(f, [dNao - 2, dNao + 6], [0, 1], clamp);
  const vel = 4 + 18 * forte;
  const dash = (f * vel) % 70;
  const inc = forte * (1 - estoura) * (1 + 0.15 * Math.sin(f / 1.5));
  const path = "M230 470 C400 470 420 700 600 700 C760 700 800 560 980 560";
  return (
    <>
      <Titulo t={<>uma <span style={{ color: AGUA }}>mangueira</span> de jardim</>} />
      <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 380 }}>
        {/* torneira ou caminhão */}
        <rect x="90" y="420" width="140" height="100" rx="20" fill="#C9C9C4" stroke={C.ink} strokeWidth="8" opacity={1 - forte} />
        <text x="140" y="540" textAnchor="middle" fontSize={260 * forte + 0.01} opacity={forte}>🚛</text>
        <path d={path} fill="none" stroke="#2F8F4E" strokeWidth={46 + 34 * inc} strokeLinecap="round" />
        <path d={path} fill="none" stroke={forte > 0.5 ? VERM : "#3DB463"} strokeWidth={30 + 30 * inc} strokeLinecap="round" opacity={0.25 + 0.5 * forte} />
        <path d={path} fill="none" stroke={AGUA} strokeWidth={14 + 10 * forte} strokeLinecap="round" strokeDasharray="24 30" strokeDashoffset={-dash} opacity={1 - estoura} />
        {/* gotas saindo */}
        {[0, 1, 2, 3].map((i) => {
          const tt = ((f + i * 9) % 36) / 36;
          return <circle key={i} cx={990 + tt * (60 + 120 * forte)} cy={560 + tt * tt * 220} r={10 + 6 * forte} fill={AGUA} opacity={(1 - tt) * (1 - estoura)} />;
        })}
        {/* estouro no meio */}
        <g opacity={estoura} transform={`translate(600 700) scale(${0.6 + 0.6 * estoura})`}>
          {[...Array(10)].map((_, i) => <line key={i} x1="0" y1="0" x2={Math.cos(i * 0.63) * 160} y2={Math.sin(i * 0.63) * 160} stroke={AGUA} strokeWidth="16" strokeLinecap="round" />)}
          <circle r="60" fill="#fff" stroke={VERM} strokeWidth="10" />
          <text y="30" textAnchor="middle" fontFamily={F} fontWeight={900} fontSize="80" fill={VERM}>!</text>
        </g>
      </svg>
      <Selo t="pouca água: tranquila" d={d("pouca", t0, t0) - 3} x={130} y={1180} rot={-2} bg={AGUA} size={54} />
      <Selo t="não dá conta" d={dNao - 2} x={420} y={1300} rot={3} bg={VERM} size={60} />
    </>
  );
};

// fio fino esquenta, grosso aguenta
const Esquenta: React.FC = () => {
  const t0 = T_CAL;
  const dEsq = d("esquenta", t0, t0), dGr = d("grosso", t0, t0);
  return (
    <>
      <Titulo t={<>mais corrente = mais <span style={{ color: VERM }}>calor</span></>} />
      <Foto n={7} fx={470} fy={760} z0={1.05} z1={1.25} dur={s(T_BIT - T_CAL)}>
        <Calor x={360} y={520} r={150} d={dEsq - 4} />
        <Calor x={360} y={800} r={150} d={dEsq} />
        <Tag x={330} y={420} t="fino: esquenta" d={dEsq - 2} bg={VERM} size={46} />
        <Anel x={590} y={440} r={70} d={dGr - 3} cor={TERRA} />
        <Tag x={680} y={760} t="grosso ✓" d={dGr - 1} bg={TERRA} size={46} />
      </Foto>
      <Selo t="aparelho forte → fio grosso" d={d("forte", t0, t0) - 3} x={120} y={1300} rot={-2} bg={C.ink} size={56} />
    </>
  );
};

const Bitola: React.FC = () => {
  const t0 = T_BIT;
  const dB = d("bitola", t0, t0), dM = d("milimetros", t0, t0);
  return (
    <>
      <Titulo t={<>a grossura do cobre: <span style={{ color: C.or }}>bitola</span></>} size={56} />
      <Foto n={2} fx={430} fy={640} z0={1.1} z1={1.3} dur={s(T_CONTA - T_BIT)}>
        <Anel x={150} y={640} r={48} d={d("cobre", t0, t0) - 2} cor={C.or} />
        <Anel x={390} y={590} r={90} d={d("cobre", t0, t0) + 3} cor={C.or} />
        <Anel x={700} y={530} r={135} d={d("cobre", t0, t0) + 8} cor={C.or} />
        <Tag x={150} y={860} t="1,5" d={dM} bg={C.ink} size={56} />
        <Tag x={390} y={860} t="2,5" d={dM + 4} bg={C.ink} size={56} />
        <Tag x={700} y={860} t="6" d={dM + 8} bg={C.ink} size={56} />
      </Foto>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", justifyContent: "center", transform: `scale(${useSp(dB - 2, 8)}) rotate(-2deg)`, zIndex: 7 }}>
        <div style={{ background: C.or, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 88, padding: "6px 40px", borderRadius: 26 }}>BITOLA <span style={{ fontSize: 64 }}>{dM <= useCurrentFrame() ? "= mm²" : ""}</span></div>
      </div>
    </>
  );
};

// a conta do chuveiro (aula 1)
const Conta: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_CONTA;
  const pForm = useSp(d("corrente", t0, t0) - 3, 10);
  const pNum = useSp(d("chuveiro", t0, t0) - 3, 10);
  const p220 = useSp(d("220", t0, t0) - 3, 10);
  const p25 = useSp(d("25", t0, t0) - 2, 7);
  const dL = d("lampada", t0, t0);
  const lamp = f >= dL - 3;
  const pL = useSp(dL - 3, 10);
  return (
    <>
      <Titulo t={<>lembra da <span style={{ color: C.or }}>aula 1</span>?</>} />
      {!lamp && <Foto n={3} fx={620} fy={780} z0={1.15} z1={1.3} dur={s(T_NORMA - T_CONTA)} h={620} />}
      {lamp && (
        <div style={{ position: "absolute", left: 70, top: 330, width: 940, height: 620, borderRadius: 46, background: "#fff", border: "6px solid #fff", boxShadow: "0 24px 60px rgba(0,0,0,.18)", display: "flex", alignItems: "center", justifyContent: "center", gap: 30, opacity: pL }}>
          <div style={{ fontSize: 220 }}>💡</div>
          <div style={{ fontFamily: F, fontWeight: 800, fontSize: 70, color: C.ink, lineHeight: 1.1 }}>LED<br /><span style={{ color: TERRA, fontSize: 96 }}>{"< 0,1 A"}</span></div>
        </div>
      )}
      <div style={{ position: "absolute", left: 70, right: 70, top: 990, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 36, padding: "26px 30px", fontFamily: F, fontWeight: 800, textAlign: "center", zIndex: 5 }}>
        <div style={{ fontSize: 54, color: C.mute, opacity: pForm }}>corrente = potência ÷ tensão</div>
        <div style={{ fontSize: 84, color: C.ink, marginTop: 10, opacity: pNum, transform: `scale(${0.9 + 0.1 * pNum})` }}>
          5.500 W <span style={{ opacity: p220 }}>÷ 220 V</span> <span style={{ display: "inline-block", color: "#fff", background: C.or, borderRadius: 18, padding: "0 18px", transform: `scale(${p25})` }}>= 25 A</span>
        </div>
      </div>
    </>
  );
};

const Norma: React.FC = () => {
  const t0 = T_NORMA;
  return (
    <>
      <Titulo t={<>a norma: o <span style={{ color: C.or }}>mínimo</span></>} />
      <Foto n={1} fx={470} fy={880} z0={1.0} z1={1.08} dur={s(T_DISJ - T_NORMA)}>
        <Tag x={130} y={720} t="1,5" d={d("15", t0, t0) - 2} bg={C.ink} size={60} />
        <Tag x={140} y={1180} t="💡 luz" d={d("iluminacao", t0, t0) - 2} bg={AMARELO} cor={C.ink} size={38} />
        <Tag x={370} y={660} t="2,5" d={d("25", t0, t0) - 2} bg={C.ink} size={60} />
        <Tag x={390} y={1120} t="🔌 tomadas" d={d("tomadas", t0, t0) - 2} bg={AGUA} size={38} />
        <Tag x={710} y={600} t="6" d={d("6", t0, t0) - 2} bg={C.or} size={70} />
        <Tag x={740} y={1180} t="🚿 chuveiro" d={d("chuveiro", t0, t0) - 2} bg={C.or} size={38} />
      </Foto>
      <Selo t="NBR 5410 · em mm²" d={d("norma", t0, t0)} x={290} y={1300} rot={-2} bg={C.ink} size={52} />
    </>
  );
};

const Disjuntor: React.FC = () => {
  const t0 = T_DISJ;
  const pX = useSp(d("aparelho", t0, t0) - 3, 8);
  const pV = useSp(d("fio", t0 + 2, t0) - 3, 8);
  return (
    <>
      <Titulo t={<>e o <span style={{ color: C.or }}>disjuntor</span>?</>} />
      <Foto n={5} fx={300} fy={820} z0={1.2} z1={1.35} dur={s(T_REGRA - T_DISJ)}>
        <Anel x={165} y={820} r={110} d={4} cor={C.or} />
      </Foto>
      <div style={{ position: "absolute", left: 100, top: 1110, display: "flex", gap: 24, zIndex: 6 }}>
        <div style={{ transform: `scale(${pX}) rotate(-3deg)`, background: "#fff", border: `5px solid ${VERM}`, color: VERM, fontFamily: F, fontWeight: 800, fontSize: 56, padding: "10px 26px", borderRadius: 24 }}>✕ aparelho</div>
        <div style={{ transform: `scale(${pV}) rotate(3deg)`, background: TERRA, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 56, padding: "10px 26px", borderRadius: 24 }}>✓ protege o fio</div>
      </div>
      <Selo t="desarma antes do fio esquentar" d={d("desarmar", t0, t0) - 3} x={110} y={1290} rot={-2} bg={C.ink} size={52} />
    </>
  );
};

// régua de corrente: o que o fio aguenta x o disjuntor
const X0 = 110, X1 = 970, AMAX = 45;
const ax = (a: number) => X0 + (X1 - X0) * (a / AMAX);
const Regua: React.FC<{ pFio: number; disj: number; pDisj: number; corr: number; ok: number }> = ({ pFio, disj, pDisj, corr, ok }) => {
  const f = useCurrentFrame();
  const Y = 360;
  const quente = corr > 24;
  return (
    <svg width="1080" height="760" viewBox="0 0 1080 760" style={{ position: "absolute", left: 0, top: 380 }}>
      <text x={540} y={70} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={52} fill={C.ink}>fio de 2,5 mm²</text>
      {/* trilho */}
      <rect x={X0} y={Y - 50} width={X1 - X0} height={100} rx={50} fill="#fff" stroke={C.line} strokeWidth={6} />
      <rect x={X0} y={Y - 50} width={(ax(24) - X0) * pFio} height={100} rx={50} fill={TERRA} opacity={0.22} />
      <rect x={ax(24)} y={Y - 50} width={(X1 - ax(24)) * pFio} height={100} rx={0} fill={VERM} opacity={0.14} />
      {/* corrente */}
      <rect x={X0 + 10} y={Y - 34} width={Math.max(0, ax(Math.min(corr, 24)) - X0 - 10)} height={68} rx={34} fill={C.or} />
      {corr > 24 && <rect x={ax(24) - 20} y={Y - 34} width={ax(corr) - ax(24) + 20} height={68} rx={34} fill={VERM} opacity={0.75 + 0.25 * Math.sin(f / 2)} />}
      {/* limite do fio */}
      <g opacity={pFio}>
        <line x1={ax(24)} y1={Y - 110} x2={ax(24)} y2={Y + 80} stroke={TERRA} strokeWidth={8} strokeDasharray="16 10" />
        <text x={ax(24)} y={Y - 130} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={48} fill={TERRA}>aguenta ~24 A</text>
      </g>
      {/* disjuntor */}
      <g opacity={pDisj} transform={`translate(${ax(disj)} ${Y + 70})`}>
        <polygon points="0,0 -30,50 30,50" fill={C.ink} />
        <rect x={-150} y={56} width={300} height={90} rx={24} fill={disj > 24 ? VERM : C.ink} />
        <text y={118} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={50} fill="#fff">disjuntor {Math.round(disj)}</text>
      </g>
      {/* escala */}
      {[0, 10, 20, 30, 40].map((a) => <text key={a} x={ax(a)} y={Y + 300} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={36} fill={C.mute}>{a} A</text>)}
      <g opacity={ok} transform={`translate(${ax(20) + 220} ${Y + 171})`}><circle r={52} fill={TERRA} /><text y={22} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={64} fill="#fff">✓</text></g>
      {quente && <text x={ax(corr)} y={Y - 80} textAnchor="middle" fontSize={90}>🔥</text>}
    </svg>
  );
};
const Regra: React.FC = () => {
  const t0 = T_REGRA;
  const pFio = useSp(d("aguenta", t0, t0) - 3, 10);
  const pD = useSp(d("disjuntor", t0, t0) - 3, 10);
  const ok = useSp(d("certo", t0, t0) - 2, 8);
  return (
    <>
      <Titulo t={<>o disjuntor fica <span style={{ color: TERRA }}>abaixo</span> do fio</>} />
      <Regua pFio={pFio} disj={20} pDisj={pD} corr={0} ok={ok} />
      <Selo t="20 < 24: certo" d={d("certo", t0, t0) - 2} x={330} y={1220} rot={-2} bg={TERRA} size={60} />
    </>
  );
};
const Erro: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_ERRO;
  const d40 = d("40", t0, t0), d35 = d("35", t0, t0);
  const disj = interpolate(f, [d40 - 4, d40 + 12], [20, 40], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const corr = interpolate(f, [d35 - 4, d35 + 24], [0, 35], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <Titulo t={<>e se trocar por um de <span style={{ color: VERM }}>40</span>?</>} />
      <Regua pFio={1} disj={disj} pDisj={1} corr={corr} ok={0} />
      <Selo t="😐 disjuntor: “normal”" d={d("normal", t0, t0) - 3} x={170} y={1230} rot={-2} bg={C.ink} size={58} />
    </>
  );
};
const Derrete: React.FC = () => {
  const t0 = T_DER;
  return (
    <>
      <Titulo t={<>o fio <span style={{ color: VERM }}>esquenta</span> e a capa derrete</>} size={56} />
      <Foto n={4} fx={520} fy={760} z0={1.1} z1={1.4} dur={s(T_BENJ - T_DER)}>
        <Calor x={540} y={680} r={320} d={2} />
        <Anel x={540} y={680} r={150} d={d("capa", t0, t0) - 2} cor={VERM} />
      </Foto>
      <Selo t="🔥 dentro da parede" d={d("parede", t0, t0) - 3} x={190} y={1280} rot={-3} bg={VERM} size={62} />
    </>
  );
};

const Benjamim: React.FC = () => {
  const t0 = T_BENJ;
  return (
    <>
      <Titulo t={<>o mesmo no <span style={{ color: C.or }}>benjamim</span></>} />
      <Foto n={6} fx={430} fy={820} z0={1.1} z1={1.35} dur={s(T_CONC - T_BENJ)}>
        <Calor x={420} y={880} r={200} d={d("esquentam", t0, t0) - 3} />
        <Anel x={420} y={880} r={120} d={d("derreter", t0, t0) - 3} cor={VERM} />
      </Foto>
      <Selo t="ferro + air fryer = ~20 A" d={d("ferro", t0, t0) - 2} x={120} y={1180} rot={-2} bg={C.ink} size={56} />
      <Selo t="num benjamim de 10 A" d={d("juntos", t0, t0) - 2} x={260} y={1300} rot={2} bg={VERM} size={56} />
    </>
  );
};

const Conclusao: React.FC = () => {
  const t0 = T_CONC;
  const pOk = useSp(d("trabalho", t0, t0) - 3, 9);
  const pNao = useSp(d("aumenta", t0, t0) - 3, 8);
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 260, gap: 14 }}>
        <Kin t="DESARMOU?" w={800} size={120} d={0} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 470, display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `4px solid ${TERRA}`, borderRadius: 34, padding: "28px 34px", opacity: pOk, transform: `translateX(${(1 - pOk) * 600}px)` }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: TERRA, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 58, color: C.ink, lineHeight: 1.1 }}>ele está fazendo<br />o trabalho dele</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 740, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${pNao}) rotate(-2deg)`, zIndex: 6 }}>
        <div style={{ background: VERM, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 96, padding: "4px 40px", borderRadius: 26 }}>NÃO AUMENTA</div>
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 64, color: C.mute, textDecoration: "line-through", textDecorationColor: VERM, textDecorationThickness: 10 }}>20 A → 40 A</div>
      </div>
      <Selo t="🧰 chama um eletricista" d={d("eletricista", t0, t0) - 3} x={200} y={1100} rot={-3} bg={C.ink} size={62} />
    </>
  );
};

const Resumo: React.FC = () => {
  const t0 = T_RES;
  const L: [string, string, number][] = [["corrente", C.or, d("corrente", t0, t0) - 3], ["fio", TERRA, d("fio", t0, t0) - 3], ["disjuntor", C.ink, d("disjuntor", t0, t0) - 3]];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="RESUMINDO" w={800} size={110} d={0} bar /></AbsoluteFill>
      <div style={{ position: "absolute", top: 560, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {[...L].reverse().map(([t, cor, dd], i) => {
          const p = useSp(dd, 10);
          return (
            <React.Fragment key={t}>
              <div style={{ fontFamily: F, fontWeight: 800, fontSize: 74, color: "#fff", background: cor, padding: "10px 44px", borderRadius: 28, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>{t}</div>
              {i < 2 && <div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, color: C.mute, opacity: p }}>↑ escolhido pela</div>}
            </React.Fragment>
          );
        })}
      </div>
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
const PUNCH = [["desarmando", 0], ["fogo", 3], "hoje", ["caminhao", 16], ["nao", 19.5], ["esquenta", 24], "bitola", ["25", 41], ["6", 52], ["protege", 56], ["certo", 66], ["40", 67], ["35", 69], ["derretendo", 73], ["parede", 76], ["derreter", 82], ["aumenta", 88], ["eletricista", 89], ["corrente", 95], "salva"].map((x) => (Array.isArray(x) ? tw(x[0] as string, x[1] as number) : tw(x as string)));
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
      <div style={{ position: "absolute", top: 140, left: 90, display: "flex", alignItems: "center", gap: 14, fontFamily: F, fontWeight: 700, fontSize: 34, color: C.ink, background: "#fff", border: `2px solid ${C.line}`, padding: "10px 24px", borderRadius: 40, zIndex: 11 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.or }} />elétrica residencial · aula 5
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
        const k = EXATAS.includes(nw) || KEYS.some((kk) => nw.startsWith(kk));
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
  [0, T_RECAP, Hook, "impacto"],
  [T_RECAP, T_TIT, Recap, "whoosh"],
  [T_TIT, T_MANG, TituloAula, "impacto"],
  [T_MANG, T_CAL, Mangueira, "whoosh"],
  [T_CAL, T_BIT, Esquenta, "whoosh"],
  [T_BIT, T_CONTA, Bitola, "whoosh"],
  [T_CONTA, T_NORMA, Conta, "whoosh"],
  [T_NORMA, T_DISJ, Norma, "whoosh"],
  [T_DISJ, T_REGRA, Disjuntor, "whoosh"],
  [T_REGRA, T_ERRO, Regra, "whoosh"],
  [T_ERRO, T_DER, Erro, "impacto"],
  [T_DER, T_BENJ, Derrete, "impacto"],
  [T_BENJ, T_CONC, Benjamim, "whoosh"],
  [T_CONC, T_RES, Conclusao, "impacto"],
  [T_RES, T_CTA, Resumo, "impacto"],
  [T_CTA, T_FIM, Cta, "sucesso"],
];

const POPS = [tw("maior"), tw("facil"), tw("grossura", 10), tw("disjuntor", 11), tw("pouca"), tw("grosso", 26), tw("milimetros"), tw("15"), tw("25", 46), tw("6", 50), tw("aparelho", 54), tw("fio", 56.3), tw("aguenta", 62), tw("ferro"), tw("juntos"), tw("eletricista"), tw("segue"), tw("proxima")];
const CLIQUES = [tw("desarmar", 57)];
const DINGS = [tw("bitola"), tw("certo", 66), tw("trabalho")];
const IMPACTOS = [tw("fogo"), tw("25", 41), tw("40", 67), tw("parede"), tw("aumenta", 88)];
const BUZZ = [tw("caminhao"), tw("35", 69), tw("derretendo")];
const TICKS = [tw("dividida"), tw("220"), tw("normal")];

export const AULA5_FRAMES = s(T_FIM);

export const EletricaAula5: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [AULA5_FRAMES - 20, AULA5_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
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
      <Audio src={staticFile("voz-eletrica-aula5.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, AULA5_FRAMES - 60, AULA5_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
