"""Mixagem final: voz + trilha com ducking (sidechain) + efeitos sonoros, normalizada a -14 LUFS.

A voz é duplicada com asplit: uma cópia só controla o compressor da trilha, a outra vai para a
mistura (sem isso a voz some). release alto evita a trilha "bombear" nas pausas curtas.

Uso:
  python ferramentas/mixar.py video.mp4 saida.mp4 --trilha recursos/musica/x.wav
      [--sfx 1.85:recursos/sfx/pop.wav:0.25 3.0:recursos/sfx/whoosh.wav]
      [--trilha-vol 0.18] [--trilha-final 6.0] [--denoise]
O vídeo é copiado sem reencode; só o áudio é refeito (AAC 48 kHz estéreo, -14 LUFS, TP -1,5).
--trilha-final N: nos últimos N segundos (card final sem voz) a trilha sobe para o dobro.
--denoise: limpa a voz com o DeepFilterNet (só gravação real; vídeo de IA já vem limpo).
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                                capture_output=True, text=True).stdout.strip())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("saida", type=Path)
    ap.add_argument("--trilha", type=Path)
    ap.add_argument("--sfx", nargs="*", default=[], help="tempo:arquivo[:volume]")
    ap.add_argument("--trilha-vol", type=float, default=0.18)
    ap.add_argument("--trilha-final", type=float, default=0.0)
    ap.add_argument("--denoise", action="store_true")
    a = ap.parse_args()
    if a.saida.exists():
        raise SystemExit(f"{a.saida} já existe: renomeie o antigo (_v1, _v2) antes.")

    total = dur(a.video)
    entradas = ["-i", str(a.video)]
    tmp = Path(tempfile.mkdtemp())
    voz_src = "[0:a]"
    if a.denoise:
        wav = tmp / "voz.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(a.video), "-vn", "-ac", "1", "-ar", "48000", str(wav)], check=True)
        subprocess.run([str(RAIZ / "deepfilter" / "deep-filter.exe"), "-o", str(tmp / "df"), str(wav)], check=True, capture_output=True)
        entradas += ["-i", str(tmp / "df" / "voz.wav")]
        # 70% tratado + 30% original (soa natural)
        voz_src = "[v_df]"
    fc = []
    if a.denoise:
        fc.append("[0:a]aresample=48000,aformat=channel_layouts=mono,volume=0.3[v_or];[1:a]aresample=48000,volume=0.7[v_tr];"
                  "[v_or][v_tr]amix=inputs=2:normalize=0[v_df]")
    fc.append(f"{voz_src}aresample=48000,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,"
              f"aformat=channel_layouts=stereo,asplit=2[voz][ctrl]")
    mix = ["[voz]"]
    n = len(entradas) // 2
    if a.trilha:
        entradas += ["-stream_loop", "-1", "-i", str(a.trilha)]
        vol = a.trilha_vol
        if a.trilha_final > 0:
            t0 = total - a.trilha_final
            vol_expr = f"volume='if(gte(t,{t0:.2f}),{vol * 2:.3f},{vol:.3f})':eval=frame"
        else:
            vol_expr = f"volume={vol:.3f}"
        fc.append(f"[{n}:a]atrim=0:{total:.3f},aresample=48000,aformat=channel_layouts=stereo,{vol_expr},"
                  f"afade=t=out:st={max(total - 0.8, 0):.2f}:d=0.8[mus];"
                  f"[mus][ctrl]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=350[duck]")
        mix.append("[duck]")
        n += 1
    else:
        fc.append("[ctrl]anullsink")
    for k, item in enumerate(a.sfx):
        partes = item.split(":")
        t = float(partes[0])
        # caminho pode ter ":" de unidade (C:/...)
        vol = 0.3
        if len(partes) >= 3 and partes[-1].replace(".", "", 1).isdigit():
            vol = float(partes[-1])
            arq = ":".join(partes[1:-1])
        else:
            arq = ":".join(partes[1:])
        entradas += ["-i", arq]
        ms = int(t * 1000)
        fc.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{k}]")
        mix.append(f"[s{k}]")
        n += 1
    fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:duration=first:normalize=0,"
              f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[aout]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", ";".join(fc),
                    "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
                    "-movflags", "+faststart", str(a.saida)], check=True)
    print("ok:", a.saida)


if __name__ == "__main__":
    main()
