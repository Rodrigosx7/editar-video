import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Kin, Wipe } from "./Promo";
import palavras from "./aula6-palavras.json";

// Curso de elétrica residencial, aula 6: circuitos separados (TUG, TUE, um disjuntor por circuito).
// Aparelhos em foto realista (a6-1..6.png, 941x1672, geradas pelo Rodrigo no Gemini); desenho só nos esquemas.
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

const T_RECAP = tw("na", 7.9);
const T_TIT = tw("hoje");
const T_EST = tw("pensa");
const T_QUAD = tw("no", 24);
const T_TUG = tw("tem", 31);
const T_TUE = tw("a", 39.3);
const T_CONTA = tw("agora");
const T_NORMA = tw("por", 60.5);
const T_VANT = tw("a", 72.7);
const T_ETIQ = tw("por", 81.5);
const T_RES = tw("resumindo");
const T_CTA = tw("salva", 94);
const T_FIM = FIM_VOZ + 1.5;

const KEYS = ["banho", "desarma", "apaga", "circuito", "estrada", "pista", "acidente", "separadas", "quadro", "tug", "tue", "celular", "chuveiro", "conta", "grossao", "defeito", "norma", "cozinha", "iluminacao", "vantagem", "acesa", "eletricista", "etiqueta", "resumindo", "segue"];
const EXATAS = ["220", "25", "6", "7", "38", "10"];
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
type FotoProps = { n: number; fx: number; fy: number; z0?: number; z1?: number; dur?: number; children?: React.ReactNode; top?: number; h?: number; filtro?: string };
const Foto: React.FC<FotoProps> = ({ n, fx, fy, z0 = 1, z1 = 1.12, dur = 150, children, top = CY, h = CH, filtro }) => {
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
        <Img src={staticFile(`a6-${n}.png`)} style={{ width: IW, height: IH, filter: filtro }} />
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


// ---------- cenas ----------
// linha de emojis em bolinhas brancas (coordenadas da tela)
const Emojis: React.FC<{ itens: [string, number][]; top: number; size?: number }> = ({ itens, top, size = 120 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", gap: 30, zIndex: 6 }}>
    {itens.map(([e, dd], i) => {
      const p = useSp(dd, 8);
      return <div key={i} style={{ width: size * 1.5, height: size * 1.5, borderRadius: size, background: "#fff", boxShadow: "0 12px 30px rgba(0,0,0,.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size, transform: `scale(${p})` }}>{e}</div>;
    })}
  </div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const dDes = d("desarma", 2, 0), dApa = d("apaga", 4, 0), dCirc = d("circuito", 6.5, 0);
  const pisca = f >= dDes && f < dApa ? (Math.floor((f - dDes) / 3) % 2 === 0 ? "brightness(0.35)" : "brightness(1)") : "brightness(1.05)";
  const flash = interpolate(f - dApa, [0, 10], [0.85, 0], clamp);
  return (
    <>
      <Titulo t={f < dApa ? <>você no <span style={{ color: AGUA }}>banho</span> e…</> : <>a casa <span style={{ color: VERM }}>inteira</span> apaga</>} top={226} size={64} />
      <Sequence durationInFrames={dApa}>
        <Foto n={6} fx={640} fy={880} z0={1.15} z1={1.35} dur={dApa} filtro={pisca}>
          {f < dDes && [...Array(14)].map((_, i) => {
            const tt = ((f * 1.6 + i * 13) % 40) / 40;
            const x = 400 + ((i * 37) % 460);
            return <line key={i} x1={x + tt * 30} y1={950 + tt * 650} x2={x + tt * 30 + 4} y2={990 + tt * 650} stroke={AGUA} strokeWidth={9} strokeLinecap="round" opacity={0.85 * (1 - tt)} />;
          })}
        </Foto>
        <Selo t="⚡ o disjuntor desarma" d={dDes - 2} x={150} y={1200} rot={-3} bg={VERM} size={62} />
      </Sequence>
      <Sequence from={dApa}>
        <Foto n={1} fx={460} fy={760} z0={1.1} z1={1.3} dur={s(T_RECAP) - dApa} />
        <Selo t="tudo num circuito só" d={dCirc - dApa - 3} x={140} y={1200} rot={-3} bg={C.ink} size={62} />
      </Sequence>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: f >= dApa ? flash : 0, zIndex: 9 }} />
    </>
  );
};

const Recap: React.FC = () => {
  const t0 = T_RECAP;
  const L: [string, string, number, string][] = [["disjuntor", C.ink, d("disjuntor", t0, t0) - 3, "↑ escolhido pelo"], ["fio", TERRA, d("fio", t0, t0) - 3, "↑ escolhido pela"], ["corrente", C.or, d("corrente", t0, t0) - 3, ""]];
  return (
    <>
      <Titulo t={<>na aula 5: a <span style={{ color: C.or }}>bitola</span></>} />
      <div style={{ position: "absolute", top: 440, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        {L.map(([t, cor, dd, seta]) => {
          const p = useSp(dd, 10);
          return (
            <React.Fragment key={t}>
              <div style={{ fontFamily: F, fontWeight: 800, fontSize: 96, color: "#fff", background: cor, padding: "12px 56px", borderRadius: 32, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>{t}</div>
              {seta && <div style={{ fontFamily: F, fontWeight: 800, fontSize: 46, color: C.mute, opacity: p }}>{seta}</div>}
            </React.Fragment>
          );
        })}
      </div>
    </>
  );
};

const TituloAula: React.FC = () => (
  <>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, gap: 10 }}>
      <Kin t="AULA" w={800} size={170} d={0} />
      <Kin t="6" w={800} size={260} d={4} bar />
    </AbsoluteFill>
    <Selo t="a casa dividida" d={d("dividida", T_TIT, T_TIT) - 3} x={150} y={1000} rot={-3} bg={C.ink} size={58} />
    <Selo t="em circuitos" d={d("circuitos", T_TIT, T_TIT) - 3} x={450} y={1120} rot={3} bg={C.or} size={58} />
  </>
);

// analogia: estrada de uma pista x pistas separadas
const Veiculo: React.FC<{ e: string; x: number; y: number; size?: number }> = ({ e, x, y, size = 120 }) => <text x={x} y={y} fontSize={size} textAnchor="middle">{e}</text>;
const Estrada: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_EST;
  const dAc = d("acidente", t0, t0), dSep = d("pistas", t0, t0);
  const fp = Math.min(f, dAc);
  const pos = (base: number, vel: number, ff: number) => 1180 - ((base + vel * ff) % 1300);
  const pBoom = useSp(dAc - 1, 7);
  const sep = f >= dSep - 2;
  const pSep = useSp(dSep - 2, 12);
  const faixa = (y: number, h: number) => (
    <g>
      <rect x={0} y={y} width={1080} height={h} fill="#4A4A4E" />
      <line x1={0} y1={y + h / 2} x2={1080} y2={y + h / 2} stroke="#fff" strokeWidth={8} strokeDasharray="50 40" strokeDashoffset={sep ? f * 6 : 0} opacity={0.7} />
    </g>
  );
  return (
    <>
      <Titulo t={sep ? <>pistas <span style={{ color: TERRA }}>separadas</span></> : <>uma <span style={{ color: C.or }}>pista só</span> pra todo mundo</>} />
      <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 360 }}>
        {!sep && (
          <g>
            <rect x={0} y={250} width={1080} height={300} fill="#7DBB6A" opacity={0.35} />
            {faixa(280, 240)}
            <Veiculo e="🚗" x={pos(0, 9, fp)} y={440} />
            <Veiculo e="🏍️" x={pos(430, 9, fp)} y={440} />
            <Veiculo e="🚚" x={pos(860, 9, fp)} y={450} size={140} />
            <g transform={`translate(540 400) scale(${pBoom})`}><text fontSize={230} textAnchor="middle" y={80}>💥</text></g>
          </g>
        )}
        {sep && (
          <g opacity={pSep}>
            {[60, 330, 600].map((y, i) => (
              <g key={i}>
                <rect x={0} y={y - 20} width={1080} height={220} fill="#7DBB6A" opacity={0.3} />
                {faixa(y, 180)}
              </g>
            ))}
            <Veiculo e="🚗" x={620} y={190} />
            <text x={420} y={210} fontSize={160} textAnchor="middle">💥</text>
            <Veiculo e="🏍️" x={pos(800, 11, f)} y={460} />
            <Veiculo e="🚚" x={pos(1280, 9, f)} y={735} size={140} />
          </g>
        )}
      </svg>
      <Sequence durationInFrames={dSep - 2}><Selo t="um acidente: para tudo" d={d("tudo", t0, t0) - 3} x={150} y={1200} rot={-2} bg={VERM} size={58} /></Sequence>
      <Selo t="o resto continua ✓" d={d("resto", t0, t0) - 3} x={300} y={1210} rot={2} bg={TERRA} size={58} />
    </>
  );
};

// quadro: cada disjuntor é uma pista
const Quadro: React.FC = () => {
  const t0 = T_QUAD;
  const dEle = d("ele", t0, t0), dPista = d("pista", t0, t0);
  const XS = [255, 345, 433, 522, 611, 699];
  return (
    <>
      <Titulo t={<>no quadro: cada disjuntor é uma <span style={{ color: C.or }}>pista</span></>} size={54} />
      <Sequence durationInFrames={dEle}>
        <Foto n={2} fx={477} fy={900} z0={1.25} z1={1.4} dur={dEle}>
          {XS.map((x, i) => <Tag key={i} x={x} y={700} t={`${i + 1}`} d={dPista - 8 + i * 3} bg={[AMARELO, AGUA, VERM, TERRA, C.or, C.ink][i]} size={48} />)}
        </Foto>
      </Sequence>
      <Sequence from={dEle}>
        <Esquema t0={t0 + dEle / 30} />
      </Sequence>
      <Selo t="1 disjuntor = 1 circuito" d={d("circuito", t0, t0) - 3} x={170} y={1250} rot={-2} bg={C.ink} size={58} />
    </>
  );
};

const Esquema: React.FC<{ t0: number }> = ({ t0 }) => {
  const f = useCurrentFrame();
  const dFio = d("fio", t0, t0), dPon = d("pontos", t0, t0);
  const ent = useSp(0, 12);
  const circ: [number, string, string, number[], string][] = [
    [250, AMARELO, "💡", [160, 340], "luz"],
    [540, AGUA, "🔌", [460, 620], "tomadas"],
    [830, VERM, "🚿", [830], "chuveiro"],
  ];
  const desenha = interpolate(f, [dFio - 6, dFio + 14], [1, 0], clamp);
  const dash = (f * 6) % 60;
  return (
    <svg width="1080" height="900" viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 360, opacity: ent }}>
      <rect x="110" y="20" width="860" height="250" rx="30" fill="#fff" stroke={C.ink} strokeWidth="8" />
      {circ.map(([x, cor, e, pts, nome], i) => {
        const caminho = pts.length === 1 ? `M${x} 230 L${x} 600` : `M${x} 230 L${x} 520 M${pts[0]} 520 L${pts[1]} 520 M${pts[0]} 520 L${pts[0]} 600 M${pts[1]} 520 L${pts[1]} 600`;
        return (
          <g key={i}>
            <rect x={x - 55} y={60} width={110} height={170} rx={16} fill="#F2F2EE" stroke={C.ink} strokeWidth="6" />
            <rect x={x - 25} y={100} width={50} height={60} rx={8} fill={C.ink} />
            <path d={caminho} fill="none" stroke={cor} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={desenha} />
            <path d={caminho} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeDasharray="12 48" strokeDashoffset={-dash} opacity={1 - desenha} />
            {pts.map((px, j) => {
              const p = useSp(dPon - 2 + i * 4 + j * 2, 8);
              return <text key={j} x={px} y={700} fontSize={110} textAnchor="middle" transform={`translate(${px} 660) scale(${p}) translate(${-px} -660)`}>{e}</text>;
            })}
            <text x={pts.length === 1 ? x : (pts[0] + pts[1]) / 2} y={800} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={48} fill={C.ink} opacity={useSp(dPon + 6, 10)}>{nome}</text>
          </g>
        );
      })}
    </svg>
  );
};

const Tug: React.FC = () => {
  const t0 = T_TUG;
  return (
    <>
      <Titulo t={<>2 tipos de <span style={{ color: C.or }}>tomada</span></>} />
      <Foto n={3} fx={540} fy={560} z0={1.0} z1={1.15} dur={s(T_TUE - T_TUG)}>
        <Tag x={540} y={170} t="TUG · uso geral" d={d("tug", t0, t0) - 3} bg={C.or} size={60} />
      </Foto>
      <Emojis itens={[["📱", d("celular", t0, t0) - 2], ["📺", d("tv", t0, t0) - 2], ["🌀", d("ventilador", t0, t0) - 2]]} top={1150} size={100} />
    </>
  );
};

const Tue: React.FC = () => {
  const t0 = T_TUE;
  return (
    <>
      <Titulo t={<>TUE: uso <span style={{ color: VERM }}>específico</span></>} />
      <Foto n={6} fx={620} fy={760} z0={1.05} z1={1.2} dur={s(T_CONTA - T_TUE)}>
      </Foto>
      <Selo t="1 aparelho só" d={d("so", t0, t0) - 3} x={300} y={370} rot={-3} bg={VERM} size={70} />
      <Emojis itens={[["🚿", d("chuveiro", t0, t0) - 2], ["❄️", d("ar", t0, t0) - 2], ["♨️", d("forno", t0, t0) - 2]]} top={1150} size={100} />
    </>
  );
};

const Conta: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_CONTA;
  const dNum = d("num", t0, t0), dDef = d("defeito", t0, t0);
  const linhas: [string, string, number][] = [["🚿 chuveiro", "25 A", d("chuveiro", t0, t0) - 2], ["micro-ondas", "6 A", d("micro", t0, t0) - 2], ["air fryer", "7 A", d("air", t0, t0) - 2]];
  const p38 = useSp(d("38", t0, t0) - 2, 7);
  const escuro = interpolate(f, [dDef - 2, dDef + 6], [0, 0.72], clamp);
  return (
    <>
      <Titulo t={<>faz a conta, em <span style={{ color: C.or }}>220 V</span></>} />
      <Foto n={4} fx={530} fy={880} z0={1.05} z1={1.2} dur={s(T_NORMA - T_CONTA)} h={600}>
        <Tag x={230} y={760} t="6 A" d={d("6", t0, t0) - 2} bg={C.ink} size={60} />
        <Tag x={585} y={740} t="7 A" d={d("7", t0, t0) - 2} bg={C.ink} size={60} />
      </Foto>
      <div style={{ position: "absolute", left: 70, top: 330, width: 940, height: 600, borderRadius: 46, background: "#000", opacity: escuro, zIndex: 3 }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 960, background: "#fff", border: `4px solid ${C.line}`, borderRadius: 36, padding: "20px 44px", fontFamily: F, fontWeight: 800, zIndex: 5 }}>
        {linhas.map(([a, b, dd]) => {
          const p = useSp(dd, 9);
          return (
            <div key={a} style={{ display: "flex", justifyContent: "space-between", fontSize: 60, color: C.ink, opacity: p, transform: `translateX(${(1 - p) * 80}px)`, lineHeight: 1.35 }}>
              <span>{a}</span><span>{b}</span>
            </div>
          );
        })}
        <div style={{ borderTop: `5px solid ${C.ink}`, marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 64, color: C.ink, opacity: f >= dNum - 3 ? 1 : 0 }}>
          <span>1 circuito só</span>
          <span style={{ display: "inline-block", color: "#fff", background: VERM, borderRadius: 18, padding: "0 20px", transform: `scale(${p38})` }}>38 A</span>
        </div>
      </div>
      <Selo t="fio grossão" d={d("grossao", t0, t0) - 3} x={120} y={640} rot={-4} bg={C.ink} size={66} />
      <Selo t="💡 apaga a casa toda" d={dDef - 1} x={300} y={780} rot={3} bg={VERM} size={62} />
    </>
  );
};

const Norma: React.FC = () => {
  const t0 = T_NORMA;
  const R: [string, React.ReactNode, string, number][] = [
    ["⚡", <>aparelho de <b style={{ color: C.or }}>mais de 10 A</b>: circuito só dele</>, C.or, d("aparelho", t0, t0) - 3],
    ["🍳", <>tomadas da <b style={{ color: AGUA }}>cozinha</b> e da área de serviço: circuito próprio</>, AGUA, d("cozinha", t0, t0) - 3],
    ["💡", <><b style={{ color: AMARELO }}>luz</b> separada das tomadas (de regra)</>, AMARELO, d("iluminacao", t0, t0) - 3],
  ];
  return (
    <>
      <Titulo t={<>o que a <span style={{ color: C.or }}>norma</span> pede</>} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 380, display: "flex", flexDirection: "column", gap: 34 }}>
        {R.map(([e, t, cor, dd], i) => {
          const p = useSp(dd, 10);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, background: "#fff", border: `5px solid ${cor}`, borderRadius: 36, padding: "26px 32px", opacity: p, transform: `translateX(${(1 - p) * 500}px)`, boxShadow: "0 14px 34px rgba(0,0,0,.12)" }}>
              <div style={{ fontSize: 96, width: 120, textAlign: "center" }}>{e}</div>
              <div style={{ fontFamily: F, fontWeight: 800, fontSize: 54, color: C.ink, lineHeight: 1.15 }}>{t}</div>
            </div>
          );
        })}
      </div>
      <Selo t="NBR 5410" d={d("norma", t0, t0) - 2} x={680} y={1290} rot={4} bg={C.ink} size={44} />
    </>
  );
};

const Vantagem: React.FC = () => {
  const t0 = T_VANT;
  return (
    <>
      <Titulo t={<>a <span style={{ color: TERRA }}>vantagem</span></>} />
      <Foto n={5} fx={470} fy={830} z0={1.1} z1={1.3} dur={s(T_ETIQ - T_VANT)}>
        <Anel x={470} y={890} r={120} d={d("desarma", t0, t0) - 2} cor={VERM} />
        <Tag x={470} y={560} t="só ele para" d={d("so", t0, t0) - 3} bg={VERM} size={60} />
      </Foto>
      <Selo t="🚿 chuveiro desligou" d={d("desliga", t0, t0) - 3} x={110} y={1130} rot={-3} bg={VERM} size={58} />
      <Selo t="💡 a luz continua acesa" d={d("acesa", t0, t0) - 4} x={230} y={1260} rot={2} bg={TERRA} size={58} />
    </>
  );
};

const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = T_ETIQ;
  const dEt = d("etiqueta", t0, t0);
  const XS = [255, 345, 433, 522, 611, 699];
  const NOMES = ["LUZ", "TUG", "COZ", "A.S.", "CHUV", "AR"];
  return (
    <>
      <Titulo t={<>cada disjuntor com <span style={{ color: C.or }}>etiqueta</span></>} />
      <Foto n={2} fx={477} fy={1000} z0={1.3} z1={1.45} dur={s(T_RES - T_ETIQ)}>
        <Anel x={477} y={1122} r={250} d={dEt - 6} cor={C.or} tracejado />
        {XS.map((x, i) => {
          const p = interpolate(f, [dEt + i * 4, dEt + i * 4 + 6], [0, 1], clamp);
          return (
            <g key={i} opacity={p} transform={`translate(${x} 1122) scale(${0.6 + 0.4 * p})`}>
              <rect x={-41} y={-21} width={82} height={42} rx={6} fill="#fff" />
              <text y={11} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={NOMES[i].length > 3 ? 24 : 30} fill={C.ink}>{NOMES[i]}</text>
            </g>
          );
        })}
      </Foto>
      <Selo t="🧰 pede pro eletricista" d={d("pede", t0, t0) - 3} x={170} y={1250} rot={-2} bg={C.ink} size={58} />
    </>
  );
};

const Resumo: React.FC = () => {
  const t0 = T_RES;
  const L: [React.ReactNode, string, number][] = [
    [<>aparelho forte →<br />circuito só dele</>, C.or, d("aparelho", t0, t0) - 3],
    [<>cada circuito →<br />seu disjuntor</>, C.ink, d("cada", t0, t0) - 3],
  ];
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}><Kin t="RESUMINDO" w={800} size={110} d={0} bar /></AbsoluteFill>
      <div style={{ position: "absolute", top: 600, left: 80, right: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        {L.map(([t, cor, dd], i) => {
          const p = useSp(dd, 10);
          return <div key={i} style={{ fontFamily: F, fontWeight: 800, fontSize: 70, color: "#fff", background: cor, padding: "18px 48px", borderRadius: 30, textAlign: "center", lineHeight: 1.15, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>{t}</div>;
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
const PUNCH = [["desarma", 2], ["apaga", 4], "hoje", ["acidente", 19], ["separadas", 21], ["pista", 25.5], "tug", "tue", ["25", 48], "38", "grossao", "defeito", ["dez", 64], "iluminacao", ["desarma", 74], "acesa", "etiqueta", "resumindo", "salva"].map((x) => (Array.isArray(x) ? tw(x[0] as string, x[1] as number) : tw(x as string)));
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
        <div style={{ width: 16, height: 16, borderRadius: 8, background: C.or }} />elétrica residencial · aula 6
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
  [T_TIT, T_EST, TituloAula, "impacto"],
  [T_EST, T_QUAD, Estrada, "whoosh"],
  [T_QUAD, T_TUG, Quadro, "whoosh"],
  [T_TUG, T_TUE, Tug, "whoosh"],
  [T_TUE, T_CONTA, Tue, "whoosh"],
  [T_CONTA, T_NORMA, Conta, "impacto"],
  [T_NORMA, T_VANT, Norma, "whoosh"],
  [T_VANT, T_ETIQ, Vantagem, "whoosh"],
  [T_ETIQ, T_RES, Etiqueta, "whoosh"],
  [T_RES, T_CTA, Resumo, "impacto"],
  [T_CTA, T_FIM, Cta, "sucesso"],
];

const POPS = [tw("circuito", 6.5), tw("disjuntor", 8.5), tw("fio", 10), tw("corrente", 11), tw("tudo", 20.5), tw("resto"), tw("pontos"), tw("celular"), tw("tv"), tw("ventilador"), tw("so", 41.5), tw("chuveiro", 42), tw("ar", 43), tw("forno"), tw("6"), tw("7"), tw("cozinha"), tw("acesa"), tw("pede", 87), tw("aparelho", 90), tw("cada", 93), tw("segue"), tw("proxima")];
const CLIQUES = [tw("desarma", 2), tw("desarma", 74)];
const DINGS = [tw("circuito", 27), tw("tug"), tw("tue"), tw("dez"), tw("etiqueta")];
const IMPACTOS = [tw("apaga", 4), tw("acidente"), tw("38"), tw("defeito")];
const BUZZ = [tw("desarma", 2) + 0.1, tw("grossao")];
const TICKS = [tw("220"), tw("25", 48)];

export const AULA6_FRAMES = s(T_FIM);

export const EletricaAula6: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [AULA6_FRAMES - 20, AULA6_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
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
      <Audio src={staticFile("voz-eletrica-aula6.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, AULA6_FRAMES - 60, AULA6_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};
