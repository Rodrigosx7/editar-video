import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, F, s, useSp, clamp, Bg, Head, Caption, Icon, Kin, Wipe } from "./Promo";

// início de cada trecho da narração (s), medido por silencedetect em voz-muse.mp3
const T = { hook: 0, faz: 2.92, br: 4.47, nome: 5.9, lista: 8.63, nav: 14.11, fecha: 18.43, plano: 22.92, executa: 25.5, perfil: 27.52, gratis: 30.96, salva: 32.71, fim: 37 };

const Card: React.FC<{ children: React.ReactNode; top: number; p: number; style?: React.CSSProperties }> = ({ children, top, p, style }) => (
  <div style={{ position: "absolute", top, left: 90, right: 90, background: C.card, border: `2px solid ${C.line}`, borderRadius: 34, padding: "34px 40px", opacity: p, transform: `translateY(${(1 - p) * 60}px)`, boxShadow: "0 20px 50px #0001", ...style }}>{children}</div>
);

// 1 — gancho
const M1: React.FC = () => {
  const br = useSp(s(T.br - T.hook), 10);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 16, paddingBottom: 260 }}>
      <Kin t="NÃO SÓ RESPONDE" w={300} size={86} d={0} />
      <Kin t="ELA FAZ" w={800} size={210} d={s(T.faz)} bar />
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 20, fontFamily: F, fontWeight: 600, fontSize: 58, color: C.ink, opacity: br, transform: `scale(${0.8 + br * 0.2})` }}>
        <svg width="90" height="64" viewBox="0 0 90 64"><rect width="90" height="64" rx="10" fill="#1E9E4A" /><path d="M45 8 L82 32 L45 56 L8 32 Z" fill="#FFD43B" /><circle cx="45" cy="32" r="13" fill="#1F4FA8" /></svg>
        já chegou no Brasil
      </div>
    </AbsoluteFill>
  );
};

// 2 — nome + WhatsApp
const M2: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(18, 10);
  const typing = f > 30 && f < 50;
  return (
    <>
      <Head label="o agente de IA da Meta" title="Muse" badge="IA" />
      <Card top={560} p={p} style={{ background: "#E7F8EE", borderColor: "#BDEBD0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 30 }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: "#25D366", display: "flex", justifyContent: "center", alignItems: "center", fontSize: 40, color: "#fff" }}>✆</div>
          <span style={{ fontFamily: F, fontWeight: 600, fontSize: 46, color: C.ink }}>WhatsApp</span>
        </div>
        <div style={{ alignSelf: "flex-end", marginLeft: "auto", width: "fit-content", background: "#D2F5DD", borderRadius: "24px 24px 6px 24px", padding: "18px 26px", fontFamily: F, fontSize: 40, color: C.ink }}>acha o voo mais barato pra sexta</div>
        <div style={{ marginTop: 20, width: "fit-content", background: "#fff", borderRadius: "24px 24px 24px 6px", padding: "18px 26px", fontFamily: F, fontSize: 40, color: C.ink, opacity: f > 50 ? 1 : typing ? 1 : 0 }}>
          {typing ? "digitando…" : <>achei 3 opções. <b style={{ color: C.or }}>quer que eu reserve?</b></>}
        </div>
      </Card>
    </>
  );
};

// 3 — o que ela faz (lista estilo referência: item atual laranja, anteriores pretos)
const Item: React.FC<{ i: number; icon: string; t: string; d: string; at: number; next: number }> = ({ i, icon, t, d, at, next }) => {
  const f = useCurrentFrame();
  const p = useSp(at, 12);
  const active = f >= at && f < next;
  return (
    <div style={{ position: "absolute", top: 520 + i * 175, left: 90, right: 90, display: "flex", alignItems: "center", gap: 30, opacity: p, transform: `translateX(${(1 - p) * -50}px)` }}>
      <div style={{ width: 120, height: 120, borderRadius: 30, background: active ? C.or : C.ink, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 58, flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 60, color: C.ink, letterSpacing: -1 }}>{t}</div>
        <div style={{ fontFamily: F, fontWeight: 300, fontSize: 36, color: "#555" }}>{d}</div>
      </div>
    </div>
  );
};
const M3: React.FC = () => (
  <>
    <Head label="sem trocar de app ela" title="resolve" badge="4" />
    <Item i={0} icon="🏷️" t="compara preço" d="entre várias lojas" at={0} next={40} />
    <Item i={1} icon="📦" t="acompanha pedido" d="e te avisa da entrega" at={40} next={75} />
    <Item i={2} icon="✈️" t="consulta voo" d="horário, atraso, portão" at={75} next={110} />
    <Item i={3} icon="🎬" t="compra ingresso" d="de cinema, na conversa" at={110} next={999} />
  </>
);

// 4 — navegador preenchendo formulário
const M4: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSp(0);
  const fields: [string, string, number][] = [["nome", "Rodrigo", 15], ["e-mail", "rodrigo@email.com", 35], ["proposta", "R$ 4.200 → R$ 3.900", 60]];
  const cx = interpolate(f, [10, 30, 50, 80, 100], [700, 380, 380, 380, 560], clamp);
  const cy = interpolate(f, [10, 30, 50, 80, 100], [1100, 760, 920, 1080, 1250], clamp);
  return (
    <>
      <Head label="ela abre o navegador e" title="faz sozinha" />
      <div style={{ position: "absolute", top: 540, left: 90, right: 90, height: 820, background: C.card, border: `2px solid ${C.line}`, borderRadius: 34, overflow: "hidden", opacity: p, transform: `scale(${0.92 + p * 0.08})` }}>
        <div style={{ height: 70, background: "#ECECE9", display: "flex", alignItems: "center", gap: 12, padding: "0 26px" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
          <div style={{ marginLeft: 20, flex: 1, height: 38, borderRadius: 19, background: "#fff", fontFamily: F, fontSize: 24, color: "#777", display: "flex", alignItems: "center", paddingLeft: 20 }}>loja.com.br/negociar</div>
        </div>
        <div style={{ padding: 40, display: "flex", flexDirection: "column", gap: 30 }}>
          {fields.map(([l, v, d]) => {
            const n = Math.max(0, Math.min(v.length, Math.floor((f - d) / 1.2)));
            return (
              <div key={l}>
                <div style={{ fontFamily: F, fontWeight: 300, fontSize: 30, color: "#555", marginBottom: 8 }}>{l}</div>
                <div style={{ height: 84, border: `2px solid ${n > 0 ? C.or : C.line}`, borderRadius: 18, display: "flex", alignItems: "center", padding: "0 24px", fontFamily: F, fontWeight: 600, fontSize: 40, color: C.ink }}>{v.slice(0, n)}</div>
              </div>
            );
          })}
          <div style={{ marginTop: 10, background: f > 100 ? C.or : C.ink, color: "#fff", borderRadius: 18, height: 90, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: F, fontWeight: 700, fontSize: 42 }}>{f > 104 ? "✓ proposta enviada" : "enviar proposta"}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: cx, top: cy, fontSize: 64, transform: `scale(${f > 100 && f < 106 ? 0.8 : 1})` }}>👆</div>
    </>
  );
};

// 5 — fecha o app, ela pede aprovação
const M5: React.FC = () => {
  const f = useCurrentFrame();
  const n = useSp(55, 11);
  const ok = f > 100;
  const dim = interpolate(f, [10, 25], [1, 0.35], clamp);
  return (
    <>
      <Head label="você fecha o app e ela" title="continua" />
      <div style={{ position: "absolute", top: 520, left: 240, width: 600, height: 900, borderRadius: 60, background: "#1b1b1b", border: "10px solid #111", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, #3a2a20, #111)`, opacity: dim }} />
        <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 200, fontSize: 130, color: "#fff" }}>21:47</div>
        <div style={{ position: "absolute", top: 360, left: 30, right: 30, background: "#ffffffee", borderRadius: 30, padding: 28, opacity: n, transform: `translateY(${(1 - n) * -80}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
            <Icon size={48}>M</Icon>
            <span style={{ fontFamily: F, fontWeight: 600, fontSize: 30, color: C.ink }}>Muse</span>
            <span style={{ fontFamily: F, fontWeight: 300, fontSize: 26, color: "#777", marginLeft: "auto" }}>agora</span>
          </div>
          <div style={{ fontFamily: F, fontWeight: 400, fontSize: 32, color: C.ink, lineHeight: 1.3 }}>Achei um plano 30% mais barato. Posso enviar o pedido de troca?</div>
          <div style={{ display: "flex", gap: 14, marginTop: 20 }}>
            <div style={{ flex: 1, height: 70, borderRadius: 16, background: ok ? C.or : C.ink, color: "#fff", fontFamily: F, fontWeight: 700, fontSize: 32, display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${f > 96 && f < 102 ? 0.94 : 1})` }}>{ok ? "✓ aprovado" : "aprovar"}</div>
            <div style={{ flex: 1, height: 70, borderRadius: 16, background: "#E2E2DE", color: C.ink, fontFamily: F, fontWeight: 600, fontSize: 32, display: "flex", justifyContent: "center", alignItems: "center" }}>agora não</div>
          </div>
        </div>
      </div>
    </>
  );
};

// 6 — objetivo vira plano
const M6: React.FC = () => {
  const f = useCurrentFrame();
  const start = s(T.executa - T.plano);
  const steps = ["pesquisa o preço justo", "anuncia em 3 sites", "negocia com compradores", "agenda a vistoria"];
  const g = useSp(0, 11);
  return (
    <>
      <Head label="seu objetivo vira" title="plano" />
      <Card top={540} p={g}>
        <div style={{ fontFamily: F, fontWeight: 300, fontSize: 32, color: "#555" }}>objetivo</div>
        <div style={{ fontFamily: F, fontWeight: 700, fontSize: 52, color: C.ink }}>vender o carro <span style={{ color: C.or }}>mais caro</span></div>
      </Card>
      {steps.map((t, i) => {
        const at = start + i * 9;
        const p = useSp(at - 8, 12);
        const done = f > at + 6;
        return (
          <div key={t} style={{ position: "absolute", top: 820 + i * 120, left: 110, right: 90, display: "flex", alignItems: "center", gap: 26, opacity: p, transform: `translateX(${(1 - p) * -40}px)` }}>
            <div style={{ width: 62, height: 62, borderRadius: 31, background: done ? C.or : "#E2E2DE", color: "#fff", fontSize: 36, fontWeight: 800, display: "flex", justifyContent: "center", alignItems: "center" }}>{done ? "✓" : i + 1}</div>
            <span style={{ fontFamily: F, fontWeight: 600, fontSize: 48, color: C.ink }}>{t}</span>
          </div>
        );
      })}
    </>
  );
};

// 7 — personalização
const M7: React.FC = () => {
  const f = useCurrentFrame();
  const name = "Lia";
  const n = Math.min(name.length, Math.max(0, Math.floor((f - 10) / 4)));
  const hues = ["#FF5A1F", "#111111", "#FF8A3D"];
  const h = hues[Math.min(2, Math.floor(f / 18) % 3)];
  const pers = f > 60 ? "animada e direta" : "…";
  const p = useSp(0, 11);
  return (
    <>
      <Head label="do seu jeito" title="única" />
      <Card top={540} p={p} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, padding: "50px 40px" }}>
        <div style={{ width: 220, height: 220, borderRadius: 110, background: h, display: "flex", justifyContent: "center", alignItems: "center", fontFamily: F, fontWeight: 800, fontSize: 110, color: "#fff" }}>{name.slice(0, Math.max(1, n))[0]}</div>
        {[["nome", name.slice(0, n) || "|"], ["aparência", "laranja"], ["personalidade", pers]].map(([l, v]) => (
          <div key={l} style={{ width: "100%", display: "flex", justifyContent: "space-between", borderTop: `2px solid ${C.line}`, paddingTop: 20 }}>
            <span style={{ fontFamily: F, fontWeight: 300, fontSize: 38, color: "#555" }}>{l}</span>
            <span style={{ fontFamily: F, fontWeight: 600, fontSize: 42, color: C.ink }}>{v}</span>
          </div>
        ))}
      </Card>
    </>
  );
};

// 8 — grátis + salva e manda
const M8: React.FC = () => {
  const f = useCurrentFrame();
  const sv = s(T.salva - T.gratis);
  const q = useSp(sv + 4, 10);
  const pulse = f > sv + 20 ? 1 + Math.max(0, Math.sin((f - sv) / 6)) * 0.05 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 16, paddingBottom: 200 }}>
      <Kin t="NO DIA A DIA É" w={300} size={84} d={0} />
      <Kin t="GRÁTIS" w={800} size={230} d={6} bar />
      <div style={{ marginTop: 70, display: "flex", gap: 30, opacity: q, transform: `translateY(${(1 - q) * 40}px) scale(${pulse})` }}>
        {[["🔖", "salva"], ["➤", "manda pra alguém"]].map(([i, t]) => (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 18, background: C.card, border: `2px solid ${C.line}`, borderRadius: 26, padding: "22px 30px" }}>
            <Icon size={70}>{i}</Icon>
            <span style={{ fontFamily: F, fontWeight: 600, fontSize: 44, color: C.ink }}>{t}</span>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

type Sc = [number, number, React.FC, string, string, string[]];
const scenes: Sc[] = [
  [T.hook, T.nome, M1, "impacto", "a Meta lançou uma IA que não só responde... ela faz por você. e já chegou no Brasil!", ["faz", "brasil!"]],
  [T.nome, T.lista, M2, "pop", "se chama Muse, e funciona até no WhatsApp.", ["muse,", "whatsapp."]],
  [T.lista, T.nav, M3, "whoosh", "compara preço entre lojas, acompanha seu pedido, consulta voo e compra ingresso de cinema.", ["preço", "pedido,", "voo", "ingresso"]],
  [T.nav, T.fecha, M4, "clique", "ela abre o navegador, preenche formulário e até negocia por você!", ["navegador,", "negocia"]],
  [T.fecha, T.plano, M5, "ding", "você fecha o app e ela continua trabalhando, e te chama quando precisa de aprovação.", ["continua", "aprovação."]],
  [T.plano, T.perfil, M6, "whoosh", "quer vender o carro mais caro ou baixar uma conta? ela monta o plano e executa.", ["caro", "plano", "executa."]],
  [T.perfil, T.gratis, M7, "pop", "você escolhe o nome, a aparência e a personalidade dela.", ["nome,", "aparência", "personalidade"]],
  [T.gratis, T.fim, M8, "sucesso", "e é grátis pro dia a dia! salva esse vídeo e manda pra quem precisa conhecer!", ["grátis", "salva", "manda"]],
];

export const MUSE_FRAMES = s(T.fim);

export const Muse: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [MUSE_FRAMES - 20, MUSE_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, opacity: fadeOut }}>
      <Bg />
      <div style={{ position: "absolute", top: 110, width: "100%", display: "flex", justifyContent: "center", zIndex: 5 }}>
        <div style={{ fontFamily: F, fontWeight: 400, fontSize: 30, color: "#3A3A3A", background: "#fff", border: `2px solid ${C.line}`, borderRadius: 40, padding: "8px 26px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.or }} />IA que faz por você
        </div>
      </div>
      {scenes.map(([a, b, Comp, sfx, cap, keys], i) => {
        const dur = s(b) - s(a);
        return (
          <Sequence key={i} from={s(a)} durationInFrames={dur}>
            <Comp />
            {cap && <Caption text={cap} keys={keys} dur={dur} />}
            {i > 0 && <Wipe />}
            <Audio src={staticFile(`${sfx}.wav`)} volume={0.2} />
          </Sequence>
        );
      })}
      <Sequence from={s(T.faz)} durationInFrames={20}><Audio src={staticFile("impacto.wav")} volume={0.18} /></Sequence>
      <Audio src={staticFile("voz-muse.mp3")} />
      <Audio src={staticFile("cur_uplifting.wav")} volume={(fr) => interpolate(fr, [0, 15, MUSE_FRAMES - 60, MUSE_FRAMES], [0, 0.07, 0.07, 0], { extrapolateRight: "clamp", easing: Easing.linear }) * (fr > s(T.salva) + 60 ? 1.8 : 1)} />
    </AbsoluteFill>
  );
};
