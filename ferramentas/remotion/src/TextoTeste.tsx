import "@fontsource-variable/inter-tight";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// "Cada palavra sobe": uma palavra por vez, de baixo para cima. Cores padrão.
export type TextoTesteProps = { texto: string; destaque?: string; fundo?: boolean };

export const TextoTeste: React.FC<TextoTesteProps> = ({ texto, destaque = "", fundo = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palavras = texto.split(" ");
  return (
    <AbsoluteFill style={{ backgroundColor: fundo ? "#F3F3F1" : "transparent", justifyContent: "center", alignItems: "center", padding: 80 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center", fontFamily: "'Inter Tight Variable', sans-serif", fontWeight: 800, fontSize: 110, lineHeight: 1.1 }}>
        {palavras.map((p, i) => {
          const s = spring({ frame: frame - i * 5, fps, config: { damping: 14 } });
          const ehDestaque = p.toLowerCase().replace(/[^\p{L}]/gu, "") === destaque.toLowerCase();
          return (
            <span key={i} style={{ color: ehDestaque ? "#FF5A1F" : "#111111", opacity: s, transform: `translateY(${interpolate(s, [0, 1], [80, 0])}px)` }}>
              {p}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
