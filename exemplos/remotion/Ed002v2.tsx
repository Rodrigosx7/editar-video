import "@fontsource-variable/manrope";
import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, Easing,
} from "remotion";
import dados from "../public/ed002/palavras.json";

const MARINHO = "#021F4A", ROYAL = "#023882", ELETRICO = "#0158CF", CEU = "#0297F9", CIANO = "#0CE4FC", CLARO = "#F7FAFC";
const VERMELHO = "#E5484D", VERDE_WA = "#25D366";
const FONTE = "'Manrope Variable', Manrope, sans-serif";
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);

type Palavra = { w: string; s: number; e: number };
const limpa = (w: string) => w.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const PAL = dados.words as Palavra[];
/** tempo (s) da n-ésima ocorrência de uma palavra na fala cortada */
const T = (palavra: string, n = 1) => {
  let c = 0;
  for (const p of PAL) if (limpa(p.w) === palavra && ++c === n) return p.s;
  throw new Error(`palavra não encontrada: ${palavra} #${n}`);
};

const FALA = dados.dur;
const FIM = FALA + 2.6;
export const ED002V2_FRAMES = f(FIM);

// Seções
const S = {
  antes: T("antes") - 0.1,
  depois: T("depois") - 0.1,
  virada: T("na") - 0.1,
  passos: T("1") - 0.15,
  segredo: T("dominio") - 0.35,
  cta: T("quer") - 0.1,
};
const PASSOS = [
  { n: "1", t: "Diagnóstico", sub: "conversa para entender o seu negócio", s: T("1") },
  { n: "2", t: "Proposta", sub: "prazo e valor por escrito, sem letra miúda", s: T("2") },
  { n: "3", t: "Desenvolvimento", sub: "você acompanha cada etapa", s: T("3") },
  { n: "4", t: "Entrega", sub: "acessos no seu nome, equipe treinada", s: T("4") },
];
const DESTAQUES = ["paracatu", "sozinho", "concorrente", "maps", "site", "whatsapp", "impulse", "quatro", "diagnostico", "desenvolvimento", "entrega", "sua", "direct"];

const isSplit = (t: number) => t < S.virada || (t >= S.passos && t < S.segredo);

// ---------- Rosto ----------
const Rosto: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = dados.cuts.findIndex((c: number) => t < c);
  if (idx < 0) idx = dados.cuts.length - 1;
  const inicio = idx === 0 ? 0 : dados.cuts[idx - 1];
  const base = (i: number) => (i % 2 === 0 ? 1.0 : 1.1);
  let alvo = base(idx);
  if (t >= S.virada && t < S.passos) alvo = 1.2;
  if (t >= S.segredo && t < S.cta) alvo = interpolate(t, [S.segredo, S.segredo + 0.5], [1.12, 1.32], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p = interpolate(t - inicio, [0, 0.18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ant = idx === 0 ? alvo : base(idx - 1);
  const escala = t >= S.segredo && t < S.cta ? alvo : ant + (alvo - ant) * p;
  const vid = <OffthreadVideo src={staticFile("ed002/cortado.mp4")} style={{ width: 1080, height: 1920, position: "absolute", transformOrigin: "50% 33%", transform: `scale(${escala})` }} />;
  if (isSplit(t)) {
    return <AbsoluteFill style={{ top: 960, height: 960, overflow: "hidden" }}><div style={{ position: "absolute", top: -200, width: 1080, height: 1920 }}>{vid}</div></AbsoluteFill>;
  }
  const vinheta = t >= S.segredo && t < S.cta ? interpolate(t, [S.segredo, S.segredo + 0.4], [0, 1], { extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {vid}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 35%, rgba(2,15,40,.85) 100%)", opacity: vinheta }} />
    </AbsoluteFill>
  );
};

// ---------- Legenda ----------
const PALS: Palavra[] = PAL.filter((p) => p.w.trim());
const GRUPOS: Palavra[][] = (() => {
  const g: Palavra[][] = []; let cur: Palavra[] = [];
  PALS.forEach((p) => { cur.push(p); if (cur.length >= 3 || /[.,?]$/.test(p.w)) { g.push(cur); cur = []; } });
  if (cur.length) g.push(cur); return g;
})();
const Legenda: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t >= FALA) return null;
  const gi = GRUPOS.findIndex((g, i) => t >= g[0].s - 0.05 && t < (GRUPOS[i + 1]?.[0].s ?? FALA) - 0.05);
  if (gi < 0) return null;
  const grupo = GRUPOS[gi];
  if (!grupo.some((p) => t >= p.s - 0.02)) return null;
  const split = isSplit(t);
  return (
    <AbsoluteFill style={{ top: split ? 890 : 1230, height: 140, justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 16, padding: split ? "14px 30px" : 0, borderRadius: 28, background: split ? "white" : "transparent", boxShadow: split ? "0 10px 30px rgba(2,31,74,.25)" : "none" }}>
        {grupo.filter((p) => t >= p.s - 0.02).map((p, i) => {
          const s = spring({ frame: frame - f(p.s), fps: FPS, config: { damping: 12, stiffness: 200 } });
          const dest = DESTAQUES.includes(limpa(p.w));
          return (
            <span key={i} style={{
              fontFamily: FONTE, fontWeight: 800, fontSize: split ? 62 : 76, letterSpacing: -1, display: "inline-block",
              color: dest ? CEU : split ? MARINHO : "white",
              WebkitTextStroke: split ? undefined : "3px #021F4A", paintOrder: "stroke fill",
              textShadow: split ? undefined : "0 6px 18px rgba(0,0,0,.45)",
              transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px) scale(${interpolate(s, [0, 1], [0.85, 1])})`,
            }}>{p.w.replace(/[.,?]$/, "")}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Ícones (SVG, sem emoji) ----------
const Pin: React.FC<{ s?: number; cor?: string }> = ({ s = 60, cor = "white" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7z" fill={cor} /><circle cx="12" cy="9" r="2.6" fill={ELETRICO} /></svg>
);
const Celular: React.FC<{ s?: number }> = ({ s = 60 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5" fill="white" /><rect x="8" y="5" width="8" height="2" rx="1" fill={CEU} /><rect x="8" y="9" width="8" height="5" rx="1" fill="#CFE6FD" /><rect x="8" y="16" width="5" height="2" rx="1" fill={CEU} /></svg>
);
const Balao: React.FC<{ s?: number }> = ({ s = 60 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="white" /><path d="M9 8.5c.3 2.6 2.4 5 5.3 5.9l1.2-1.2 1.8.8-.4 1.6c-4.4.3-8.4-3.6-8.3-8l1.6-.4.8 1.8z" fill={VERDE_WA} /></svg>
);
const Lupa: React.FC = () => (
  <svg width="46" height="46" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" stroke={ELETRICO} strokeWidth="2.6" fill="none" /><line x1="15.5" y1="15.5" x2="21" y2="21" stroke={ELETRICO} strokeWidth="2.6" strokeLinecap="round" /></svg>
);

const PainelTopo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ height: 960, background: `linear-gradient(160deg, ${CLARO} 0%, #E6F1FD 100%)`, padding: "250px 70px 0", fontFamily: FONTE }}>{children}</AbsoluteFill>
);
const Selo: React.FC<{ txt: string; cor: string }> = ({ txt, cor }) => {
  const s = spring({ frame: useCurrentFrame(), fps: FPS, config: { damping: 10 } });
  return <div style={{ position: "absolute", top: 160, left: 70, background: cor, color: "white", fontWeight: 800, fontSize: 40, padding: "10px 30px", borderRadius: 40, transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-12, -3])}deg)` }}>{txt}</div>;
};

// ---------- Gancho ----------
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const linha = (ini: number) => spring({ frame: frame - f(ini), fps: FPS, config: { damping: 13 } });
  const a = linha(0.1), b = linha(T("maior") - 0.05), c = linha(T("achar")), d = linha(T("sozinho"));
  const fase2 = t >= T("achar") - 0.1;
  const sai = interpolate(t, [T("achar") - 0.15, T("achar") + 0.05], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <PainelTopo>
      <div style={{ position: "absolute", top: 240, left: 70, right: 70, opacity: sai, filter: `blur(${(1 - sai) * 12}px)` }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: ROYAL, opacity: a, transform: `translateY(${interpolate(a, [0, 1], [30, 0])}px)` }}>quem tem empresa em Paracatu comete</div>
        <div style={{ fontSize: 170, fontWeight: 800, color: MARINHO, lineHeight: 0.95, letterSpacing: -6, marginTop: 20, opacity: b, transform: `translateX(${interpolate(b, [0, 1], [-200, 0])}px)`, filter: `blur(${(1 - b) * 14}px)` }}>O MAIOR</div>
        {(() => {
          // carimbo: bate grande, gira leve, treme e assenta
          const ini = T("erro") - 0.05;
          const st = spring({ frame: frame - f(ini), fps: FPS, config: { damping: 9, stiffness: 260 } });
          const dt = t - ini;
          const tre = dt > 0 && dt < 0.25 ? Math.sin(dt * 120) * 10 * (1 - dt / 0.25) : 0;
          return <div style={{ fontSize: 170, fontWeight: 800, color: VERMELHO, border: `10px solid ${VERMELHO}`, display: "inline-block", padding: "0 30px", borderRadius: 24, lineHeight: 1.05, letterSpacing: -4, marginTop: 14, opacity: st > 0.02 ? 1 : 0, transform: `translate(${tre}px, ${tre * 0.5}px) scale(${interpolate(st, [0, 1], [2.4, 1])}) rotate(${interpolate(st, [0, 1], [-14, -5])}deg)` }}>ERRO</div>;
        })()}
      </div>
      {fase2 && (
        <div style={{ position: "absolute", top: 250, left: 70, right: 70 }}>
          <div style={{ fontSize: 56, fontWeight: 700, color: ROYAL, opacity: c, transform: `translateY(${interpolate(c, [0, 1], [40, 0])}px)` }}>achar que o cliente</div>
          <div style={{ fontSize: 96, fontWeight: 800, color: MARINHO, lineHeight: 1.05, marginTop: 12, opacity: c }}>vai te achar</div>
          {/* espaçamento abrindo: as letras se afastam (sozinho = isolado) */}
          <div style={{ fontSize: 140, fontWeight: 800, color: CEU, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: interpolate(t, [T("sozinho"), T("sozinho") + 0.7], [-8, 14], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }), opacity: d, filter: `blur(${(1 - d) * 10}px)` }}>sozinho.</div>
        </div>
      )}
    </PainelTopo>
  );
};

// ---------- Antes ----------
const Antes: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + S.antes;
  const BUSCA = "eletricista em Paracatu";
  const n = Math.floor(interpolate(t, [T("cliente"), T("google") + 0.3], [0, BUSCA.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const nada = spring({ frame: frame - f(T("nao") - S.antes), fps: FPS, config: { damping: 12 } });
  const conc = spring({ frame: frame - f(T("concorrente") - S.antes - 0.2), fps: FPS, config: { damping: 11 } });
  return (
    <PainelTopo>
      <Selo txt="ANTES" cor={VERMELHO} />
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: "white", borderRadius: 60, padding: "26px 40px", boxShadow: "0 14px 40px rgba(2,56,130,.18)", border: `3px solid ${CEU}` }}>
        <Lupa /><span style={{ fontSize: 48, fontWeight: 600, color: MARINHO }}>{BUSCA.slice(0, n)}<span style={{ color: CEU, opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>|</span></span>
      </div>
      <div style={{ marginTop: 36, background: "white", borderRadius: 26, padding: "28px 34px", border: `3px dashed ${VERMELHO}`, opacity: nada, transform: `scale(${interpolate(nada, [0, 1], [0.8, 1])})`, display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: "#FFE3E3", color: VERMELHO, fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</div>
        {/* letras piscando (falha): a empresa "some" da busca */}
        <div style={{ fontSize: 42, fontWeight: 800, color: VERMELHO, whiteSpace: "nowrap" }}>
          {"sua empresa não aparece".split("").map((ch, i) => {
            const dt = frame - f(T("nao") - S.antes) - ((i * 7) % 11);
            const vis = dt < 0 ? 0 : dt > 14 ? 1 : (Math.sin(dt * 2.7 + i) > -0.2 ? 1 : 0.15);
            return <span key={i} style={{ opacity: vis }}>{ch}</span>;
          })}
        </div>
      </div>
      <div style={{ marginTop: 24, background: MARINHO, borderRadius: 26, padding: "28px 34px", opacity: conc, transform: `translateX(${interpolate(conc, [0, 1], [300, 0])}px)`, display: "flex", alignItems: "center", gap: 22 }}>
        <Pin s={64} cor={CIANO} />
        <div><div style={{ fontSize: 44, fontWeight: 800, color: "white" }}>Concorrente</div><div style={{ fontSize: 30, color: "#9FC3EE", fontWeight: 600 }}>recebe a ligação</div></div>
      </div>
    </PainelTopo>
  );
};

// ---------- Depois ----------
const Depois: React.FC = () => {
  const frame = useCurrentFrame();
  const it = [
    { t: "Te acha no Maps", s: T("maps"), icone: <Pin s={58} />, cor: ELETRICO },
    { t: "Vê o seu site", s: T("site"), icone: <Celular s={58} />, cor: CEU },
    { t: "Chama no WhatsApp", s: T("whatsapp"), icone: <Balao s={58} />, cor: VERDE_WA },
  ];
  return (
    <PainelTopo>
      <Selo txt="DEPOIS" cor={ELETRICO} />
      <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 10 }}>
        {it.map((x, i) => {
          const s = spring({ frame: frame - f(x.s - S.depois - 0.1), fps: FPS, config: { damping: 11 } });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, background: "white", borderRadius: 30, padding: "24px 30px", boxShadow: `0 0 0 3px ${x.cor}, 0 16px 36px rgba(2,56,130,.16)`, opacity: s, transform: `translateY(${interpolate(s, [0, 1], [60, 0])}px)` }}>
              <div style={{ width: 96, height: 96, borderRadius: 26, background: x.cor, display: "flex", alignItems: "center", justifyContent: "center" }}>{x.icone}</div>
              {/* máscara subindo: o texto emerge de baixo */}
              <div style={{ overflow: "hidden", height: 76 }}><div style={{ fontSize: 50, lineHeight: "76px", fontWeight: 800, color: MARINHO, transform: `translateY(${interpolate(spring({ frame: frame - f(x.s - S.depois), fps: FPS, config: { damping: 15 } }), [0, 1], [70, 0])}px)` }}>{x.t}</div></div>
              {i < 2 && <div style={{ marginLeft: "auto", fontSize: 50, color: CEU, fontWeight: 800 }}>→</div>}
            </div>
          );
        })}
      </div>
    </PainelTopo>
  );
};

// ---------- Virada: "4 passos" ----------
const Virada: React.FC = () => {
  const frame = useCurrentFrame();
  const q = spring({ frame: frame - f(T("quatro") - S.virada - 0.05), fps: FPS, config: { damping: 9 } });
  // chicote: faixa azul varre a tela com desfoque na direção do movimento
  const ch = interpolate(frame, [0, 7], [-1200, 1200], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  // caça-níquel: coluna de números rola e trava no 4
  const ini = f(T("quatro") - S.virada) - 12;
  const rola = interpolate(frame, [ini, ini + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) });
  const NUM = ["7", "2", "9", "1", "6", "3", "8", "4"];
  const H = 280;
  return (
    <AbsoluteFill>
      {frame < 8 && <AbsoluteFill style={{ background: `linear-gradient(90deg, transparent, ${CEU} 40%, ${CIANO} 60%, transparent)`, width: 1400, transform: `translateX(${ch}px) skewX(-12deg)`, filter: "blur(30px)", opacity: 0.85 }} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,31,74,.85) 0%, rgba(2,31,74,0) 42%)" }} />
      <AbsoluteFill style={{ top: 240, alignItems: "center", fontFamily: FONTE }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: frame >= ini ? 1 : 0 }}>
          <div style={{ height: H, overflow: "hidden" }}>
            <div style={{ transform: `translateY(${-rola * H * (NUM.length - 1)}px)`, filter: `blur(${rola < 0.95 ? 6 * (1 - rola) : 0}px)` }}>
              {NUM.map((n, i) => <div key={i} style={{ height: H, fontSize: 300, fontWeight: 800, color: CIANO, lineHeight: `${H}px`, textShadow: `0 0 60px ${CEU}` }}>{n}</div>)}
            </div>
          </div>
          <span style={{ fontSize: 96, fontWeight: 800, color: "white", opacity: q }}>passos</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Passos: linha do tempo ----------
const Passos: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS + S.passos;
  const ativo = PASSOS.reduce((acc, p, i) => (t >= p.s - 0.05 ? i : acc), 0);
  const prog = interpolate(t, PASSOS.map((p) => p.s), [0, 1 / 3, 2 / 3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ALT = 150;
  return (
    <PainelTopo>
      <div style={{ position: "absolute", top: 230, left: 70, fontSize: 42, fontWeight: 800, color: MARINHO }}>como a <span style={{ color: CEU }}>Impulse</span> trabalha</div>
      <div style={{ position: "absolute", top: 320, left: 70, right: 70 }}>
        <div style={{ position: "absolute", left: 43, top: 40, width: 8, height: ALT * 3, background: "#D6E4F5", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 43, top: 40, width: 8, height: ALT * 3 * prog, background: `linear-gradient(${ELETRICO}, ${CIANO})`, borderRadius: 4 }} />
        {PASSOS.map((p, i) => {
          const s = spring({ frame: frame - f(p.s - S.passos), fps: FPS, config: { damping: 12 } });
          const on = t >= p.s - 0.05;
          const atual = i === ativo;
          return (
            <div key={i} style={{ position: "absolute", top: i * ALT, left: 0, right: 0, display: "flex", alignItems: "center", gap: 30 }}>
              <div style={{ width: 94, height: 94, borderRadius: 47, background: on ? `linear-gradient(135deg, ${ELETRICO}, ${CEU})` : "white", border: on ? "none" : "4px solid #D6E4F5", color: on ? "white" : "#9AA9BC", fontSize: 48, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 1 + 0.15 * (1 - s) + (atual ? 0.06 : 0) : 0.9})`, boxShadow: atual ? `0 0 0 10px ${CEU}33` : "none" }}>{on && i < ativo ? "✓" : p.n}</div>
              <div style={{ opacity: on ? interpolate(s, [0, 1], [0.2, 1]) : 0.35, transform: `translateX(${on ? interpolate(s, [0, 1], [40, 0]) : 0}px)` }}>
                {/* marca-texto: barra ciano passa por trás do passo atual */}
                <div style={{ position: "relative", display: "inline-block", fontSize: atual ? 56 : 44, fontWeight: 800, color: on ? MARINHO : "#9AA9BC" }}>
                  {atual && <div style={{ position: "absolute", left: -10, right: -10, bottom: 4, height: "45%", background: `${CIANO}88`, borderRadius: 8, transform: `scaleX(${interpolate(s, [0, 1], [0, 1])})`, transformOrigin: "left" }} />}
                  <span style={{ position: "relative" }}>{p.t}</span>
                </div>
                {atual && <div style={{ fontSize: 30, fontWeight: 600, color: "#5B6E88", marginTop: 4, opacity: s }}>{p.sub}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </PainelTopo>
  );
};

// ---------- Segredo ----------
const Segredo: React.FC = () => {
  const frame = useCurrentFrame();
  const a = spring({ frame: frame - f(T("nome", 2) - S.segredo - 0.1), fps: FPS, config: { damping: 12 } });
  const sua = spring({ frame: frame - f(T("sua") - S.segredo), fps: FPS, config: { damping: 8 } });
  const nao = spring({ frame: frame - f(T("nosso") - S.segredo - 0.25), fps: FPS, config: { damping: 14 } });
  const risco = interpolate(frame / FPS + S.segredo, [T("nosso"), T("nosso") + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ top: 250, alignItems: "center", fontFamily: FONTE }}>
      <div style={{ fontSize: 52, fontWeight: 700, color: "#CFE3FA", opacity: a }}>domínio e site no nome da</div>
      {/* letras virando: cada letra gira no eixo X até assentar */}
      <div style={{ fontSize: 116, fontWeight: 800, color: CIANO, letterSpacing: -3, whiteSpace: "nowrap", perspective: 800, textShadow: `0 0 50px ${CEU}`, opacity: sua > 0.01 ? 1 : 0 }}>
        {"SUA empresa".split("").map((ch, i) => {
          const r = spring({ frame: frame - f(T("sua") - S.segredo) - i * 1.5, fps: FPS, config: { damping: 13 } });
          return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `rotateX(${interpolate(r, [0, 1], [90, 0])}deg)`, opacity: r }}>{ch}</span>;
        })}
      </div>
      <div style={{ position: "relative", fontSize: 52, fontWeight: 800, color: "white", opacity: nao * 0.9, marginTop: 6 }}>
        não no nosso
        <div style={{ position: "absolute", left: 0, top: "52%", height: 7, width: `${risco * 100}%`, background: VERMELHO, borderRadius: 4 }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const b = spring({ frame: frame - f(T("chama", 2) - S.cta), fps: FPS, config: { damping: 10 } });
  const pulso = 1 + Math.sin(frame / 5) * 0.025;
  return (
    <AbsoluteFill style={{ top: 280, alignItems: "center", fontFamily: FONTE }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, background: CIANO, color: MARINHO, fontSize: 58, fontWeight: 800, padding: "22px 50px", borderRadius: 70, boxShadow: `0 16px 50px ${CEU}88`, transform: `scale(${b * pulso})` }}>
        <Balao s={64} /> Chama no direct
      </div>
      {/* adesivo: borda branca grossa, leve rotação, pop */}
      {(() => {
        const a = spring({ frame: frame - f(T("impulse", 2) - S.cta), fps: FPS, config: { damping: 9 } });
        return <div style={{ marginTop: 26, fontSize: 54, fontWeight: 800, color: MARINHO, background: "white", padding: "10px 30px", borderRadius: 20, border: `6px solid white`, boxShadow: "0 8px 0 rgba(2,31,74,.35), 0 14px 30px rgba(0,0,0,.35)", transform: `scale(${a}) rotate(${interpolate(a, [0, 1], [12, 4])}deg)` }}>@impulseptu</div>;
      })()}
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
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${ELETRICO} 0%, ${ROYAL} 45%, ${MARINHO} 100%)`, clipPath: `circle(${fundo * 150}% at 50% 50%)`, alignItems: "center", justifyContent: "center", fontFamily: FONTE }}>
      <div style={{ position: "absolute", width: 620, height: 620, borderRadius: "50%", border: `4px dashed ${CIANO}55`, transform: `rotate(${frame * 2}deg)`, top: 420 }} />
      <Img src={staticFile("ed002/impulse-avatar-c4-1080px.png")} style={{ width: 300, height: 300, borderRadius: 70, transform: `scale(${a})`, boxShadow: `0 0 80px ${CIANO}88`, marginTop: -120 }} />
      <div style={{ fontSize: 96, fontWeight: 800, color: "white", marginTop: 70, opacity: b, transform: `translateY(${interpolate(b, [0, 1], [40, 0])}px)` }}>@impulseptu</div>
      <div style={{ marginTop: 34, fontSize: 52, fontWeight: 800, color: MARINHO, background: CIANO, borderRadius: 60, padding: "20px 54px", opacity: c, transform: `scale(${interpolate(c, [0, 1], [0.7, 1])})` }}>Chama no direct</div>
      <div style={{ marginTop: 36, fontSize: 38, fontWeight: 600, color: "#BFD9F7", opacity: c }}>Paracatu e Noroeste de Minas</div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ s: number; src: string; v?: number }> = ({ s, src, v = 0.3 }) => (
  <Sequence from={Math.max(0, f(s))} layout="none"><Audio src={staticFile(`ed002/${src}.wav`)} volume={v} /></Sequence>
);
const seq = (a: number, b: number, el: React.ReactNode) => <Sequence from={f(a)} durationInFrames={f(b) - f(a)}>{el}</Sequence>;

export const Ed002v2: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: MARINHO }}>
      <Sequence durationInFrames={f(FALA)}><Rosto /></Sequence>
      {seq(0, S.antes, <Gancho />)}
      {seq(S.antes, S.depois, <Antes />)}
      {seq(S.depois, S.virada, <Depois />)}
      {seq(S.virada, S.passos, <Virada />)}
      {seq(S.passos, S.segredo, <Passos />)}
      {seq(S.segredo, S.cta, <Segredo />)}
      {seq(S.cta, FALA, <Cta />)}
      <Legenda />
      <Sequence from={f(FALA)}><CardFinal /></Sequence>

      <Audio src={staticFile("ed002/cur_uplifting.wav")} volume={() => interpolate(frame, [0, f(FALA) - 6, f(FALA) + 6, ED002V2_FRAMES - 20, ED002V2_FRAMES], [0.06, 0.06, 0.28, 0.28, 0], { extrapolateRight: "clamp" })} />
      <Sfx s={T("maior") - 0.1} src="whoosh" v={0.3} />
      <Sfx s={T("sozinho")} src="impacto" v={0.18} />
      <Sfx s={S.antes} src="whoosh" v={0.25} />
      <Sfx s={T("nao") } src="buzz" v={0.12} />
      <Sfx s={T("concorrente") - 0.2} src="clique" v={0.3} />
      <Sfx s={S.depois} src="whoosh" v={0.25} />
      {["maps", "site", "whatsapp"].map((w) => <Sfx key={w} s={T(w) - 0.1} src="pop" v={0.25} />)}
      <Sfx s={S.virada} src="whoosh" v={0.3} />
      <Sfx s={T("quatro")} src="ding" v={0.22} />
      {PASSOS.map((p, i) => <Sfx key={p.n} s={p.s} src={i === 3 ? "sucesso" : "tick"} v={i === 3 ? 0.22 : 0.3} />)}
      <Sfx s={T("sua")} src="impacto" v={0.15} />
      <Sfx s={T("chama", 2)} src="pop" v={0.28} />
      <Sfx s={FALA} src="whoosh" v={0.35} />
      <Sfx s={FALA + 0.5} src="ding" v={0.3} />
    </AbsoluteFill>
  );
};
