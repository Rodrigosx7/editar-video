---
name: editar-video
description: Edita vídeos gravados pelo próprio usuário (com o rosto dele, falando para a câmera) para TikTok, Shorts e Reels — corta silêncios e erros, dá ritmo, aplica zoom/punch-in, legenda palavra a palavra, efeitos sonoros, trilha com ducking e efeitos visuais, exportando 1080x1920. Use quando o usuário pedir "edita meu vídeo", "edita essa gravação", "coloca legenda nesse vídeo", "/editar-video", ou entregar um arquivo de vídeo gravado por ele, mesmo sem dizer "skill". Não use para episódios 100% animados (use criar-video).
---

# Editar vídeo gravado (rosto na câmera)

Leia `AGENTS.md` (raiz da Studio) antes. Regras da casa valem aqui: não sobrescrever exportações, recursos de terceiros no `recursos/registro-de-recursos.md`, pedir autorização antes de instalar/baixar/publicar. Responda em PT-BR, curto.

## Pastas
- Projeto de edição: `edicoes/edNNN-slug/` com `bruto/` (vídeo original, **nunca alterar**), `build/` (temporários), `transcricao.json`, `plano-edicao.md`, `publicacao.md`.
- Saída: `exportacoes/edNNN-slug.mp4` (se existir, renomeie o antigo para `_v1`, `_v2`…).

## Vídeo narrado sem rosto (produto, notícia, ranking)
Pedido do tipo "faz um vídeo sobre X" sem gravação do usuário: siga `references/videos-divulgacao.md` (pesquisa em fonte oficial → imagens reais → roteiro → voz Roberta na ElevenLabs → Whisper por palavra → Remotion). Modelo aprovado: `ferramentas/remotion/src/Duet.tsx`. Aula ou série didática (curso de elétrica): `references/curso-eletrica.md`, modelo `EletricaAula6.tsx`. Sem tempo por palavra da ElevenLabs nem Whisper: `ferramentas/alinhar_pausas.py`.

## Fluxo (não pule as pausas ⏸)

1. **Receber o material.** Peça o caminho do vídeo (ou vídeos). Copie para `bruto/`. Rode `ffprobe` e anote resolução, fps, duração, orientação (rotação de celular) e se o áudio é estéreo/mono.
2. **Briefing ⏸.** Pergunte só o que faltar: objetivo do vídeo, rede principal, duração-alvo, nível de energia (calmo / médio / frenético), se quer humor, e se há trechos a remover. Padrões se o usuário não souber: ritmo médio-rápido, até 60 s, as 3 redes.
3. **Transcrever.** Use o Python de `ferramentas/.venv-voz/` com `stable_whisper` (modelo `medium`, idioma `pt`, timestamps por palavra, `initial_prompt` com os nomes próprios do vídeo (marca, cidade, produtos) para acertá-los; o modelo baixa no 1º uso) e salve `transcricao.json`.
   Depois, **revise os nomes** (marca, cidade, serviços) contra o roteiro/briefing; corrija só a grafia, sem mexer em `start`/`end`.
4. **Plano de edição ⏸.** Rode `ferramentas/cortar_energia.py` (Python da `.venv-voz`) para achar as pausas reais pela energia do áudio em janelas de 10 ms (o Whisper estica as palavras sobre as pausas; não corte só pelos intervalos entre palavras). Leia a transcrição inteira e marque em `--remover` os takes ruins, gaguejos, frases repetidas (fica o último take bom) e frases como "peraí", "deixa eu começar de novo". O Whisper "arruma" retakes numa frase limpa: em trecho suspeito, **retranscreva só aquele pedaço sozinho** (corte o WAV do trecho e rode o stable_whisper nele) antes de decidir o corte. Pausa logo antes de número ou frase de efeito pode ser proposital (~0,3 s): liste no plano em vez de cortar. Nunca acelere a voz para caber no tempo; corte palavras. Escreva `plano-edicao.md` com uma tabela por trecho: tempo original → manter/cortar, motivo, zoom, efeito sonoro, efeito visual, B-roll/texto na tela. Inclua: gancho nos 3 primeiros segundos (se a melhor frase estiver no meio, sugira trazê-la para o início), duração final estimada e trilha sugerida. Mostre o resumo e espere aprovação.
4b. **Escolher efeitos por cena ⏸.** Para cada cena do plano (gancho, cada ideia, lista, número, chamada final), escolha **2 ou 3 candidatos** no `references/catalogo-animacoes.md` e na skill `animacoes-prontas` que combinem com o sentido da fala (ex.: número → contagem/gráfico; lista → itens entrando com a fala; virada → transição forte; frase de efeito → palavra gigante + pausa). Antes, leia `ideias/uso-animacoes.md` e **prefira o que ainda não foi usado ou foi pouco usado**; não repita a mesma animação de texto mais de 2 vezes no mesmo vídeo nem o mesmo par de efeitos em 2 vídeos seguidos. Renderize uma folha de teste curta por cena (2-3 s de cada candidato lado a lado, ou `--snap` nos modelos prontos), mande ao usuário e deixe ele escolher; sem resposta, escolha o que lê melhor em 0,5 s. Anote o escolhido e o descartado no plano.
5. **Prévia ⏸.** Renderize só os primeiros ~8 s com tudo aplicado (corte, zoom, legenda, som) em `build/previa.mp4`, mande com SendUserFile e espere aprovação do estilo.
6. **Edição completa** (ffmpeg, scripts temporários em `build/`):
   - **Cortes:** `cortar_energia.py ... --remover <trechos aprovados> --render build/cortado.mp4` (gera também `build/palavras.json` no tempo novo, com as emendas). Micro-fade de 10 ms em cada emenda já incluso. Depois rode `ferramentas/checar_emendas.py build/cortado.mp4`: emenda marcada OUVIR cai com a voz alta (palavra cortada); a transcrição não pega isso. Acima de ~-20 dB é corte no meio da fala: ajuste a emenda.
   - **Abertura e fim:** nada de vinheta, logo ou "oi pessoal" nos 0–3 s; corte "obrigado", "curta e siga", "em conclusão". O fim pode ligar de volta ao gancho (loop).
   - **Enquadramento:** 1080x1920, crop centrado no rosto (se o vídeo for horizontal, crop 9:16 acompanhando o rosto; se não der, fundo desfocado).
   - **Zoom/ritmo:** alterne enquadramento a cada corte (100% ↔ 110–120% punch-in) para esconder o jump cut; zoom rápido (ease) em palavras de ênfase; nunca 2 cortes seguidos no mesmo zoom.
   - **Legenda:** palavra a palavra ou 2–4 palavras por vez, Inter Tight Bold (`@fontsource-variable/inter-tight`), preta sobre fundo claro (ou branca com contorno sobre o rosto), palavra-chave e ponto final em laranja `#FF5A1F`, respeitando as **zonas seguras 2026** (1080x1920): nada importante nos 220–290 px do topo; legenda pelo menos 400 px acima da base (680 px se o vídeo for virar anúncio); 150–200 px livres à direita e canto inferior direito livre abaixo de y = 840. Na tela dividida, a legenda fica na emenda entre o card e o rosto. Sem erro de português: revise a transcrição antes de queimar.
   - **Som:** cadeia da voz na ordem redução de ruído → `highpass=f=80` → compressão → `loudnorm` (-14 LUFS final, picos ≤ -1,5 dBTP). Ducking por FFmpeg: duplique a voz com `asplit` antes do `sidechaincompress` (senão a voz some da mistura) e use `release` alto (~300 ms) para a trilha não "bombear". Nunca passe música por filtro de voz; efeitos de `recursos/sfx/` (whoosh/pop nos zooms e textos, ding em revelação); trilha de `recursos/musica/` com ducking sob a voz (sidechain), mais alta só em pausas e no final.
   - **Timing:** tudo (corte, texto, card, som) chaveado numa palavra de `palavras.json`, nunca num segundo digitado. Corte de imagem na palavra ou até 2 quadros antes; card "aterrissa" na palavra (começa a entrar antes). Efeito sonoro com o **pico** no quadro do evento (começa 2–3 quadros antes). Ritmo: entra rápido → **segura parado 15–20 quadros** → próximo; movimento constante parece amador. Cor de destaque em no máximo um elemento por quadro; brilho só nele. Easing ease-out, nunca linear. Até 5 elementos de texto por tela.
   - **Música na batida (opcional):** `ferramentas/batida/` mede BPM, drops e ataques e testa se os cortes caem na batida (erro ≤ 3 quadros). Rode com o Python da `.venv-voz` (librosa já instalada; use `PYTHONIOENCODING=utf-8`). Testado em 07/12/2026: `cur_uplifting.wav` = 78 BPM, batida a cada 23,08 quadros a partir do quadro 24, drop em ~24 s; use `--banda todas` nessa trilha (o bumbo é fraco). Ver `ferramentas/batida/LEIA-ME.md`.
   - **Efeitos visuais:** textos de apoio, flash ou shake leve em clímax, barra de progresso opcional. Use com moderação — o rosto é o protagonista. **Proibido clichê de IA:** "laser descendo" no primeiro card, brilho varrendo todo card, cards iguais com sombra, emoji como ícone (renderiza feio no Windows; desenhe o ícone em SVG).
   - **Render:** a metade de cima (card opaco) e o vídeo saem juntos numa composição Remotion; canal alfa só para elemento que cobre o rosto (alfa é bem mais lento).
   - **Exportação:** H.264 High, `yuv420p`, bt709 (`-colorspace bt709 -color_primaries bt709 -color_trc bt709`), 30 fps, AAC 48 kHz, menos de 250 MB. O Remotion sai em `yuvj420p`: sempre reencode.
7. **QC.** Rode `ferramentas/qc_video.py` no MP4 e `ferramentas/folha_revisao.py` a 2 quadros por segundo nos trechos animados e nos quadros exatos de entrada de cada card (olhe a folha: texto legível em 0,5 s, zonas seguras, rosto livre, nada aparecendo antes da hora); confira: legenda sincronizada e dentro da área segura, sem corte cortando palavra, sem estalo, áudio sem clipping, duração e 30 fps. Opcional: retranscreva o MP4 final e confira se ≥95% das palavras batem (música não está mascarando a voz). Diga ao usuário o que não dá para verificar sem ouvir (emendas, pronúncia, volume da trilha). Mande o vídeo com SendUserFile.
8. **Pacote.** `publicacao.md` com legendas para TikTok / YouTube / Instagram, hashtags e comentário fixado (mesmo padrão da criar-video). Publicar ou agendar só com pedido explícito (skill `agendar-post`).
9. **Registro.** Anote em `ideias/uso-animacoes.md` cada animação/transição/som usado (vídeo, cena, aprovada ou descartada) e em `ideias/resultados.md` as métricas quando houver. Depois de alguns vídeos, cruze os dois: o que aparece nos vídeos que performaram melhor sobe de prioridade.

## Ferramentas instaladas
- **FFmpeg** (PATH): cortes, mixagem, exportação.
- **DeepFilterNet** (`ferramentas/deepfilter/deep-filter.exe`, binário oficial v0.5.6): limpa ruído da voz. Extraia a voz em WAV mono 48 kHz, rode `deep-filter.exe -o build/df build/voz.wav` antes da transcrição e da mixagem. Se soar robótico, misture ~70% tratado + 30% original. Só voz; nunca música. Vídeo de IA (Muse) costuma vir limpo: pule.
- **Skills oficiais do Remotion** (`.claude/skills/remotion-*`): consulte `remotion-best-practices` antes de criar composição; `remotion-captions` para legendas.
- **mixar.py**: voz + trilha com ducking (asplit + sidechain) + efeitos em tempos dados + loudnorm -14 LUFS; `--denoise` usa o DeepFilterNet (70/30). Use quando a composição Remotion sair sem áudio de trilha/efeitos, ou para remixar.
- **@remotion/captions** (`createTikTokStyleCaptions`): agrupa palavras em páginas de legenda por tempo (`combineTokensWithinMilliseconds` ~900). Junta fim e começo de frase ("Paracatu? Achar"): quebre a página em `.`/`?`/`!` antes de usar.
- **checar_emendas.py**: mede a energia em cada emenda do corte e marca as que cortam fala.
- **animation-skills** (`ferramentas/animation-skills`, MIT): clipes prontos de vista explodida, rota no mapa 3D, gráfico, frase minimalista e outros. Ver a skill `animacoes-prontas`.
- **Catálogo de ideias**: `references/catalogo-animacoes.md` (60 animações de texto, transições, SFX + texto, estilos, ganchos). Consulte para variar a edição de cada vídeo.
- **batida/** (MIT, Mateus Nogueira): `analisar_batida.py`, `ataques.py`, `testar_sincronia.py` para cortes na batida.
- **cortar_energia.py**: acha pausas pela energia do áudio (10 ms) e corta sem pegar palavra; `--remover` para takes ruins; `--render` gera o vídeo cortado e `palavras.json`.
- **Whisper** (`stable_whisper` em `ferramentas/.venv-voz/`): transcrição por palavra.
- **alinhar_pausas.py**: tempo por palavra a partir do texto da narração + MP3 (pausas do ffmpeg + sílabas), para quando não há Whisper nem tempos da ElevenLabs. Saída no formato `[{w, s, e}]`.
- **faster-whisper** (`ferramentas/.venv-whisper/`, Python 3.12) + `ferramentas/tr_words.py <audio> <saida.json>`: tempo por palavra em JSON `[{w, s, e}]` para narração gerada. Decodifica pelo ffmpeg (o `av` instalado não aceita `metadata_errors`).
- **LegendaSync** (`ferramentas/remotion/src/LegendaSync.tsx`): legenda sincronizada com esse JSON (blocos de até 3 palavras, palavra falada em destaque, palavras-chave em laranja). Use em toda composição narrada.
- **Remotion** (`ferramentas/remotion/`, Node 26): animações de texto, cards, listas e legendas em React. Composições em `src/`, registradas em `src/Root.tsx`. Render: `cd ferramentas/remotion; npx remotion render src/index.ts <Composicao> <saida.mp4> --props='{...}'`. Prévia interativa: `npm run studio`. Exemplo pronto: `TextoTeste` ("cada palavra sobe"). Gere overlays com fundo transparente (`--codec=prores --prores-profile=4444` ou sequência PNG) e componha sobre o vídeo com ffmpeg.
- **yt-dlp** (`python -m yt_dlp`): baixar referências só para estudo, com autorização do usuário, em `edicoes/referencias/` (não republicar).

## Padrão aprovado pelo usuário (01/12/2026, após o ed001 ser achado "fraco")
- **Identidade (padrão laranja, estilo @gabeberaldo):** fundo claro `#F3F3F1` com grade de pontos `#E2E2DE`; texto preto `#111111`; destaque laranja `#FF5A1F` (ícones, selos, tarjas, palavra-chave); cards brancos `#FFFFFF` com borda `#E2E2DE`; blocos escuros (terminal, código) em `#111111`. Fonte: Inter Tight.
  - **Cabeçalho:** rótulo pequeno minúsculo peso 300 (`#3A3A3A`) + título grande peso 600, letter-spacing apertado; selo laranja redondo com número quando for lista.
  - **Listas:** ícone em quadrado arredondado laranja no item atual (os anteriores ficam pretos), nome peso 600 e descrição peso 300 cinza.
  - **Frases de impacto:** caixa alta com contraste de peso (linha fina 300 + linha pesada 800); palavra principal branca em tarja laranja.
  - **Topo:** pílula branca com ponto laranja e o nome da série/episódio. Logo/avatar do usuário em `recursos/marca/`; nunca alterar a logo.
- **Algo novo na tela a cada 1–2 s.** Nunca 4+ s só de rosto com legenda.
- **Split tela na maior parte:** card animado grande em cima (metade), rosto embaixo; tela cheia de rosto só em momentos de emoção/ênfase.
- **Mostrar prova** do que é dito (UI fake de app, timeline, antes × depois, listas que montam).
- **Imagem real em toda cena:** sempre que o vídeo falar de um produto, ferramenta, marca ou pessoa, mostrar o visual real dele: logo oficial, mascote, print da tela, foto do produto, avatar do autor (ex.: GitHub `avatars.githubusercontent.com`, pasta `assets/` do repositório, newsroom/press kit, site oficial). Buscar antes de montar as cenas, salvar em `public/<video>/` e conferir cada imagem. Só usar imagens que existem de verdade; nunca inventar logo. Texto + card genérico sozinho deixa o vídeo fraco.
- **Estímulo constante:** algo novo entrando na tela a cada 1–2 s (imagem, número subindo, ícone, selo, zoom), com som casado.
- **Legenda variada:** 2–3 estilos de animação do catálogo (não um só), palavra-chave na cor de destaque.
- **Ritmo:** zooms fortes (até 130%) em ênfases, transições com motion blur, shake leve em impactos; abertura com animação forte (ex.: placar de aeroporto, kinetic empilhado).
- **Som:** cada animação com seu som casado, **mas trilha bem baixinha e efeitos discretos — nunca atrapalhar a voz.** Voz sempre em primeiro plano.

## Pedidos do usuário de 12–13/12/2026 (valem para os próximos vídeos)
- **Mais estímulo:** gancho emocional forte nos 2 primeiros segundos, corte ou elemento novo a cada 1,5–2 s, punch-in com tremida nas ênfases, efeito sonoro casado, loops abertos.
- **Mais demonstração visual:** mostrar a coisa acontecendo (antes e depois, a IA respondendo, gráfico, a peça por dentro), menos texto parado; gravação de tela real em boa resolução onde der.
- **Aparelhos em foto realista** gerada no Gemini com os prompts que você escreve (mesmo estilo, fundo cinza claro, sem texto); desenho em código só para esquema de circuito. Modelo de prompt em `references/curso-eletrica.md`.
- **Prints de app** com pelo menos 1000 px de largura e sem zoom grande por cima (no vídeo Muse ficaram borrados).
- **Curso/aula:** metodologia em `references/curso-eletrica.md` (retomar a aula anterior, analogia antes do termo, uma ideia por tela, conta com números na tela, resumo de 1 frase).

## Referências de estilo
- `references/pesquisa-2026-12.md`: pesquisa de dez/2026 (zonas seguras, corte por energia, ducking, o que não vale a pena, repositórios para consultar antes de criar do zero).
- `references/numeros-varg.md` (MIT, vargHQ): tabela de números padrão de corte, legenda, ritmo e som, com quando mudar cada um.
- `references/design-rules-haidrrrry.md` e `references/motion-patterns-haidrrrry.md` (MIT): regras de cor/tipo/ritmo e receitas de animação Remotion (contadores, entradas, holds). Consulte ao criar cards novos.
- `references/curso-eletrica.md`: aulas narradas do curso de elétrica (metodologia, fotos do Gemini, peças `Foto`, `Punch`, `Legenda`, sons e alinhamento da narração).
- `references/estudo-estilo-reels.md`: split tela card+rosto, palavra-chave colorida, listas montando com a fala, pares som+animação de texto, catálogo de 60 animações de texto e as 5 ferramentas (Remotion, FFmpeg, Whisper, yt-dlp, Hyperframes). Leia antes do plano de edição (etapa 4).

## Dicas
- Áudio é o que mais segura a pessoa: priorize voz limpa e sem silêncio antes de enfeitar.
- Se algum recurso (fonte, música, efeito) vier de fora, registre a licença antes de usar.
- Melhorias que virarem padrão: atualize esta skill e o `AGENTS.md`.
