"""Corte de pausas pela energia real do áudio (janelas de 10 ms), conferido com a transcrição.

O Whisper estica as palavras por cima das pausas, então os intervalos entre palavras escondem
a maioria dos silêncios. Aqui o silêncio é medido no áudio e o corte cai dentro dele, com folga,
sem nunca remover o meio de uma palavra transcrita.

Uso (com o Python de ferramentas/.venv-voz):
  python ferramentas/cortar_energia.py bruto/original.mp4 --transcricao transcricao.json \
      --saida build/segmentos.json [--remover 3.9-5.6 10.2-11.0] [--render build/cortado.mp4]
      [--pausa-min 0.25] [--folga-antes 0.06] [--folga-depois 0.09] [--respiro 0.0]

--remover: trechos (s) que o plano aprovado manda tirar (take ruim, frase repetida, "peraí").
--render: gera o vídeo cortado (1080x1920, 30 fps, micro-fade de 10 ms em cada emenda) e um
          palavras.json com as palavras já no tempo novo (para legenda/animações).
"""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np

SR = 16000
JANELA = 160  # 10 ms


def ler_audio(video: Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def energia_db(audio: np.ndarray) -> np.ndarray:
    n = len(audio) // JANELA
    blocos = audio[: n * JANELA].reshape(n, JANELA)
    rms = np.sqrt((blocos ** 2).mean(axis=1) + 1e-12)
    return 20 * np.log10(rms)


def palavras(transcricao: Path | None):
    if not transcricao:
        return []
    t = json.loads(transcricao.read_text(encoding="utf-8"))
    return [(w["start"], w["end"], w["word"].strip()) for s in t["segments"] for w in s.get("words", [])]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--transcricao", type=Path)
    ap.add_argument("--saida", type=Path, required=True)
    ap.add_argument("--remover", nargs="*", default=[])
    ap.add_argument("--render", type=Path)
    ap.add_argument("--pausa-min", type=float, default=0.25)
    ap.add_argument("--folga-antes", type=float, default=0.06, help="silêncio mantido depois da fala (s)")
    ap.add_argument("--folga-depois", type=float, default=0.09, help="silêncio mantido antes da próxima fala (s)")
    ap.add_argument("--margem-db", type=float, default=8.0, help="dB acima do piso de ruído que ainda conta como silêncio")
    ap.add_argument("--abaixo-fala", type=float, default=26.0, help="dB abaixo do nível da voz que conta como silêncio")
    args = ap.parse_args()

    audio = ler_audio(args.video)
    db = energia_db(audio)
    dur = len(audio) / SR
    piso = float(np.percentile(db, 10))
    fala = float(np.percentile(db, 75))  # nível típico da voz
    # silêncio = bem abaixo da voz (relativo) ou perto do piso de ruído, o que for maior
    limiar = min(max(piso + args.margem_db, fala - args.abaixo_fala), -30.0)
    silencio = db < limiar

    # trechos silenciosos contínuos
    pausas = []
    i = 0
    while i < len(silencio):
        if silencio[i]:
            j = i
            while j < len(silencio) and silencio[j]:
                j += 1
            ini, fim = i * 0.01, j * 0.01
            if fim - ini >= args.pausa_min or ini == 0 or j == len(silencio):
                pausas.append([ini, fim])
            i = j
        else:
            i += 1

    ws = palavras(args.transcricao)
    cortes = []
    for ini, fim in pausas:
        a = 0.0 if ini == 0 else ini + args.folga_antes
        b = dur if fim >= dur - 0.01 else fim - args.folga_depois
        # nunca tirar o meio de uma palavra: encolhe o corte se invadir
        for ws_, we_, _ in ws:
            m = (ws_ + we_) / 2
            if a < m < b:
                if m - a < b - m:
                    a = max(a, we_)
                else:
                    b = min(b, ws_)
        if b - a >= 0.08:
            cortes.append((a, b))
    for r in args.remover:
        a, b = (float(x) for x in r.split("-"))
        cortes.append((a, b))

    # mesclar cortes e gerar trechos mantidos
    cortes.sort()
    mescl = []
    for a, b in cortes:
        if mescl and a <= mescl[-1][1]:
            mescl[-1][1] = max(mescl[-1][1], b)
        else:
            mescl.append([a, b])
    manter, pos = [], 0.0
    for a, b in mescl:
        if a - pos >= 0.05:
            manter.append((round(pos, 3), round(a, 3)))
        pos = max(pos, b)
    if dur - pos >= 0.05:
        manter.append((round(pos, 3), round(dur, 3)))

    total = sum(b - a for a, b in manter)
    resumo = {"piso_db": round(piso, 1), "limiar_db": round(limiar, 1), "duracao_original": round(dur, 2),
              "duracao_final": round(total, 2), "pausas_detectadas": len(pausas), "trechos": manter}
    args.saida.write_text(json.dumps(resumo, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"voz {fala:.1f} dB, piso {piso:.1f} dB, limiar {limiar:.1f} dB, {len(pausas)} pausas; {dur:.2f}s -> {total:.2f}s em {len(manter)} trechos")

    if args.render:
        F = 0.01
        v, a_ = [], []
        for k, (s, e) in enumerate(manter):
            d = e - s
            v.append(f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,fps=30[v{k}]")
            a_.append(f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d={F},afade=t=out:st={max(d - F, 0):.3f}:d={F}[a{k}]")
        fc = ";".join(v + a_) + ";" + "".join(f"[v{k}][a{k}]" for k in range(len(manter))) + f"concat=n={len(manter)}:v=1:a=1[v][a]"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(args.video), "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                        "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", str(args.render)], check=True)
        # palavras no tempo novo
        novas, off, emendas = [], 0.0, []
        for s, e in manter:
            for ws_, we_, w in ws:
                m = (ws_ + we_) / 2
                if s <= m < e:
                    novas.append({"w": w, "s": round(max(ws_, s) - s + off, 3), "e": round(min(we_, e) - s + off, 3)})
            off += e - s
            emendas.append(round(off, 3))
        (args.render.parent / "palavras.json").write_text(
            json.dumps({"words": novas, "cuts": emendas, "dur": round(off, 3)}, ensure_ascii=False, indent=1), encoding="utf-8")
        print("render:", args.render)


if __name__ == "__main__":
    main()
