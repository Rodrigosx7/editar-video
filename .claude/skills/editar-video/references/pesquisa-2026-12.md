# Pesquisa Gemini (dez/2026) — resumo aplicável à skill

Fonte: relatório Deep Research do Gemini (07/12/2026). Números vêm de blogs e terceiros; tratar como indicação, não como fato verificado.

## Já aplicado na skill
- Corte por **energia do áudio** (janelas de 10 ms), não só pelos intervalos do Whisper (o Whisper estica palavras sobre a pausa). Script: `ferramentas/cortar_energia.py`.
- `initial_prompt` com nomes próprios + revisão dos nomes contra o roteiro antes de queimar a legenda.
- **Zonas seguras 2026 (1080x1920):** topo 220–290 px sem título importante; legenda ≥ 400 px acima da base (680 px se for anúncio); 150–200 px livres à direita; evitar o canto inferior direito abaixo de y = 840.
- Sem vinheta, logo ou "oi pessoal" nos 0–3 s; sem "obrigado / curta e siga" no fim (fim ligado ao gancho cria loop).
- Algo novo na tela a cada 1–3 s (punch-in, card, B-roll).
- Ducking: voz duplicada com `asplit` antes do `sidechaincompress` (senão a voz some da mistura); `release` alto para não "bombear".
- Cadeia de voz: redução de ruído → highpass 80 Hz → compressão → loudnorm -14 LUFS, TP ≤ -1,5.
- Overlays opacos (metade de cima) renderizados direto; alfa só para o que cobre o rosto (alfa é muito mais lento).
- Proibir clichês de IA do Remotion (ex.: "laser descendo" no primeiro card).
- Revisão visual com folha de quadros a 2 fps + quadros exatos de entrada dos cards.
- Exportar H.264 yuv420p bt709, 30 fps, AAC 48 kHz, < 250 MB.

## Instalado em 07/12/2026: Agent Skills do Remotion, DeepFilterNet (binário), @remotion/captions e librosa (batida). Ainda pendente:
- Postiz self-hosted + MCP para agendar (publicar só com pedido explícito).

## Não vale a pena
- Vídeo generativo/avatar para substituir os sócios (caro, rótulo de IA obrigatório, confiança local cai).
- `silenceremove` direto no MP4 (dessincroniza); Distil-Whisper (só inglês); trocar Remotion por outro motor enquanto forem até 3 pessoas (licença grátis).
- Trilhas do Pixabay sem checar Content ID.

## Repositórios citados (olhar antes de criar do zero)
- Mateus-Nogueira-GT/claude-code-video-kit (MIT, PT-BR): sincronia na batida, auditoria de áudio e prancha.
- vargHQ/skills: corte na fatia de 10 ms mais silenciosa, retakes.
- haidrrrry/claude-remotion-skill (MIT): loop render → quadros → corrigir.

## Pautas
O relatório traz 20 ideias de pauta para Paracatu; as melhores estão em `ideias/pautas-pesquisa.md` (Studio).
