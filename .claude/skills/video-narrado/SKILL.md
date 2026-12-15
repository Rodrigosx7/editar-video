---
name: video-narrado
description: Cria vídeos curtos narrados e sem rosto (Reels, TikTok, Shorts) do zero, sem gravação do usuário: divulgação de produto ou ferramenta, notícia, ranking, explicador e aulas de série (curso de elétrica). Roteiro, narração com voz gerada (ElevenLabs), imagens reais ou fotos geradas, composição no Remotion com legenda sincronizada, 1080x1920. Use quando o usuário pedir "faz um vídeo sobre X", "faz a aula N", "vídeo narrado" ou um vídeo sem gravação dele. Não use para editar um vídeo que o usuário gravou (use editar-video).
---

# Vídeo narrado sem rosto

Este é um modo separado da edição de vídeo gravado com rosto (skill `editar-video`): passo a passo e regras próprios. As duas skills só dividem as ferramentas (`ferramentas/remotion`, `recursos/sfx`, `recursos/musica`). Responda em PT-BR, curto.

## Qual guia seguir
- **Divulgação, notícia, ranking, explicador** ("faz um vídeo sobre X"): `references/videos-divulgacao.md`. Modelo aprovado: `ferramentas/remotion/src/Duet.tsx` (também `Top5.tsx`, `Muse.tsx`).
- **Aula de série didática** (curso de elétrica): `references/curso-eletrica.md`. Modelo: `ferramentas/remotion/src/EletricaAula6.tsx`.

## Fluxo (não pule as pausas ⏸)
1. **Pesquisa e imagens.** Fatos só de fonte oficial (anote as fontes no `roteiro.md`). Imagens reais buscadas antes de escrever as cenas, ou fotos do Gemini para aparelhos (ver abaixo).
2. **Roteiro ⏸.** `roteiro.md` (tabela cena → fala → visual) e `narracao.txt` (texto da voz). Mostre ao usuário com a duração estimada e quantos créditos a narração vai gastar, e espere o ok antes de gerar a voz.
3. **Narração.** ElevenLabs, voz **Roberta - Smooth and Confident** (`RGymW84CSmfVugnA5tvA`), modelo `eleven_v4`, `[excited]` no início, 1 take. Detalhes de como gerar e baixar em `references/videos-divulgacao.md`.
4. **Tempo de cada palavra.** Use o que a ElevenLabs devolver; senão `ferramentas/tr_words.py` (faster-whisper); sem Whisper, `ferramentas/alinhar_pausas.py`. Confira e corrija só a grafia (números em dígitos, siglas, nomes).
5. **Composição no Remotion.** Copie o modelo do tipo de vídeo. Tudo entra no tempo de uma palavra (`tw("palavra", depois)`), nunca em segundo chutado.
6. **Prévia em folha.** `npx remotion still` em um quadro por cena, juntando com `hstack`: texto estourando, imagem errada, sobreposição com a legenda.
7. **Render, áudio e QC.** Render, `loudnorm` em -14 LUFS, conferência com `ebur128` e `ferramentas/qc_video.py`. Entregue o MP4 e o `texto-post.md` (legenda do post, hashtags e, em aula, os avisos de segurança). Publicar só com pedido explícito.

## Regras deste modo
- **Identidade:** fundo claro `#F3F3F1`, texto preto `#111111`, destaque laranja `#FF5A1F`, fonte Inter Tight (componentes base em `Promo.tsx`: `C`, `F`, `Bg`, `Kin`, `Wipe`).
- **Estímulo (pedido do usuário, 12/12/2026):** gancho emocional forte nos 2 primeiros segundos; algo muda a cada 1,5–2 s; punch-in com tremida nas palavras de impacto; efeito sonoro casado em cada entrada; loops abertos.
- **Demonstração visual (pedido do usuário, 12/12/2026):** mostrar a coisa acontecendo (antes e depois, a IA respondendo, gráfico, a peça por dentro) em vez de texto parado; gravação de tela real em boa resolução onde der.
- **Imagem real em toda cena** de produto, marca ou pessoa; nunca inventar logo.
- **Aparelhos em foto realista do Gemini (pedido do usuário, 13/12/2026):** o usuário gera com os prompts que você escreve (mesmo estilo, fundo cinza claro, sem texto); desenho em código só para esquema de circuito. Modelo de prompt em `references/curso-eletrica.md`.
- **Prints de app** com pelo menos 1000 px de largura e sem zoom grande por cima.
- **Legenda sincronizada** com o tempo real de cada palavra: `LegendaSync` ou a `Legenda` própria das aulas, `top={1480}`, palavras-chave em laranja.
- **Som:** whoosh na troca de cena, pop quando algo entra, impacto nos momentos fortes, trilha `cur_uplifting.wav` a 0,07. Voz sempre em primeiro plano.

## Ferramentas deste modo
- **ElevenLabs** (conector ou site): narração.
- **tr_words.py** (`ferramentas/.venv-whisper/`, faster-whisper): tempo por palavra em JSON `[{w, s, e}]`.
- **alinhar_pausas.py**: tempo por palavra a partir do texto + MP3 (pausas do ffmpeg + sílabas), quando não há Whisper nem tempos da ElevenLabs.
- **LegendaSync** (`ferramentas/remotion/src/LegendaSync.tsx`): legenda em blocos de até 3 palavras com destaque na palavra falada.
- **Remotion** (`ferramentas/remotion/`): composições em `src/`, registradas em `src/Root.tsx`. Imagens e voz em `ferramentas/remotion/public/` (fora do repositório).
