"""Confere as emendas do corte: acusa emenda que cai com a voz ainda alta (palavra cortada).

A transcrição não pega isso (o Whisper "completa" o fim da palavra); a energia na emenda pega.
Adaptado de vargHQ/skills, edit-footage-with-code/qa_cut.py (MIT).

Uso: python ferramentas/checar_emendas.py build/cortado.mp4 [--palavras build/palavras.json]
     (sem --palavras, usa o palavras.json ao lado do vídeo; as emendas vêm de "cuts")
"""
import argparse
import sys
import json
import subprocess
from pathlib import Path

import numpy as np


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--palavras", type=Path)
    a = ap.parse_args()
    pj = a.palavras or a.video.with_name("palavras.json")
    dados = json.loads(pj.read_text(encoding="utf-8"))
    emendas = dados["cuts"][:-1]  # o último é o fim do vídeo
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(a.video), "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
    n = len(x) // 160
    db = 20 * np.log10(np.sqrt((x[: n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-6)
    vivo = np.sort(db[db > -80])
    piso, voz = vivo[int(len(vivo) * 0.1)], vivo[int(len(vivo) * 0.9)]
    lim = piso + 0.4 * (voz - piso)
    ruins = 0
    for t in emendas:
        i = int(t / 0.01)
        antes, depois = db[max(0, i - 2):i].max(initial=-120), db[i:i + 2].max(initial=-120)
        quente = antes > lim or depois > lim
        ruins += quente
        perto = min(dados["words"], key=lambda w: min(abs(w["s"] - t), abs(w["e"] - t)))["w"]
        print(f"[{'OUVIR' if quente else 'ok':5}] {t:6.2f}s  antes {antes:6.1f} dB  depois {depois:6.1f} dB  (perto de '{perto}')")
    print(f"limite {lim:.1f} dB; {ruins} de {len(emendas)} emendas para ouvir")


if __name__ == "__main__":
    main()
