---
name: animacoes-prontas
description: Gera clipes animados prontos (1080x1920, 30 fps) sem filmagem, com os modelos do animation-skills (MIT) em ferramentas/animation-skills. Use quando pedirem vista explodida, rota no mapa 3D, gráfico de crescimento, frase minimalista, low-poly, minecraft, kurzgesagt, dan koe ou explicador com bonecos.
---

# Animações prontas

Base: `ferramentas/animation-skills` (cópia de artemnovitckii/claude-animation-skills, MIT). Já configurado no Windows (three.js, GSAP e HyperFrames 0.8.34 em `kit/`).

## Modelos rápidos (spec JSON → mp4)
| Modelo | O que faz | Tempo de render |
|---|---|---|
| `breakdown` | celular 3D se abre em 6 camadas com rótulos (vista explodida) | ~1min45 |
| `map-route` | cidade 3D, rota desenhando, pin e card de destino (textos em PT-BR) | ~1min45 |
| `graph` | linha que se desenha e número que conta | ~10 s |
| `minimalistic-graphics` | degraus em linha fina, ponto subindo, uma frase | ~10 s |
| `dan-koe` | ponto vira árvore de linhas | ~10 s |
| `kurzgesagt` | planetas em vetor plano | ~10 s |
| `low-poly`, `minecraft` | cenas 3D estilizadas | ~1min45 |

`stick-figure` e `zach-d-films` são motores de explicador completo e precisam de voz (`setup --voice`, ~1 GB): **não instalado**; peça autorização antes.

## Passos
1. Leia `ferramentas/animation-skills/skills/<modelo>/SKILL.md` (spec, regras de gosto). Ignore a parte "First use" (já feito).
2. Escreva o spec em `projetos/<projeto>/animacoes/<nome>.<modelo>.json`. Textos em PT-BR. Nada de dado inventado da empresa: tempo/distância de mapa e números de gráfico só se o usuário informar; senão, deixe marcado como ilustrativo e pergunte.
3. Rode com o Python do sistema (não `python3`):
   `python ferramentas/animation-skills/skills/<modelo>/build.py <spec.json>` (use `--snap 1.0,3.8` para conferir quadros antes).
4. Veja a folha `<nome>.sheet.jpg` (moldura vermelha = área segura do Instagram) e entregue o mp4.
5. O clipe entra na edição como insert/B-roll (Remotion `<OffthreadVideo>` ou corte no FFmpeg). Não sobrescreva arquivos (`_v1`, `_v2`).

Cores da marca para `accent`: `#FF5A1F` laranja, `#FF8A3D` laranja claro, `#111111` preto.
