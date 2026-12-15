# Skill "editar-video" para Claude Code

Skill para o Claude Code editar vídeos curtos (Reels, TikTok, Shorts) a partir do vídeo bruto. Ela transcreve a fala, corta as pausas e monta legenda palavra a palavra, cards animados, zoom, efeitos sonoros e trilha. Depois confere tudo antes de entregar. Feita por **Rodrigo Justo**.

## O que ela faz
1. Transcreve a fala com Whisper (stable-ts), com o tempo de cada palavra.
2. Corta pausas e tropeços pela energia do áudio e confere se alguma emenda corta uma palavra no meio.
3. Escreve um plano de edição cena a cena e escolhe 2 ou 3 efeitos candidatos por cena no catálogo de animações (60 animações de texto e 10 transições). Os efeitos usados ficam registrados para não se repetirem entre vídeos.
4. Monta o vídeo no Remotion: tela dividida, legenda com destaque, cards, zoom nos cortes, efeitos sonoros e trilha com ducking.
5. Faz o controle de qualidade (formato, volume em -14 LUFS, picos, quadros pretos, zonas seguras) e gera uma folha de revisão com quadros do vídeo.
6. Deixa pronto o texto para publicar.

## Estrutura
| Pasta | Conteúdo |
|---|---|
| `.claude/skills/editar-video/` | a skill: passo a passo (`SKILL.md`) e referências (catálogo de animações, regras de design, números de edição) |
| `.claude/skills/video-narrado/` | outro modo, separado: vídeo narrado sem rosto feito do zero (divulgação, notícia, aulas do curso de elétrica), com voz gerada; passo a passo próprio e guias em `references/` |
| `.claude/skills/animacoes-prontas/` | modelos prontos de animação (vista explodida, rota no mapa, gráficos, 3D low-poly etc.) |
| `ferramentas/` | scripts Python (cortes, emendas, mixagem, QC, folha de revisão), projeto Remotion, sincronia com a batida, modelos de animação |
| `recursos/` | fontes, efeitos sonoros e trilha (todos CC0 ou OFL) e o registro de licenças |
| `exemplos/remotion/` | composições completas de vídeos reais, para servir de modelo |
| `ideias/` | registro de uso dos efeitos |

## Instalação (Windows, macOS ou Linux)
Requisitos: [Claude Code](https://claude.com/claude-code), Node.js 20+, Python 3.11+ e FFmpeg no PATH.

```bash
# 1. Python (transcrição, cortes, QC)
python -m venv ferramentas/.venv-voz
ferramentas/.venv-voz/Scripts/pip install -r ferramentas/requirements.txt   # macOS/Linux: ferramentas/.venv-voz/bin/pip

# 2. Remotion
cd ferramentas/remotion && npm install && cd ../..

# 3. Modelos de animação
cd ferramentas/animation-skills/kit && npm install && cd ../../..
# GSAP 3.12.5: baixe gsap.min.js em ferramentas/animation-skills/kit/vendor/

# 4. Skills oficiais do Remotion (recomendado)
npx skills add remotion-dev/skills

# 5. Redução de ruído (opcional): baixe o binário do DeepFilterNet
#    em github.com/Rikorose/DeepFilterNet/releases para ferramentas/deepfilter/
```

## Como usar
Abra o Claude Code nesta pasta, coloque o vídeo em `edicoes/ed001-nome/bruto/` e peça **"edita meu vídeo"** (ou `/editar-video`). A skill para em três pontos para você aprovar: o plano, os efeitos de cada cena e uma prévia de 8 segundos. Depois renderiza, confere e entrega em `exportacoes/`.

Para um vídeo narrado sem gravação sua ("faz um vídeo sobre X", "faz a aula 7"), peça normalmente: o Claude usa a skill `video-narrado`, que para no roteiro para você aprovar antes de gerar a voz.

## Personalize para a sua marca
A seção "Identidade" do `SKILL.md` traz as cores e a fonte padrão (preto, branco e laranja). Troque pelos da sua marca e coloque seu logo em `recursos/marca/`.

## Licenças
Este projeto usa a licença MIT (arquivo `LICENSE`), © 2026 Rodrigo Justo. O código e os textos de terceiros usados aqui estão listados, com a licença de cada um, em `recursos/registro-de-recursos.md` e nos arquivos `LICENSE` de cada pasta. O Remotion é gratuito para equipes de até 3 pessoas; empresas maiores precisam da licença da empresa ([remotion.dev/license](https://remotion.dev/license)).
