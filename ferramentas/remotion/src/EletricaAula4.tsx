import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./aula4-palavras.json";

// Curso de elétrica residencial, aula 4: fio terra e tomada de 3 pinos.
// Aparelhos em foto realista (a4-1..7.png, 941x1672, geradas pelo Rodrigo no Gemini); desenho só nos esquemas.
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
const NEU = "#4FB3FF";
const TERRA = "#1FB86A";
const AMARELO = "#FFC21A";
const VERM = "#E8322B";
const AGUA = "#3FA9F5";

const T_RECAP = tw("na", 6.5);
const T_TIT = tw("hoje");
const T_RIO = tw("pensa");
const T_TOM = tw("na", 21.5);
const T_ATRAS = tw("atras");
const T_QUADRO = tw("esse", 30.4);
const T_HASTE = tw("e", 33);
const T_DEF = tw("agora");
const T_COM = tw("com", 47.5);
const T_CAM = tw("o", 49.8);
const T_NBR = tw("por", 57.3);
const T_NUNCA = tw("entao");
const T_CUID = tw("cuidado");
const T_RES = tw("resumindo");
const T_CTA = tw("salva", 83);
const T_FIM = FIM_VOZ + 1.5;

const KEYS = ["pino", "choque", "protecao", "outro", "rio", "canal", "terra", "fase", "neutro", "meio", "linha", "verde", "amarelo", "quadro", "haste", "chao", "defeito", "lataria", "percebe", "dois", "cobre", "ohm", "desarma", "todos", "chuveiro", "maquina", "geladeira", "nunca", "adaptador", "cuidado", "antiga", "eletricista", "facil", "segue"];
const EXATAS = ["dr", "1", "3", "127", "5410", "1000"];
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
        <Img src={staticFile(`a4-${n}.png`)} style={{ width: IW, height: IH }} />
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
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const pIg = useSp(d("liga", 2, 0) - 2, 9);
  const pX = useSp(d("protecao", 4, 0) - 4, 7);
  const flash = (t: number) => { const dt = f - t; return dt >= 0 && dt < 8 ? 1 - dt / 8 : 0; };
  return (
    <>
      <Titulo t={<>quebrou esse <span style={{ color: VERM }}>pino</span>?</>} top={226} size={76} />
      <Foto n={4} fx={460} fy={560} z0={1.05} z1={1.6} dur={s(T_RECAP)}>
        <Anel x={460} y={585} r={70} d={6} cor={VERM} />
      </Foto>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.5 * flash(2), zIndex: 8 }} />
      <Selo t="✓ a máquina liga igual" d={d("liga", 2, 0) - 2} x={150} y={1060} rot={-3} bg={C.ink} size={58} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1220, display: "flex", justifyContent: "center", transform: `scale(${pX}) rotate(-3deg)`, zIndex: 7, opacity: pIg }}>
        <div style={{ background: VERM, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 80, padding: "10px 40px", borderRadius: 26, boxShadow: "0 12px 30px rgba(0,0,0,.25)" }}>SEM PROTEÇÃO</div>
      </div>
    </>
  );
};

// recap: corrente pelo corpo (aula 3)
const Recap: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_RECAP;
  const pDR = useSp(d("dr", t0, t0) - 2, 10);
  const pC = useSp(d("corpo", t0, t0) - 4, 10);
  const dash = (f * 5) % 60;
  return (
    <>
      <Titulo t={<>na aula 3: o <span style={{ color: C.or }}>DR</span> desliga…</>} />
      <svg width="1080" height="1000" viewBox="0 0 1080 1000" style={{ position: "absolute", left: 0, top: 380 }}>
        {/* aparelho → corpo → chão */}
        <rect x="140" y="60" width="300" height="300" rx="40" fill="#fff" stroke={C.ink} strokeWidth="10" />
        <text x="290" y="230" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="56" fill={C.ink}>aparelho</text>
        <text x="760" y="300" textAnchor="middle" fontSize="260">🧍</text>
        <path d="M440 210 C560 210 600 220 690 230" fill="none" stroke={FASE} strokeWidth="22" strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={-dash} opacity={pC} />
        <path d="M760 340 L760 700" fill="none" stroke={FASE} strokeWidth="22" strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={-dash} opacity={pC} />
        <rect x="80" y="720" width="920" height="40" rx="20" fill="#9B6A43" />
        <text x="540" y="830" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="52" fill={C.mute}>chão</text>
      </svg>
      <Selo t="…quando a corrente foge pelo corpo" d={d("fugia", t0, t0) - 3} x={70} y={1240} rot={-2} bg={VERM} size={50} />
      <div style={{ position: "absolute", left: 640, top: 420, opacity: pDR }} />
    </>
  );
};

const TituloAula: React.FC = () => (
  <>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, gap: 10 }}>
      <Kin t="AULA" w={800} size={170} d={0} />
      <Kin t="4" w={800} size={260} d={4} bar />
    </AbsoluteFill>
    <Selo t="outro caminho pra corrente" d={d("outro", T_TIT, T_TIT) - 4} x={150} y={940} rot={-2} bg={C.ink} size={52} />
  </>
);

// analogia: rio que transborda e canal ao lado
const Rio: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_RIO;
  const pCanal = interpolate(f, [d("canal", t0, t0) - 4, d("canal", t0, t0) + 10], [0, 1], clamp);
  const sobe = interpolate(f, [0, 30], [0, 1], clamp);
  const pTerra = useSp(d("terra", t0 + 5, t0) - 4, 9);
  const dash = (f * 6) % 70;
  const invade = (1 - pCanal) * sobe;
  return (
    <>
      <Titulo t={<>um rio que <span style={{ color: AGUA }}>transborda</span></>} />
      <svg width="1080" height="1060" viewBox="0 0 1080 1060" style={{ position: "absolute", left: 0, top: 360 }}>
        <rect x="0" y="0" width="1080" height="1060" fill="#DDEFD5" opacity="0.6" />
        {/* casa */}
        <g transform="translate(700 120)">
          <polygon points="0,140 150,20 300,140" fill={C.or} stroke={C.ink} strokeWidth="10" strokeLinejoin="round" />
          <rect x="30" y="140" width="240" height="200" fill="#fff" stroke={C.ink} strokeWidth="10" />
          <rect x="120" y="230" width="60" height="110" fill={C.ink} />
        </g>
        {/* água invadindo a casa */}
        <path d={`M420 ${470 - 10 * invade} Q600 ${430 - 60 * invade} ${700 + 150 * invade} ${470 - 10 * invade}`} fill="none" stroke={AGUA} strokeWidth={40 * invade} strokeLinecap="round" opacity={invade} />
        {/* rio */}
        <path d="M120 -20 C200 300 300 500 260 1080" fill="none" stroke={AGUA} strokeWidth={180 + 40 * sobe} strokeLinecap="round" />
        <path d="M120 -20 C200 300 300 500 260 1080" fill="none" stroke="#fff" strokeWidth="10" strokeDasharray="30 40" strokeDashoffset={-dash} opacity="0.7" />
        {/* canal */}
        <path d="M330 520 C480 600 520 760 560 1080" fill="none" stroke={C.ink} strokeWidth={110 * pCanal + 0.01} strokeLinecap="round" opacity={pCanal} />
        <path d="M330 520 C480 600 520 760 560 1080" fill="none" stroke={AGUA} strokeWidth={84 * pCanal + 0.01} strokeLinecap="round" opacity={pCanal} />
        <path d="M330 520 C480 600 520 760 560 1080" fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="30 40" strokeDashoffset={-dash} opacity={0.7 * pCanal} />
      </svg>
      <Selo t="canal" d={d("canal", t0, t0) - 2} x={560} y={1010} rot={3} bg={AGUA} size={56} />
      <div style={{ position: "absolute", left: 140, top: 1190, display: "flex", alignItems: "center", gap: 20, transform: `scale(${pTerra}) rotate(-2deg)`, background: "#fff", border: `6px solid ${TERRA}`, borderRadius: 28, padding: "14px 30px", zIndex: 6 }}>
        <div style={{ width: 120, height: 30, borderRadius: 15, background: `repeating-linear-gradient(90deg, ${TERRA} 0 26px, ${AMARELO} 26px 52px)` }} />
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 62, color: C.ink }}>canal = fio terra</div>
      </div>
    </>
  );
};

// tomada: fase, neutro, terra fora da linha
const Tomada: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_TOM;
  const dE = d("energia", t0, t0), dF = d("fase", t0, t0), dN = d("neutro", t0, t0), dM = d("meio", t0, t0), dL = d("linha", t0, t0), dT = d("terra", t0 + 5, t0);
  const linha = interpolate(f, [dL - 4, dL + 10], [0, 1], clamp);
  return (
    <>
      <Titulo t={<>tomada de <span style={{ color: C.or }}>3 pinos</span></>} />
      <Foto n={1} fx={465} fy={845} z0={1.35} z1={1.75} dur={s(T_ATRAS - T_TOM)}>
        <Anel x={380} y={820} r={38} d={dE - 2} cor={FASE} />
        <Anel x={550} y={820} r={38} d={dE + 3} cor={NEU} />
        <line x1={300} y1={820} x2={300 + 330 * linha} y2={820} stroke={C.ink} strokeWidth={8} strokeDasharray="20 14" opacity={linha} />
        <Anel x={465} y={866} r={38} d={dM - 2} cor={TERRA} />
      </Foto>
      <Selo t="fase" d={dF - 3} x={110} y={1240} rot={-3} bg={FASE} size={56} />
      <Selo t="neutro" d={dN - 3} x={720} y={1240} rot={3} bg={NEU} size={56} />
      <Selo t="terra: fora da linha" d={dT - 4} x={250} y={1330} rot={-2} bg={TERRA} size={56} />
    </>
  );
};

const Atras: React.FC = () => {
  const t0 = T_ATRAS;
  return (
    <>
      <Titulo t={<>atrás: o fio <span style={{ color: TERRA }}>verde e amarelo</span></>} size={56} />
      <Foto n={2} fx={415} fy={950} z0={1.1} z1={1.3} dur={s(T_QUADRO - T_ATRAS)}>
        <Anel x={415} y={1085} r={52} d={d("verde", t0, t0) - 4} cor={TERRA} />
      </Foto>
      <Selo t="= terra" d={d("amarelo", t0, t0) - 2} x={620} y={1250} rot={3} bg={TERRA} size={64} />
    </>
  );
};

// caminho do terra: tomada → quadro → chão
const Passos: React.FC<{ at: number }> = ({ at }) => {
  const L = ["tomada", "quadro", "chão"];
  return (
    <div style={{ position: "absolute", top: 1336, left: 70, right: 70, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, zIndex: 6 }}>
      {L.map((t, i) => (
        <React.Fragment key={i}>
          <div style={{ fontFamily: F, fontWeight: 800, fontSize: 48, padding: "10px 26px", borderRadius: 24, background: i <= at ? TERRA : "#fff", color: i <= at ? "#fff" : C.mute, border: `4px solid ${i <= at ? TERRA : C.line}` }}>{t}</div>
          {i < L.length - 1 && <div style={{ fontFamily: F, fontWeight: 800, fontSize: 52, color: i < at ? TERRA : C.mute }}>→</div>}
        </React.Fragment>
      ))}
    </div>
  );
};
const Quadro: React.FC = () => {
  const t0 = T_QUADRO;
  return (
    <>
      <Titulo t={<>no quadro: a <span style={{ color: TERRA }}>barra de terra</span></>} size={56} />
      <Foto n={5} fx={450} fy={900} z0={1.05} z1={1.22} dur={s(T_HASTE - T_QUADRO)} h={980}>
        <Anel x={510} y={862} r={34} d={d("barra", t0, t0) - 2} cor={TERRA} />
      </Foto>
      <Passos at={1} />
    </>
  );
};
const Haste: React.FC = () => {
  const t0 = T_HASTE;
  return (
    <>
      <Titulo t={<>e dali, uma <span style={{ color: C.or }}>haste</span> no chão</>} size={56} />
      <Foto n={6} fx={500} fy={760} z0={1.05} z1={1.25} dur={s(T_DEF - T_HASTE)} h={980}>
        <Anel x={560} y={580} r={80} d={d("haste", t0, t0) - 2} cor={C.or} />
      </Foto>
      <Passos at={2} />
    </>
  );
};

// esquema da máquina com defeito
const Maquina: React.FC<{ x: number; y: number; w: number; quente: number; fio?: boolean; terra?: number }> = ({ x, y, w, quente, fio = true, terra = 0 }) => {
  const f = useCurrentFrame();
  const g = quente * (0.6 + 0.4 * Math.sin(f / 3));
  return (
    <svg width={w + 200} height={w * 1.2 + 200} viewBox={`-100 -100 ${w + 200} ${w * 1.2 + 200}`} style={{ position: "absolute", left: x - 100, top: y - 100, overflow: "visible" }}>
      <rect x={-30} y={-30} width={w + 60} height={w * 1.2 + 60} rx={70} fill={VERM} opacity={0.3 * g} />
      <rect x={0} y={0} width={w} height={w * 1.2} rx={50} fill="#fff" stroke={quente > 0.5 ? VERM : C.ink} strokeWidth={12} />
      <rect x={0} y={0} width={w} height={w * 0.22} rx={50} fill="#EDEDE8" stroke={quente > 0.5 ? VERM : C.ink} strokeWidth={12} />
      <circle cx={w / 2} cy={w * 0.72} r={w * 0.3} fill="#E6EEF3" stroke={C.ink} strokeWidth={12} />
      <circle cx={w / 2} cy={w * 0.72} r={w * 0.2} fill="#CFDDE6" />
      {fio && <path d={`M${-90} ${w * 0.1} L${w * 0.12} ${w * 0.1} L${w * 0.12} ${w * 0.32}`} fill="none" stroke={FASE} strokeWidth={18} strokeLinecap="round" />}
      {terra > 0 && <path d={`M${w} ${w * 1.0} L${w + 90} ${w * 1.0} L${w + 90} ${w * 1.2 + 90}`} fill="none" stroke={TERRA} strokeWidth={18} strokeLinecap="round" strokeDasharray="30 18" opacity={terra} />}
    </svg>
  );
};
const Defeito: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_DEF;
  const dDesc = d("descasca", t0, t0), dLat = d("lataria", t0 + 3, t0), d127 = d("127", t0, t0), dPerc = d("percebe", t0, t0), dEnc = d("encosta", t0 + 9, t0), dPassa = d("passa", t0, t0);
  const fa = (t: number) => { const dt = f - t; return dt >= 0 && dt < 10 ? 1 - dt / 10 : 0; };
  const quente = interpolate(f, [dLat - 2, dLat + 6], [0, 1], clamp);
  const mao = interpolate(f, [dEnc - 6, dEnc + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const p127 = useSp(d127 - 3, 8);
  const pX = useSp(dPassa - 2, 7);
  return (
    <>
      <Titulo t={<>o <span style={{ color: VERM }}>defeito</span>: fase encosta na lataria</>} size={54} />
      <Maquina x={290} y={420} w={500} quente={quente} />
      {/* faísca onde a fase encosta */}
      <div style={{ position: "absolute", left: 300, top: 540, fontSize: 110, opacity: Math.max(fa(dDesc + 8), fa(dLat), fa(dLat + 14)), zIndex: 6 }}>✨</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", transform: `scale(${p127}) rotate(-4deg)`, zIndex: 7 }}>
        <div style={{ background: VERM, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 130, padding: "4px 36px", borderRadius: 28, boxShadow: "0 12px 30px rgba(0,0,0,.25)" }}>127 V</div>
      </div>
      <Selo t="🔇 sem aviso nenhum" d={dPerc - 3} x={110} y={1290} rot={-3} bg={C.ink} size={56} />
      <div style={{ position: "absolute", left: 830 - 260 * mao, top: 920, fontSize: 190, opacity: mao, transform: "rotate(-20deg)", zIndex: 6 }}>✋</div>
      <Raio op={Math.max(fa(dPassa), fa(dPassa + 10))} x={640} y={700} sc={0.8} />
      <XGrande p={pX} top={1000} size={260} />
    </>
  );
};

const ComTerra: React.FC = () => {
  const t0 = T_COM;
  return (
    <>
      <Titulo t={<>com terra: a lataria vai no <span style={{ color: TERRA }}>fio</span></>} size={56} />
      <Foto n={7} fx={560} fy={790} z0={1.15} z1={1.35} dur={s(T_CAM - T_COM)}>
        <Anel x={660} y={775} r={95} d={4} cor={TERRA} />
      </Foto>
      <Selo t="2 caminhos" d={d("dois", t0, t0) - 3} x={330} y={1250} rot={-3} bg={C.ink} size={64} />
    </>
  );
};

// dois caminhos: fio < 1 Ω, corpo ~1.000 Ω
const Caminhos: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_CAM;
  const pFio = useSp(d("fio", t0, t0) - 3, 10);
  const pCorpo = useSp(d("seu", t0, t0) - 3, 10);
  const pQuase = interpolate(f, [d("quase", t0, t0) - 2, d("quase", t0, t0) + 12], [0, 1], clamp);
  const dDR = d("dr", t0, t0);
  const desl = interpolate(f, [d("desarma", t0, t0), d("desarma", t0, t0) + 6], [0, 1], clamp);
  const fluxo = 1 - desl;
  const dash = (f * 9) % 60;
  const dashL = (f * 1.5) % 60;
  return (
    <>
      <Titulo t={<>a corrente escolhe o <span style={{ color: TERRA }}>mais fácil</span></>} size={56} />
      <svg width="1080" height="1060" viewBox="0 0 1080 1060" style={{ position: "absolute", left: 0, top: 330 }}>
        {/* lataria */}
        <rect x="390" y="20" width="300" height="200" rx="40" fill="#fff" stroke={fluxo > 0.5 ? VERM : C.ink} strokeWidth="12" />
        <text x="540" y="140" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="50" fill={fluxo > 0.5 ? VERM : C.ink}>lataria</text>
        {/* caminho 1: fio terra */}
        <path d="M430 220 C330 360 250 480 250 820" fill="none" stroke={C.ink} strokeWidth={56 * pFio + 0.01} strokeLinecap="round" opacity={pFio} />
        <path d="M430 220 C330 360 250 480 250 820" fill="none" stroke={TERRA} strokeWidth={40 * pFio + 0.01} strokeLinecap="round" opacity={pFio} />
        <path d="M430 220 C330 360 250 480 250 820" fill="none" stroke={AMARELO} strokeWidth={20} strokeLinecap="round" strokeDasharray="22 38" strokeDashoffset={-dash} opacity={pFio * fluxo * (0.4 + 0.6 * pQuase)} />
        {/* caminho 2: corpo */}
        <path d="M650 220 C760 360 820 420 830 520" fill="none" stroke="#C9C9C4" strokeWidth={14 * pCorpo + 0.01} strokeLinecap="round" opacity={pCorpo} />
        <path d="M830 700 L830 820" fill="none" stroke="#C9C9C4" strokeWidth={14 * pCorpo + 0.01} strokeLinecap="round" opacity={pCorpo} />
        <path d="M650 220 C760 360 820 420 830 520" fill="none" stroke={FASE} strokeWidth={10} strokeLinecap="round" strokeDasharray="6 54" strokeDashoffset={-dashL} opacity={pCorpo * fluxo * (1 - 0.7 * pQuase)} />
        <text x="830" y="690" textAnchor="middle" fontSize="170" opacity={pCorpo}>🧍</text>
        <rect x="80" y="830" width="920" height="40" rx="20" fill="#9B6A43" />
        </svg>
      <div style={{ position: "absolute", left: 60, top: 740, transform: `scale(${pFio}) rotate(-3deg)`, background: TERRA, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 54, padding: "10px 26px", borderRadius: 24, zIndex: 6, lineHeight: 1.1, textAlign: "center" }}>fio de cobre<br /><span style={{ fontSize: 76 }}>{"< 1 Ω"}</span></div>
      <div style={{ position: "absolute", left: 640, top: 620, transform: `scale(${pCorpo}) rotate(3deg)`, background: "#fff", color: C.ink, border: `4px solid ${C.line}`, fontFamily: F, fontWeight: 800, fontSize: 50, padding: "10px 26px", borderRadius: 24, zIndex: 6, lineHeight: 1.1, textAlign: "center" }}>seu corpo<br /><span style={{ fontSize: 70 }}>~1.000 Ω</span></div>
      <Selo t="vai quase toda pelo fio" d={d("quase", t0, t0) - 3} x={190} y={1220} rot={-2} bg={TERRA} size={58} />
      <Selo t="⚡ DR desarma antes" d={dDR - 3} x={250} y={1340} rot={2} bg={C.or} size={58} />
    </>
  );
};

const Icone: React.FC<{ tipo: string }> = ({ tipo }) => (
  <svg width="160" height="160" viewBox="0 0 100 100">
    {tipo === "chuveiro" && (<g fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round"><path d="M18 12 H58 V26" /><path d="M40 26 H76 L70 38 H46 Z" fill="#ddd" />{[50, 58, 66].map((x) => <line key={x} x1={x} y1="48" x2={x - 5} y2="74" stroke={AGUA} />)}</g>)}
    {tipo === "maquina" && (<g stroke={C.ink} strokeWidth="6"><rect x="20" y="10" width="60" height="80" rx="8" fill="#fff" /><line x1="20" y1="28" x2="80" y2="28" /><circle cx="50" cy="58" r="18" fill={AGUA} opacity="0.7" /></g>)}
    {tipo === "geladeira" && (<g stroke={C.ink} strokeWidth="6"><rect x="26" y="6" width="48" height="88" rx="8" fill="#fff" /><line x1="26" y1="38" x2="74" y2="38" /><line x1="34" y1="18" x2="34" y2="28" /><line x1="34" y1="48" x2="34" y2="62" /></g>)}
  </svg>
);
const TodosLinha: React.FC<{ d: number }> = ({ d: dd }) => {
  const p = useSp(dd, 11);
  return <div style={{ fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, marginTop: 16 }}>terra em <span style={{ color: TERRA }}>todos</span> os circuitos</div>;
};
const Norma: React.FC = () => {
  const t0 = T_NBR;
  const L: [string, string, number][] = [["chuveiro", "chuveiro", d("chuveiro", t0, t0)], ["maquina", "máquina de lavar", d("maquina", t0, t0)], ["geladeira", "geladeira", d("geladeira", t0, t0)]];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, gap: 10 }}>
        <Kin t="NBR 5410" w={800} size={120} d={0} bar />
        <TodosLinha d={d("todos", t0, t0) - 3} />
      </AbsoluteFill>
      {L.map(([tipo, t, dd], i) => {
        const p = useSp(dd - 3, 10);
        return (
          <div key={i} style={{ position: "absolute", left: 90, right: 90, top: 640 + i * 250, height: 220, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 34, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", transform: `translateX(${(1 - p) * 700}px)`, opacity: p }}>
            <Icone tipo={tipo} />
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 58, color: C.ink }}>{t}</div>
            <div style={{ marginLeft: "auto", width: 90, height: 26, borderRadius: 13, background: `repeating-linear-gradient(90deg, ${TERRA} 0 22px, ${AMARELO} 22px 44px)` }} />
          </div>
        );
      })}
    </>
  );
};

const Nunca: React.FC = () => {
  const t0 = T_NUNCA;
  const pX = useSp(d("quebre", t0, t0) - 3, 7);
  return (
    <>
      <Titulo t={<><span style={{ color: VERM }}>NUNCA</span> quebre o pino do meio</>} size={58} />
      <Foto n={3} fx={470} fy={520} z0={1.1} z1={1.3} dur={s(T_CUID - T_NUNCA)}>
        <Anel x={480} y={470} r={90} d={d("pino", t0, t0) - 2} cor={TERRA} />
      </Foto>
      <XGrande p={pX} top={940} size={200} />
      <Selo t="nem adaptador que tira o terra" d={d("adaptador", t0, t0) - 3} x={100} y={1250} rot={-2} bg={VERM} size={54} />
    </>
  );
};

const Cuidado: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_CUID;
  const dAnt = d("antiga", t0, t0);
  const raiox = interpolate(f, [dAnt - 4, dAnt + 10], [0, 1], clamp);
  return (
    <>
      <Titulo t={<><span style={{ color: C.or }}>3 furos</span> não garantem terra</>} size={58} />
      <Foto n={1} fx={465} fy={845} z0={1.25} z1={1.4} dur={s(T_RES - T_CUID)}>
        <Anel x={465} y={866} r={38} d={d("furos", t0, t0) - 2} cor={C.or} tracejado />
        {/* "raio x": atrás do furo do meio, nenhum fio */}
        <g opacity={raiox}>
          <rect x={300} y={960} width={330} height={260} rx={30} fill="#111" opacity={0.82} />
          <path d="M465 900 L465 1010" stroke={TERRA} strokeWidth={14} strokeDasharray="14 12" />
          <text x={465} y={1120} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={58} fill="#fff">sem fio</text>
          <text x={465} y={1185} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={44} fill={AMARELO}>atrás</text>
        </g>
      </Foto>
      <Selo t="casa antiga: confira" d={dAnt - 3} x={400} y={420} rot={-3} bg={C.ink} size={56} />
      <Selo t="eletricista mede e confirma" d={d("eletricista", t0, t0) - 3} x={180} y={1300} rot={2} bg={VERM} size={58} />
    </>
  );
};

const Resumo: React.FC = () => {
  const t0 = T_RES;
  const p = useSp(d("o", t0 + 0.2, t0) - 2, 10);
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="RESUMINDO" w={800} size={110} d={0} bar /></AbsoluteFill>
      <div style={{ position: "absolute", top: 620, left: 80, right: 80, display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `3px solid ${C.line}`, borderRadius: 36, padding: "40px 36px", opacity: p, transform: `translateX(${(1 - p) * 600}px)` }}>
        <div style={{ width: 26, height: 200, borderRadius: 13, background: `repeating-linear-gradient(180deg, ${TERRA} 0 30px, ${AMARELO} 30px 60px)` }} />
        <div style={{ fontFamily: F, fontWeight: 800, fontSize: 60, color: C.ink, lineHeight: 1.15 }}><span style={{ color: TERRA }}>FIO TERRA</span> → um caminho mais fácil que <span style={{ color: C.or }}>você</span></div>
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
const PUNCH = [["pino", 0.2], ["igual", 2], ["protecao", 4], "dr", "hoje", ["transborda", 13], ["terra", 20], ["meio", 25], ["terra", 27.2], ["quadro", 31], ["chao", 34], ["descasca", 37], ["127", 43], ["passa", 46.5], ["dois", 48], ["quase", 52.5], ["desarma", 55.5], ["todos", 61], ["nunca", 67], ["garantem", 72], ["eletricista", 76], ["facil", 81], "salva"].map((x) => (Array.isArray(x) ? tw(x[0] as string, x[1] as number) : tw(x as string)));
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
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.or }} />elétrica residencial · aula 4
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
  [T_TIT, T_RIO, TituloAula, "impacto"],
  [T_RIO, T_TOM, Rio, "whoosh"],
  [T_TOM, T_ATRAS, Tomada, "whoosh"],
  [T_ATRAS, T_QUADRO, Atras, "whoosh"],
  [T_QUADRO, T_HASTE, Quadro, "whoosh"],
  [T_HASTE, T_DEF, Haste, "whoosh"],
  [T_DEF, T_COM, Defeito, "impacto"],
  [T_COM, T_CAM, ComTerra, "whoosh"],
  [T_CAM, T_NBR, Caminhos, "whoosh"],
  [T_NBR, T_NUNCA, Norma, "impacto"],
  [T_NUNCA, T_CUID, Nunca, "impacto"],
  [T_CUID, T_RES, Cuidado, "whoosh"],
  [T_RES, T_CTA, Resumo, "impacto"],
  [T_CTA, T_FIM, Cta, "sucesso"],
];

const POPS = [tw("liga", 2), tw("energia"), tw("fase", 24), tw("neutro", 24.5), tw("meio", 25), tw("verde", 28), tw("barra"), tw("haste"), tw("dois", 48), tw("fio", 50), tw("seu", 52), tw("chuveiro"), tw("maquina", 65), tw("geladeira"), tw("adaptador"), tw("antiga"), tw("segue"), tw("proxima")];
const CLIQUES = [tw("desarma", 55.5)];
const DINGS = [tw("terra", 20), tw("quase", 52.5)];
const IMPACTOS = [tw("protecao", 4), tw("127", 43), tw("nunca", 67), tw("eletricista", 76)];
const BUZZ = [0.1, tw("descasca"), tw("passa", 46.5)];
const TICKS = [tw("linha"), tw("percebe"), tw("garantem")];

export const AULA4_FRAMES = s(T_FIM);

export const EletricaAula4: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [AULA4_FRAMES - 20, AULA4_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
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
      <Audio src={staticFile("voz-eletrica-aula4.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, AULA4_FRAMES - 60, AULA4_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
