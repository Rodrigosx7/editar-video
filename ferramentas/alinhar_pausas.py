#!/usr/bin/env python3
"""Alinha o texto da narração ao áudio quando a ElevenLabs (ou o Whisper) não devolve o tempo de cada palavra.

Acha os trechos falados com o silencedetect do ffmpeg, casa cada frase do texto com um grupo de trechos
por programação dinâmica (sílabas x duração, preferindo pausas longas como fronteira) e espalha as palavras
dentro da frase pelas sílabas. Saída: JSON [{w, s, e}] no mesmo formato do tr_words.py.

Uso: python3 alinhar_pausas.py narracao.txt voz.mp3 saida.json [db] [dur]
  db  : limiar do silêncio (padrão -35; nas aulas de elétrica funcionou -32)
  dur : pausa mínima em segundos (padrão 0.12; nas aulas funcionou 0.07)
Tags da voz entre colchetes ([excited]) são ignoradas. Escreva números em dígitos no texto que vai para a
legenda (a voz pode ler o texto por extenso). Confira o resultado: ele imprime o início e o fim de cada frase.
Se uma frase cair deslocada (aconteceu no começo da aula 6), corrija os tempos daquele trecho à mão."""
import json, re, subprocess, sys
txt_path, mp3, out = sys.argv[1:4]
db = sys.argv[4] if len(sys.argv) > 4 else "-35"
dmin = sys.argv[5] if len(sys.argv) > 5 else "0.12"
V = "aeiouáéíóúâêôãõàü"
def sil(w):
    w = re.sub(r"[^a-záéíóúâêôãõàüç0-9]", "", w.lower())
    if not w: return 0
    if w.isdigit(): return 2 * len(w)
    n = len(re.findall(r"[aeiouáéíóúâêôãõàü]+", w))
    # ditongos comuns contam 1; hiatos simples ("ia", "ua" finais) contam 2
    n += len(re.findall(r"(?:i[aou]|u[ao])$", w)) * 0
    return max(1, n)
def falas(path):
    o = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", f"silencedetect=n={db}dB:d={dmin}", "-f", "null", "-"], capture_output=True, text=True).stderr
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout)
    ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", o)]
    se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", o)]
    pts = sorted([(t, "s") for t in ss] + [(t, "e") for t in se])
    seg = []; cur = 0.0; inside = True
    if pts and pts[0][1] == "s" and pts[0][0] < 0.05: inside = False; pts = pts[1:]; cur = None
    for t, k in pts:
        if k == "s" and cur is not None: seg.append((cur, t)); cur = None
        elif k == "e": cur = t
    if cur is not None: seg.append((cur, dur))
    return [(a, b) for a, b in seg if b - a > 0.08]
txt = re.sub(r"\[[^\]]*\]", "", open(txt_path, encoding="utf-8").read())
frases = [f.split() for f in re.split(r"(?<=[.!?:,])\s+|\n+", txt) if f.strip()]
seg = falas(mp3)
sy = [sum(sil(w) for w in f) for f in frases]
rate = sum(b - a for a, b in seg) / sum(sy)
N, M = len(frases), len(seg)
print(f"{N} frases, {M} trechos", file=sys.stderr)
INF = 1e18
dp = [[INF] * (M + 1) for _ in range(N + 1)]; bk = [[0] * (M + 1) for _ in range(N + 1)]
dp[0][0] = 0
for i in range(1, N + 1):
    for j in range(i, M + 1):
        for k in range(i - 1, j):
            if dp[i - 1][k] >= INF: continue
            dur = sum(b - a for a, b in seg[k:j]); exp = sy[i - 1] * rate
            gap = (seg[k][0] - seg[k-1][1]) if k > 0 else 0.5
            c = dp[i - 1][k] + ((dur - exp) / max(exp, 0.5)) ** 2 - 1.5 * min(gap, 0.5)
            if c < dp[i][j]: dp[i][j] = c; bk[i][j] = k
spans = []; j = M
for i in range(N, 0, -1):
    k = bk[i][j]; spans.append((k, j)); j = k
spans.reverse()
res = []
for f, (k, j) in zip(frases, spans):
    sub = seg[k:j]; tot = sum(b - a for a, b in sub)
    ws = [max(1, sil(w)) for w in f]; S = sum(ws)
    # distribui as palavras no tempo falado (pulando as pausas internas)
    acc = 0.0
    def tpos(x):
        for a, b in sub:
            if x <= b - a + 1e-9: return a + x
            x -= b - a
        return sub[-1][1]
    for w, n in zip(f, ws):
        a = tpos(acc / S * tot); acc += n; b = tpos(acc / S * tot)
        res.append({"w": w, "s": round(a, 3), "e": round(b, 3)})
json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
for f, (k, j) in zip(frases, spans):
    print(f"{seg[k][0]:6.2f}-{seg[j-1][1]:6.2f} {' '.join(f)[:60]}")
