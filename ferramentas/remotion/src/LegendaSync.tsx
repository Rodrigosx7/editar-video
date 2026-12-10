import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, F, clamp } from "./Promo";

// Legenda sincronizada pelo tempo real de cada palavra (JSON do Whisper: [{w, s, e}]).
// Blocos de até 3 palavras, quebrando em pontuação ou pausa; palavra falada em destaque, palavras-chave em laranja.
export type Palavra = { w: string; s: number; e: number };

const blocos = (words: Palavra[]) => {
  const out: Palavra[][] = [];
  let cur: Palavra[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const pausa = next && next.s - w.e > 0.35;
    if (cur.length >= 3 || /[.,!?:]$/.test(w.w) || pausa || !next) { out.push(cur); cur = []; }
  });
  return out;
};

export const LegendaSync: React.FC<{ words: Palavra[]; keys: string[]; top?: number }> = ({ words, keys, top = 1440 }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const B = React.useMemo(() => blocos(words), [words]);
  const b = B.find((bl, i) => t >= bl[0].s - 0.05 && t < (B[i + 1] ? B[i + 1][0].s - 0.05 : bl[bl.length - 1].e + 0.6));
  if (!b) return null;
  const inB = interpolate(t, [b[0].s - 0.05, b[0].s + 0.08], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 76, letterSpacing: -2, lineHeight: 1.1, zIndex: 10, opacity: inB, transform: `translateY(${(1 - inB) * 16}px)` }}>
      {b.map((w, i) => {
        const limpa = w.w.toLowerCase().replace(/[.,!?:]/g, "");
        const k = keys.some((kk) => limpa.startsWith(kk));
        const atual = t >= w.s && t < w.e + 0.05;
        return <span key={i} style={{ color: k ? C.or : C.ink, marginRight: 18, display: "inline-block", transform: `scale(${atual ? 1.08 : 1})` }}>{w.w}</span>;
      })}
    </div>
  );
};
