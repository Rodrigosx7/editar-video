import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./aula3-palavras.json";

// Curso de elétrica residencial, aula 3: DR de 30 mA. Gancho: o disjuntor não te salva de choque.
// Método: retoma a aula 2, conta do disjuntor com números, analogia da mangueira, DR aberto por dentro (toroide), teste no botão T.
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
const AMARELO = "#FFC21A";
const VERDE = "#1FB86A";
const VERM = "#E8322B";
const AGUA = "#3FA9F5";

const T_DR = tw("quem", 3);
const T_AULA = tw("aula", 7);
const T_RECAP = tw("na", 11);
const T_DISJ = tw("um", 17.5);
const T_FIO = tw("pro", 25);
const T_MANG = tw("pensa");
const T_CONTA = tw("o", 38.8);
const T_DENTRO = tw("por", 41.6);
const T_FUGA = tw("se", 48.8);
const T_REGUA = tw("passou");
const T_DISPARA = tw("o", 60);
const T_NBR = tw("a", 63.5);
const T_TESTE = tw("pra", 70);
const T_ELET = tw("nao", 77.5);
const T_RES = tw("resumindo");
const T_CTA = tw("salva", 86.5);
const T_FIM = FIM_VOZ + 1.5;

const KEYS = ["disjuntor", "choque", "salva", "corrente", "cinquenta", "coracao", "vinte", "mil", "cento", "nada", "fio", "voce", "mangueira", "vazamento", "fase", "neutro", "anel", "anula", "quieto", "corpo", "chao", "fecha", "trinta", "diferenca", "desliga", "fracoes", "banheiro", "cozinha", "servico", "externas", "desarmar", "eletricista", "segue"];
const EXATAS = ["dr", "t", "3", "2", "5410"];
const d = (w: string, depois: number, t0: number) => s(tw(w, depois) - t0);

// ---------- peças ----------
const Selo: React.FC<{ t: React.ReactNode; d: number; x: number; y: number; bg?: string; cor?: string; rot?: number; size?: number }> = ({ t, d: dd, x, y, bg = C.or, cor = "#fff", rot = -4, size = 44 }) => {
  const p = useSp(dd, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, background: bg, color: cor, fontFamily: F, fontWeight: 800, fontSize: size, padding: "14px 28px", borderRadius: 22, transform: `scale(${p}) rotate(${rot}deg)`, boxShadow: "0 12px 30px rgba(0,0,0,.18)", whiteSpace: "nowrap", zIndex: 6 }}>{t}</div>
  );
};

// disjuntor (1 módulo): alavanca em cima = ligado
const Disjuntor: React.FC<{ x: number; y: number; w: number; desl?: number; rotulo?: string }> = ({ x, y, w, desl = 0, rotulo = "20 A" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 1.9, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: w * 0.1, boxShadow: "0 20px 40px rgba(0,0,0,.12)" }}>
    <div style={{ position: "absolute", top: w * 0.12, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: w * 0.22, color: C.ink }}>{rotulo}</div>
    <div style={{ position: "absolute", left: w * 0.3, width: w * 0.4, top: w * 0.55, height: w * 0.85, background: "#3A3A3A", borderRadius: w * 0.06 }}>
      <div style={{ position: "absolute", left: w * 0.04, right: w * 0.04, height: w * 0.36, top: w * (0.04 + 0.41 * desl), background: desl > 0.5 ? VERM : VERDE, borderRadius: w * 0.05 }} />
    </div>
    <div style={{ position: "absolute", bottom: w * 0.12, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: w * 0.15, color: desl > 0.5 ? VERM : VERDE }}>{desl > 0.5 ? "DESLIGADO" : "LIGADO"}</div>
  </div>
);

// DR (2 módulos): alavanca + botão T
const DR: React.FC<{ x: number; y: number; w: number; desl?: number; aperto?: number; brilhoT?: number }> = ({ x, y, w, desl = 0, aperto = 0, brilhoT = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.95, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: w * 0.06, boxShadow: "0 20px 40px rgba(0,0,0,.14)" }}>
    <div style={{ position: "absolute", top: w * 0.05, left: w * 0.07, fontFamily: F, fontWeight: 800, fontSize: w * 0.13, color: C.ink }}>DR</div>
    <div style={{ position: "absolute", top: w * 0.09, right: w * 0.07, fontFamily: F, fontWeight: 700, fontSize: w * 0.065, color: C.mute }}>30 mA</div>
    <div style={{ position: "absolute", left: w * 0.12, width: w * 0.3, top: w * 0.3, height: w * 0.5, background: "#3A3A3A", borderRadius: w * 0.04 }}>
      <div style={{ position: "absolute", left: w * 0.025, right: w * 0.025, height: w * 0.21, top: w * (0.025 + 0.24 * desl), background: desl > 0.5 ? VERM : VERDE, borderRadius: w * 0.03 }} />
    </div>
    <div style={{ position: "absolute", left: w * 0.55, top: w * 0.38, width: w * 0.3, height: w * 0.3, borderRadius: w * 0.05, background: C.or, border: `5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontWeight: 800, fontSize: w * 0.18, color: "#fff", transform: `scale(${1 - 0.15 * aperto})`, boxShadow: `0 0 ${40 * brilhoT}px ${18 * brilhoT}px rgba(255,90,31,.55)` }}>T</div>
    <div style={{ position: "absolute", bottom: w * 0.05, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: w * 0.07, color: desl > 0.5 ? VERM : VERDE }}>{desl > 0.5 ? "DESARMADO" : "LIGADO"}</div>
  </div>
);

const Raio: React.FC<{ op: number; x: number; y: number; sc?: number }> = ({ op, x, y, sc = 1 }) => (
  <svg width={300 * sc} height={700 * sc} viewBox="0 0 300 700" style={{ position: "absolute", left: x, top: y, opacity: op, zIndex: 5 }}>
    <polygon points="170,0 60,330 150,330 70,700 260,270 160,270 240,0" fill={AMARELO} stroke={C.ink} strokeWidth="10" strokeLinejoin="round" />
  </svg>
);

const Coracao: React.FC<{ x: number; y: number; size: number; cor?: string; bate?: number }> = ({ x, y, size, cor = VERM, bate = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: x, top: y, transform: `scale(${bate})` }}>
    <path d="M50 88 C10 60 0 38 14 22 C28 6 46 14 50 28 C54 14 72 6 86 22 C100 38 90 60 50 88 Z" fill={cor} stroke={C.ink} strokeWidth="5" />
  </svg>
);

// régua de mA (0 a 60)
const Regua: React.FC<{ alvo: number; t0f: number; dur?: number; linha30?: number; linha50?: number }> = ({ alvo, t0f, dur = 20, linha30 = 0, linha50 = 1 }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [t0f, t0f + dur], [0, alvo], { ...clamp, easing: Easing.out(Easing.cubic) });
  const top = 470, h = 900, yv = (m: number) => top + h - (m / 60) * h;
  return (
    <>
      <div style={{ position: "absolute", left: 200, top, width: 70, height: h, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 35, overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: (v / 60) * h, background: v > 50 ? VERM : v > 30 ? AMARELO : C.or }} />
      </div>
      {[0, 10, 20, 30, 40, 50, 60].map((m) => (
        <div key={m} style={{ position: "absolute", left: 100, top: yv(m) - 22, width: 80, textAlign: "right", fontFamily: F, fontWeight: 700, fontSize: 34, color: C.mute }}>{m}</div>
      ))}
      <div style={{ position: "absolute", left: 110, top: top - 90, fontFamily: F, fontWeight: 800, fontSize: 48, color: C.ink }}>mA</div>
      <div style={{ position: "absolute", left: 290, top: yv(50) - 4, width: 560 * linha50, height: 8, background: VERM, borderRadius: 4 }} />
      <div style={{ position: "absolute", left: 320, top: yv(50) - 80, opacity: linha50, display: "flex", alignItems: "center", gap: 14, fontFamily: F, fontWeight: 800, fontSize: 44, color: VERM }}>50 mA: risco ao coração</div>
      <Coracao x={860} y={yv(50) - 60} size={120} bate={1 + Math.sin(f / 4) * 0.06 * linha50} cor={linha50 > 0.5 ? VERM : "#ddd"} />
      <div style={{ position: "absolute", left: 290, top: yv(30) - 4, width: 560 * linha30, height: 8, background: C.or, borderRadius: 4 }} />
      <div style={{ position: "absolute", left: 320, top: yv(30) + 14, opacity: linha30, fontFamily: F, fontWeight: 800, fontSize: 44, color: C.or }}>30 mA: o DR desliga</div>
      <div style={{ position: "absolute", left: 290, top: yv(v) - 30, fontFamily: F, fontWeight: 800, fontSize: 52, color: C.ink, background: "#fff", padding: "2px 14px", borderRadius: 14, border: `3px solid ${C.line}` }}>◀ {Math.round(v)}</div>
    </>
  );
};

// DR por dentro: anel (toroide) com fase e neutro passando
type TorProps = { campos: number; anula: number; fuga: number; alarme: number; desl: number; volta: string; ida?: string };
const Toroide: React.FC<TorProps> = ({ campos, anula, fuga, alarme, desl, volta, ida = "5,000 A" }) => {
  const f = useCurrentFrame();
  const cx = 540, cy = 470, rx = 270, ry = 105;
  const anelCor = alarme > 0.5 ? C.or : "#A7A7A2";
  const glow = alarme * (0.6 + 0.4 * Math.sin(f / 3));
  const dash = (f * 4) % 60;
  return (
    <svg width="1080" height="1060" viewBox="0 0 1080 1060" style={{ position: "absolute", left: 0, top: 330 }}>
      {/* brilho do alarme */}
      <ellipse cx={cx} cy={cy} rx={rx + 60} ry={ry + 50} fill={C.or} opacity={0.25 * glow} />
      {/* metade de trás do anel */}
      <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`} fill="none" stroke={anelCor} strokeWidth="64" />
      <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`} fill="none" stroke={C.ink} strokeWidth="6" opacity="0.4" />
      {/* fios passando pelo meio */}
      <line x1="470" y1="70" x2="470" y2="880" stroke={C.ink} strokeWidth="30" strokeLinecap="round" />
      <line x1="470" y1="70" x2="470" y2="880" stroke={FASE} strokeWidth="20" strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={-dash} />
      <line x1="610" y1="70" x2="610" y2="880" stroke={C.ink} strokeWidth="30" strokeLinecap="round" />
      <line x1="610" y1="70" x2="610" y2="880" stroke={NEU} strokeWidth="20" strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={dash} opacity={1 - 0.45 * fuga} />
      <polygon points="440,930 500,930 470,980" fill={FASE} stroke={C.ink} strokeWidth="5" />
      <polygon points="580,40 640,40 610,-8" fill={NEU} stroke={C.ink} strokeWidth="5" transform="translate(0 20)" />
      {/* metade da frente do anel */}
      <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`} fill="none" stroke={anelCor} strokeWidth="64" />
      <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`} fill="none" stroke={C.ink} strokeWidth="6" opacity="0.4" />
      {/* bobina sensora no anel */}
      {Array.from({ length: 6 }).map((_, i) => (
        <ellipse key={i} cx={cx + 150 + i * 16} cy={cy + 88 - i * 6} rx="9" ry="40" fill="none" stroke={alarme > 0.5 ? AMARELO : "#6B6B66"} strokeWidth="7" />
      ))}
      <path d={`M${cx + 250} ${cy + 80} C 900 640, 900 700, 880 760`} fill="none" stroke={alarme > 0.5 ? C.or : "#6B6B66"} strokeWidth="8" strokeDasharray={alarme > 0.5 ? "20 12" : "0"} strokeDashoffset={-dash} />
      {/* disparador */}
      <rect x="760" y="760" width="250" height="150" rx="20" fill="#fff" stroke={C.ink} strokeWidth="6" />
      <text x="885" y="810" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="30" fill={C.ink}>disparador</text>
      <rect x="845" y="830" width="80" height="60" rx="10" fill="#3A3A3A" />
      <rect x="851" y={836 + 24 * desl} width="68" height="24" rx="6" fill={desl > 0.5 ? VERM : VERDE} />
      {/* campos: setas em volta do anel, sentidos opostos */}
      <g opacity={campos * (1 - anula)}>
        <path d={`M${cx - rx - 70} ${cy - 30} A${rx + 70} ${ry + 70} 0 0 1 ${cx - 40} ${cy - ry - 70}`} fill="none" stroke={FASE} strokeWidth="14" strokeLinecap="round" />
        <polygon points={`${cx - 40},${cy - ry - 96} ${cx + 4},${cy - ry - 70} ${cx - 40},${cy - ry - 44}`} fill={FASE} />
        <path d={`M${cx + rx + 70} ${cy - 30} A${rx + 70} ${ry + 70} 0 0 0 ${cx + 40} ${cy - ry - 70}`} fill="none" stroke={NEU} strokeWidth="14" strokeLinecap="round" opacity={1 - 0.7 * fuga} />
        <polygon points={`${cx + 40},${cy - ry - 96} ${cx - 4},${cy - ry - 70} ${cx + 40},${cy - ry - 44}`} fill={NEU} opacity={1 - 0.7 * fuga} />
      </g>
      {/* fuga para o chão */}
      <g opacity={fuga}>
        <path d="M470 700 C 420 760, 300 780, 250 860" fill="none" stroke={FASE} strokeWidth="12" strokeDasharray="22 14" strokeDashoffset={-dash} />
        <line x1="250" y1="860" x2="250" y2="905" stroke={C.ink} strokeWidth="8" />
        <line x1="200" y1="905" x2="300" y2="905" stroke={C.ink} strokeWidth="8" />
        <line x1="216" y1="925" x2="284" y2="925" stroke={C.ink} strokeWidth="8" />
        <line x1="232" y1="945" x2="268" y2="945" stroke={C.ink} strokeWidth="8" />
        <text x="20" y="770" fontFamily={F} fontWeight={800} fontSize="38" fill={FASE}>fuga:</text><text x="20" y="815" fontFamily={F} fontWeight={800} fontSize="38" fill={FASE}>corpo → chão</text>
      </g>
      {/* rótulos */}
      <text x="440" y="200" textAnchor="end" fontFamily={F} fontWeight={800} fontSize="40" fill={FASE}>FASE vai</text>
      <text x="440" y="248" textAnchor="end" fontFamily={F} fontWeight={800} fontSize="40" fill={C.ink}>{ida}</text>
      <text x="640" y="200" fontFamily={F} fontWeight={800} fontSize="40" fill="#1E86D6">NEUTRO volta</text>
      <text x="640" y="248" fontFamily={F} fontWeight={800} fontSize="40" fill={fuga > 0.5 ? VERM : C.ink}>{volta}</text>
    </svg>
  );
};

// ---------- cenas ----------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const flash = (t: number) => { const dt = f - t; return dt >= 0 && dt < 8 ? 1 - dt / 8 : 0; };
  const raio = Math.max(flash(4), flash(16), flash(28), flash(s(tw("choque")) - 2));
  const x = useSp(s(tw("salva")) - 3, 7);
  return (
    <>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 66, color: C.ink }}>o disjuntor da sua casa…</div>
      <Disjuntor x={390} y={440} w={300} />
      <Raio op={raio} x={390} y={400} sc={1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", transform: `scale(${x}) rotate(-8deg)`, zIndex: 7 }}>
        <div style={{ fontFamily: F, fontWeight: 900, fontSize: 420, lineHeight: 1, color: VERM, textShadow: "0 10px 30px rgba(0,0,0,.2)" }}>✕</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", transform: `scale(${x}) rotate(-3deg)`, zIndex: 7 }}>
        <div style={{ background: VERM, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 84, padding: "10px 40px", borderRadius: 26 }}>NÃO TE SALVA</div>
      </div>
    </>
  );
};

const QuemSalva: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_DR;
  const pe = useSp(0, 12);
  const pm = useSp(d("muita", t0, t0) - 2, 10);
  const pisca = Math.sin(f / 4) > 0 ? 1 : 0.35;
  return (
    <>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 70, color: C.ink }}>quem salva é <span style={{ color: C.or }}>esse aqui</span></div>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${(1 - pe) * 900}px) scale(${1 - 0.25 * pm})`, transformOrigin: "540px 500px" }}>
        <div style={{ position: "absolute", left: 540 - 270, top: 480, width: 540, height: 540, borderRadius: 270, background: C.or, opacity: 0.15 }} />
        <DR x={300} y={500} w={480} />
      </div>
      {/* quadro com vaga vazia */}
      <div style={{ position: "absolute", left: 120, right: 120, top: 1000, height: 300, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 30, opacity: pm, transform: `translateY(${(1 - pm) * 200}px)`, display: "flex", alignItems: "center", justifyContent: "space-evenly" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 120, height: 210, background: "#F1F1EC", border: `5px solid ${C.ink}`, borderRadius: 14, display: "flex", justifyContent: "center", alignItems: "center" }}><div style={{ width: 40, height: 70, background: VERDE, borderRadius: 8 }} /></div>
        ))}
        <div style={{ width: 200, height: 210, border: `6px dashed ${VERM}`, borderRadius: 14, opacity: pisca, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: F, fontWeight: 800, fontSize: 80, color: VERM }}>?</div>
      </div>
      <Selo t="muita casa não tem" d={d("tem", t0, t0) - 4} x={300} y={1220} rot={-3} bg={VERM} size={54} />
    </>
  );
};

const Titulo: React.FC = () => (
  <>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, gap: 10 }}>
      <Kin t="AULA" w={800} size={170} d={0} />
      <Kin t="3" w={800} size={260} d={4} bar />
    </AbsoluteFill>
    <Selo t="DR · dispositivo diferencial residual" d={d("dr", T_AULA, T_AULA) - 4} x={70} y={920} rot={-2} bg={C.ink} size={46} />
  </>
);

const Recap: React.FC = () => {
  const t0 = T_RECAP;
  const pc = useSp(d("corrente", t0, t0) - 2, 10);
  return (
    <>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 60, color: C.ink }}>na aula 2: quem machuca é a <span style={{ color: C.or, opacity: pc }}>corrente</span></div>
      <Regua alvo={50} t0f={d("cinquenta", t0, t0) - 6} dur={22} />
    </>
  );
};

const ContaDisj: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_DISJ;
  const dMil = d("mil", t0, t0);
  const n = Math.round(interpolate(f, [dMil - 10, dMil + 18], [0, 20000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const pb = interpolate(f, [dMil, dMil + 20], [0, 1], clamp);
  const dc = d("cento", t0, t0);
  const pc = useSp(dc - 2, 9);
  return (
    <>
      <Disjuntor x={90} y={290} w={190} />
      <div style={{ position: "absolute", left: 340, top: 320, fontFamily: F, fontWeight: 800, fontSize: 120, color: C.ink, letterSpacing: -4 }}>20 A</div>
      <div style={{ position: "absolute", left: 340, top: 460, opacity: f >= dMil - 10 ? 1 : 0, fontFamily: F, fontWeight: 800, fontSize: 90, color: C.or, letterSpacing: -3 }}>= {n.toLocaleString("pt-BR")} mA</div>
      <div style={{ position: "absolute", left: 90, top: 760, fontFamily: F, fontWeight: 800, fontSize: 44, color: C.ink }}>pra desarmar:</div>
      <div style={{ position: "absolute", left: 90, top: 830, width: 900 * pb, height: 110, background: C.or, borderRadius: 18, border: `5px solid ${C.ink}` }} />
      <div style={{ position: "absolute", left: 90, top: 1010, fontFamily: F, fontWeight: 800, fontSize: 44, color: C.ink, opacity: pc }}>choque de mão molhada:</div>
      <div style={{ position: "absolute", left: 90, top: 1080, width: 12, height: 110, background: VERM, borderRadius: 6, transform: `scaleY(${pc})` }} />
      <div style={{ position: "absolute", left: 130, top: 1090, fontFamily: F, fontWeight: 800, fontSize: 80, color: VERM, opacity: pc }}>◀ 127 mA</div>
      <Selo t="só 0,6%" d={dc + 12} x={620} y={1100} rot={4} bg={C.ink} size={56} />
    </>
  );
};

const ProtegeFio: React.FC = () => {
  const t0 = T_FIO;
  const pn = useSp(d("nada", t0, t0) - 3, 9);
  return (
    <>
      <Disjuntor x={390} y={300} w={300} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 110, color: C.ink, transform: `scale(${pn})`, letterSpacing: -4 }}>127 mA? <span style={{ color: C.mute }}>nada.</span></div>
      <Selo t="✓ protege o FIO" d={d("fio", t0, t0) - 3} x={130} y={1090} rot={-3} bg={VERDE} size={64} />
      <Selo t="✕ não protege VOCÊ" d={d("voce", t0, t0) - 3} x={330} y={1230} rot={3} bg={VERM} size={64} />
    </>
  );
};

const Mangueira: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_MANG;
  const dSaem = d("saem", t0, t0), dCheg = d("chegam", t0, t0), dCerto = d("certo", t0, t0), dNove = d("chegam", 36, t0), dVaz = d("vazamento", t0, t0);
  const furo = f >= dNove;
  const path = "M250 520 C 400 520, 420 760, 560 760 S 760 620, 840 700";
  const ps = useSp(dSaem - 3, 10), pch = useSp(dCheg - 3, 10);
  const chega = furo ? "9 L" : "10 L";
  return (
    <>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 68, color: C.ink }}>pensa numa <span style={{ color: AGUA }}>mangueira</span></div>
      <svg width="1080" height="1000" viewBox="0 0 1080 1000" style={{ position: "absolute", left: 0, top: 300 }}>
        {/* torneira */}
        <rect x="90" y="440" width="170" height="70" rx="16" fill="#B9B9B4" stroke={C.ink} strokeWidth="6" />
        <rect x="140" y="400" width="60" height="50" rx="10" fill="#B9B9B4" stroke={C.ink} strokeWidth="6" />
        <path d={path} fill="none" stroke={C.ink} strokeWidth="40" strokeLinecap="round" />
        <path d={path} fill="none" stroke={VERDE} strokeWidth="28" strokeLinecap="round" />
        <path d={path} fill="none" stroke={AGUA} strokeWidth="12" strokeLinecap="round" strokeDasharray="20 30" strokeDashoffset={-f * 4} />
        {/* balde */}
        <polygon points="780,720 960,720 935,940 805,940" fill="#fff" stroke={C.ink} strokeWidth="7" />
        <polygon points={`${810 - 0},${940 - 0} ${930},940 ${942 - 30 * 0},${940 - 160 * Math.min(1, (f - dSaem) / 60)} ${798},${940 - 160 * Math.min(1, (f - dSaem) / 60)}`} fill={AGUA} opacity={f > dSaem ? 0.8 : 0} />
        {/* furo e vazamento */}
        {furo && [0, 1, 2].map((i) => {
          const k = ((f - dNove) / 18 + i / 3) % 1;
          return <path key={i} d={`M560 ${790 + k * 160} q-14 26 0 34 q14 -8 0 -34 Z`} fill={AGUA} stroke={C.ink} strokeWidth="3" opacity={1 - k} />;
        })}
        {furo && <circle cx="560" cy="775" r="12" fill={C.ink} />}
      </svg>
      <div style={{ position: "absolute", left: 70, top: 560, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 24, padding: "14px 24px", fontFamily: F, fontWeight: 800, fontSize: 54, color: C.ink, transform: `scale(${ps})` }}>sai: 10 L</div>
      <div style={{ position: "absolute", right: 60, top: 560, background: "#fff", border: `4px solid ${furo ? VERM : C.line}`, borderRadius: 24, padding: "14px 24px", fontFamily: F, fontWeight: 800, fontSize: 54, color: furo ? VERM : C.ink, transform: `scale(${pch})` }}>chega: {chega}</div>
      {!furo && <Selo t="✓ tudo certo" d={dCerto - 3} x={340} y={1270} rot={-3} bg={VERDE} size={56} cor="#fff" />}
      {f >= dVaz - 3 && <Selo t="vazamento!" d={dVaz - 3} x={420} y={1280} rot={3} bg={VERM} size={64} />}
    </>
  );
};

const Conta: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_CONTA;
  const pf = useSp(2, 10), pn = useSp(12, 10);
  const dash = (f * 5) % 60;
  return (
    <>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink }}>o <span style={{ color: C.or }}>DR</span> faz essa conta</div>
      <svg width="1080" height="700" viewBox="0 0 1080 700" style={{ position: "absolute", left: 0, top: 430 }}>
        <rect x="60" y="120" width="230" height="400" rx="24" fill="#fff" stroke={C.ink} strokeWidth="7" />
        <text x="175" y="340" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="80" fill={C.ink}>DR</text>
        <rect x="790" y="120" width="230" height="400" rx="24" fill="#fff" stroke={C.ink} strokeWidth="7" />
        <text x="905" y="330" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="40" fill={C.ink}>aparelho</text>
        <g opacity={pf}>
          <line x1="290" y1="220" x2="790" y2="220" stroke={C.ink} strokeWidth="30" />
          <line x1="290" y1="220" x2="790" y2="220" stroke={FASE} strokeWidth="20" strokeDasharray="34 26" strokeDashoffset={-dash} />
          <text x="540" y="180" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="44" fill={FASE}>FASE → vai 5 A</text>
        </g>
        <g opacity={pn}>
          <line x1="290" y1="420" x2="790" y2="420" stroke={C.ink} strokeWidth="30" />
          <line x1="290" y1="420" x2="790" y2="420" stroke={NEU} strokeWidth="20" strokeDasharray="34 26" strokeDashoffset={dash} />
          <text x="540" y="500" textAnchor="middle" fontFamily={F} fontWeight={800} fontSize="44" fill="#1E86D6">← NEUTRO volta 5 A</text>
        </g>
      </svg>
      <Selo t="vai = volta ✓" d={d("neutro", t0, t0) + 2} x={330} y={1200} rot={-3} bg={VERDE} size={64} />
    </>
  );
};

const Dentro: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_DENTRO;
  const tampa = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const campos = interpolate(f, [d("iguais", t0, t0) - 12, d("iguais", t0, t0)], [0, 1], clamp);
  const anula = interpolate(f, [d("anula", t0, t0), d("anula", t0, t0) + 18], [0, 1], clamp);
  const pq = useSp(d("quieto", t0, t0) - 3, 10);
  return (
    <>
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink }}>por dentro: um <span style={{ color: C.or }}>anel de metal</span></div>
      <Toroide campos={campos} anula={anula} fuga={0} alarme={0} desl={0} volta="5,000 A" />
      <div style={{ position: "absolute", left: 0, top: 0, opacity: 1 - tampa, transform: `translateY(${-tampa * 700}px)` }}><DR x={300} y={520} w={480} /></div>
      {anula > 0.3 && <Selo t="uma anula a outra = 0" d={d("anula", t0, t0) + 6} x={250} y={1290} rot={-2} bg={C.ink} size={52} />}
      <div style={{ position: "absolute", left: 640, top: 960, fontFamily: F, fontWeight: 800, fontSize: 46, color: C.mute, opacity: pq }}>anel quieto</div>
    </>
  );
};

const Fuga: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_FUGA;
  const fuga = interpolate(f, [d("corrente", t0, t0) - 4, d("corrente", t0, t0) + 14], [0, 1], clamp);
  const pc = useSp(d("conta", t0, t0) - 3, 8);
  return (
    <>
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink }}>e se alguém leva <span style={{ color: VERM }}>choque?</span></div>
      <Toroide campos={1} anula={0} fuga={fuga} alarme={0} desl={0} volta={fuga > 0.5 ? "4,960 A" : "5,000 A"} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", justifyContent: "center", transform: `scale(${pc}) rotate(-2deg)`, zIndex: 6 }}>
        <div style={{ background: VERM, color: "#fff", fontFamily: F, fontWeight: 800, fontSize: 60, padding: "12px 34px", borderRadius: 24 }}>a conta não fecha: falta 40 mA</div>
      </div>
    </>
  );
};

const Limite: React.FC = () => {
  const t0 = T_REGUA;
  const l30 = useSp(d("trinta", t0, t0) - 3, 12);
  return (
    <>
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 62, color: C.ink }}>diferença passou de <span style={{ color: C.or }}>30 mA?</span></div>
      <Regua alvo={40} t0f={d("diferenca", t0, t0) - 6} dur={20} linha30={l30} linha50={1} />
    </>
  );
};

const Dispara: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_DISPARA;
  const alarme = f >= d("avisa", t0, t0) - 2 ? 1 : 0;
  const desl = interpolate(f, [d("desliga", t0, t0), d("desliga", t0, t0) + 5], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink }}>o anel <span style={{ color: C.or }}>avisa</span> e o DR <span style={{ color: VERM }}>desliga</span></div>
      <Toroide campos={1} anula={0} fuga={1} alarme={alarme} desl={desl} volta="4,960 A" />
      <Selo t="⏱ frações de segundo" d={d("fracoes", t0, t0) - 3} x={170} y={1260} rot={-3} bg={C.ink} size={58} />
    </>
  );
};

const Icone: React.FC<{ tipo: string }> = ({ tipo }) => (
  <svg width="150" height="150" viewBox="0 0 100 100">
    {tipo === "banheiro" && (<g fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round"><path d="M20 15 H55 V30" /><rect x="40" y="30" width="30" height="10" rx="3" fill="#ddd" />{[45, 55, 65].map((x) => <line key={x} x1={x} y1="52" x2={x - 4} y2="72" stroke={AGUA} />)}</g>)}
    {tipo === "cozinha" && (<g stroke={C.ink} strokeWidth="6" strokeLinecap="round"><rect x="18" y="40" width="64" height="34" rx="8" fill="#ddd" /><line x1="82" y1="50" x2="96" y2="46" />{[35, 50, 65].map((x) => <path key={x} d={`M${x} 32 q-6 -8 0 -16`} fill="none" stroke={C.mute} />)}</g>)}
    {tipo === "servico" && (<g stroke={C.ink} strokeWidth="6"><rect x="22" y="12" width="56" height="76" rx="8" fill="#fff" /><circle cx="50" cy="56" r="18" fill={AGUA} opacity="0.7" /><line x1="30" y1="26" x2="44" y2="26" /></g>)}
    {tipo === "externa" && (<g stroke={C.ink} strokeWidth="6"><circle cx="22" cy="22" r="12" fill={AMARELO} /><rect x="38" y="34" width="50" height="56" rx="10" fill="#fff" /><circle cx="55" cy="58" r="4" fill={C.ink} /><circle cx="71" cy="58" r="4" fill={C.ink} /><circle cx="63" cy="72" r="4" fill={C.ink} /></g>)}
  </svg>
);

const Norma: React.FC = () => {
  const t0 = T_NBR;
  const L: [string, string, number][] = [["banheiro", "banheiro", d("banheiro", t0, t0)], ["cozinha", "cozinha", d("cozinha", t0, t0)], ["servico", "área de serviço", d("area", t0, t0)], ["externa", "tomada externa", d("tomadas", t0, t0)]];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, gap: 6 }}>
        <Kin t="NBR 5410" w={800} size={120} d={0} bar />
        <Kin t="pede DR em:" w={400} size={70} d={d("pede", t0, t0) - 2} />
      </AbsoluteFill>
      {L.map(([tipo, t, dd], i) => {
        const p = useSp(dd - 3, 10);
        return (
          <div key={i} style={{ position: "absolute", left: 90 + (i % 2) * 470, top: 640 + Math.floor(i / 2) * 400, width: 430, height: 360, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 34, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${p})` }}>
            <Icone tipo={tipo} />
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 46, color: C.ink, textAlign: "center" }}>{t}</div>
          </div>
        );
      })}
    </>
  );
};

const Teste: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_TESTE;
  const dT = d("t", t0 + 3, t0), dAp = d("aperta", t0, t0);
  const brilho = f >= dT - 4 && f < dAp ? 0.6 + 0.4 * Math.sin(f / 2.5) : 0;
  const aperto = interpolate(f, [dAp, dAp + 4, dAp + 10], [0, 1, 0], clamp);
  const desl = interpolate(f, [dAp + 8, dAp + 12], [0, 1], clamp);
  const pq = useSp(d("quadro", t0, t0) - 3, 10);
  return (
    <>
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 64, color: C.ink, opacity: pq }}>no quadro, procura o botão <span style={{ color: C.or }}>T</span></div>
      <DR x={240} y={420} w={600} desl={desl} aperto={aperto} brilhoT={brilho} />
      <Selo t="📅 1× por mês" d={d("mes", t0, t0) - 3} x={110} y={1080} rot={-3} bg={C.ink} size={58} />
      <Selo t="✓ desarmou: funciona" d={d("desarmar", t0, t0) - 3} x={380} y={1220} rot={3} bg={VERDE} size={58} />
    </>
  );
};

const Eletricista: React.FC = () => {
  const t0 = T_ELET;
  const L: [string, number][] = [["não tem DR", d("tem", t0, t0)], ["desarma sem parar", d("desarma", t0, t0)]];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="SE…" w={800} size={140} d={0} /></AbsoluteFill>
      {L.map(([t, dd], i) => {
        const p = useSp(dd - 3, 10);
        return (
          <div key={i} style={{ position: "absolute", top: 560 + i * 170, left: 100, right: 100, display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `3px solid ${C.line}`, borderRadius: 34, padding: "24px 30px", opacity: p, transform: `translateX(${(1 - p) * 600}px)` }}>
            <div style={{ fontSize: 60 }}>⚠</div>
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 52, color: C.ink }}>{t}</div>
          </div>
        );
      })}
      <Selo t="✋ não força" d={d("forca", t0, t0) - 3} x={130} y={960} rot={2} bg={C.ink} size={60} />
      <Selo t="chama um eletricista" d={d("eletricista", t0, t0) - 4} x={200} y={1130} rot={-3} bg={VERM} size={70} />
    </>
  );
};

const Resumo: React.FC = () => {
  const t0 = T_RES;
  const L: [string, string, string, number][] = [
    ["DISJUNTOR", "protege o fio", C.ink, d("disjuntor", t0, t0)],
    ["DR", "protege você", C.or, d("dr", t0, t0)],
  ];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="RESUMINDO" w={800} size={110} d={0} bar /></AbsoluteFill>
      {L.map(([n, t, cor, dd], i) => {
        const p = useSp(dd - 2, 10);
        return (
          <div key={i} style={{ position: "absolute", top: 600 + i * 230, left: 90, right: 90, display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `3px solid ${C.line}`, borderRadius: 36, padding: "34px 34px", opacity: p, transform: `translateX(${(1 - p) * 600}px)` }}>
            <div style={{ width: 26, height: 110, borderRadius: 13, background: cor }} />
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 52, color: C.ink, whiteSpace: "nowrap" }}><span style={{ color: cor }}>{n}</span> → {t}</div>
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
const PUNCH = [["nao", 1.3], ["choque", 2], "quem", "dr", ["coracao", 16], "mil", "cento", "nada", ["voce", 29.5], ["nove", 36.5], "vazamento", ["anula", 46], ["fecha", 54], ["trinta", 55.5], ["desliga", 61], ["banheiro", 66], ["desarmar", 76.5], "eletricista", "salva"].map((x) => (Array.isArray(x) ? tw(x[0] as string, x[1] as number) : tw(x as string)));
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
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.or }} />elétrica residencial · aula 3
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
  [0, T_DR, Hook, "impacto"],
  [T_DR, T_AULA, QuemSalva, "whoosh"],
  [T_AULA, T_RECAP, Titulo, "impacto"],
  [T_RECAP, T_DISJ, Recap, "whoosh"],
  [T_DISJ, T_FIO, ContaDisj, "whoosh"],
  [T_FIO, T_MANG, ProtegeFio, "impacto"],
  [T_MANG, T_CONTA, Mangueira, "whoosh"],
  [T_CONTA, T_DENTRO, Conta, "whoosh"],
  [T_DENTRO, T_FUGA, Dentro, "whoosh"],
  [T_FUGA, T_REGUA, Fuga, "whoosh"],
  [T_REGUA, T_DISPARA, Limite, "whoosh"],
  [T_DISPARA, T_NBR, Dispara, "whoosh"],
  [T_NBR, T_TESTE, Norma, "impacto"],
  [T_TESTE, T_ELET, Teste, "whoosh"],
  [T_ELET, T_RES, Eletricista, "impacto"],
  [T_RES, T_CTA, Resumo, "impacto"],
  [T_CTA, T_FIM, Cta, "sucesso"],
];

const POPS = [tw("aparelho"), tw("dr", 9), tw("cinquenta"), tw("cento"), tw("fio"), tw("voce", 29.5), tw("saem"), tw("chegam"), tw("fase", 40), tw("neutro", 40.9), tw("anel"), tw("banheiro"), tw("cozinha"), tw("area", 67), tw("tomadas"), tw("mes"), tw("tem", 77.7), tw("desarma", 79), tw("disjuntor", 83), tw("dr", 85), tw("segue"), tw("proxima")];
const CLIQUES = [tw("desliga", 61), tw("aperta") + 0.27];
const DINGS = [tw("certo"), tw("desarmar")];
const IMPACTOS = [tw("salva"), tw("mil"), tw("nada"), tw("vazamento"), tw("fecha", 54), tw("eletricista")];
const BUZZ = [0.15, tw("choque") - 0.05, tw("corpo"), tw("avisa")];
const TICKS = [tw("muita"), tw("coracao"), tw("anula"), tw("trinta", 55), tw("t", 73.9)];

export const AULA3_FRAMES = s(T_FIM);

export const EletricaAula3: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [AULA3_FRAMES - 20, AULA3_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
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
      <Audio src={staticFile("voz-eletrica-aula3.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, AULA3_FRAMES - 60, AULA3_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
