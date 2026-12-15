# Vídeo de divulgação narrado (sem rosto): padrão aprovado

Modelo aprovado pelo usuário em 10/12/2026 ("Agora ficou top!!!!"): `ferramentas/remotion/src/Duet.tsx` (Claude Duet, 37 s).
Outros exemplos: `Top5.tsx` (ranking de repositórios com logos, aprovado), `Muse.tsx`, `Promo.tsx` (este último exporta os componentes base `C`, `F`, `s`, `useSp`, `clamp`, `Bg`, `Kin`, `Wipe`).
Aulas do curso de elétrica (`EletricaAula1` a `6` e `EletricaInterruptor`): ver `curso-eletrica.md` (metodologia, fotos do Gemini, punch-in, legenda própria).

Use quando o pedido for um vídeo sobre um produto, ferramenta, notícia ou lista ("faz um vídeo sobre X"), com narração gerada e sem gravação do usuário.

## Fluxo

1. **Pesquisar em fonte oficial.** Página do produto, anúncio, newsroom. Confirme o que já está disponível no Brasil, para quem e quanto custa. Nada de número ou recurso que a fonte não diz. Anote as fontes no `roteiro.md`.
2. **Buscar as imagens reais antes de escrever as cenas** e salvar em `ferramentas/remotion/public/<video>/`:
   - Prints oficiais do app: API pública da App Store, `https://itunes.apple.com/search?term=<nome>&entity=software&country=br` (ou `lookup?id=<id>&country=br`). Os campos `screenshotUrls` e `artworkUrl512` dão os prints e o ícone; troque o tamanho no fim da URL por `1290x2796bb.jpg` para alta resolução.
   - Imagem da notícia: `og:image` e imagens do anúncio oficial (ex.: mascote Jolly da Muse no about.fb.com).
   - Logos de marcas: `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://<dominio>&size=256`. Confira cada uma: `gmail.com` devolve o "G" do Google (use `mail.google.com`) e alguns sites devolvem ícone minúsculo (use o domínio com `www.`).
   - Repositórios: avatar do autor ou organização no GitHub e imagens da pasta `assets/` do repositório.
   - Monte uma folha de prévia com ffmpeg (`hstack`/`vstack`) e olhe antes de usar. Só imagem que existe de verdade; sem logo própria, use a da organização que publicou e diga isso.
3. **Roteiro de 30–40 s** em `divulgacao/<video>/roteiro.md`: gancho forte nos 3 primeiros segundos, uma ideia por frase (cada frase vira uma cena com uma imagem), fim com "Comenta <PALAVRA> que eu te mando o link!". Tabela trecho → imagem.
4. **Narração na ElevenLabs**: voz "Roberta - Smooth and Confident" (`RGymW84CSmfVugnA5tvA`), modelo Eleven v4, tags `[excited]` no início e antes do fechamento. Com o conector da ElevenLabs, gere por ele (1 take; diga antes quantos créditos vai gastar, ~0,5 por caractere). Sem o conector, gere pelo navegador; o download costuma falhar pelo navegador automatizado. Se o MP3 não puder ser baixado daí, peça ao usuário para baixar pelo Histórico e mandar o arquivo (ou subir no Google Drive). Mova para `public/voz-<video>.mp3`.
5. **Tempo por palavra:** se a ElevenLabs devolveu o tempo de cada palavra, use. Se não, transcreva: `ferramentas/.venv-whisper/Scripts/python -I ferramentas/tr_words.py <audio.mp3> ferramentas/remotion/src/<video>-palavras.json` (faster-whisper `small`, decodifica pelo ffmpeg). Corrija só a grafia de nomes (Claude, Karpathy, REA…), juntando palavras quebradas ("e" + "-mail"), sem mexer nos tempos.
   Sem Whisper (modelo não baixa), alinhe pelo texto: `python3 ferramentas/alinhar_pausas.py narracao.txt voz.mp3 src/<video>-palavras.json` (acha as pausas e casa cada frase com o trecho falado). Confira a lista de frases que ele imprime.
6. **Montar a composição** com os tempos das palavras (nunca segundos chutados): cada cena começa na primeira palavra da frase, e cada elemento entra no segundo em que a palavra correspondente é falada.
7. **Prévia em folha:** `npx remotion still <Id> <png> --frame=N --scale=0.3` em um quadro por cena, juntando com `hstack`. Olhe: texto estourando a tela, logo errada, sobreposição com a legenda.
8. **Render e áudio:** `npx remotion render <Id> bruto.mp4`, depois `loudnorm=I=-14:TP=-1:LRA=11` (AAC 192k, 48 kHz) e conferência com `ebur128`. Saída em `divulgacao/<video>/<nome>.mp4`. Mande com SendUserFile e o texto do post (com hashtags).

## Ritmo e estímulo (pedido do usuário em 12/12/2026, vale para todos os vídeos)
"Precisamos de mais estimulantes de dopamina nos vídeos" e "mais gancho emocional":
- **Gancho emocional forte nos 2 primeiros segundos** (medo, surpresa, curiosidade), não só informativo.
- **Algo muda a cada 1,5–2 s**: corte, foto nova, selo, número, zoom.
- **Punch-in com tremida** nas palavras de impacto (ver `Punch` em `EletricaAula6.tsx`).
- **Efeito sonoro casado** em cada entrada (`recursos/sfx`: whoosh, impacto, pop, clique, ding, buzz, tick).
- **Loops abertos**: prometer o que vem a seguir ("no fim eu te mostro…", "na próxima aula…").

"Mais demonstrações visuais": mostrar a coisa acontecendo (a IA respondendo, antes e depois, gráfico subindo, a peça por dentro, o disjuntor desarmando) em vez de texto parado. Use gravação de tela real em boa resolução onde der.

## Peças que funcionaram (Duet.tsx)

- **Celular com print real** (`Phone`): borda preta de 10 px, raio 60, sombra; entra subindo com leve rotação; zoom lento (1 → 1,3) focando a parte que a fala cita.
- **Selos** (`Selo`): pílula laranja ou preta, peso 800, levemente girada (−6° a 4°), entra com mola na palavra falada. 1–2 por cena, um em cima e um embaixo do celular.
- **Logos entrando com o nome** (`Logo`): quadrado branco arredondado que gira e cresce no segundo em que o nome é falado.
- **Contador** subindo até o número falado ("+6.000 apps"), em laranja gigante.
- **Notificação falsa do app** com o ícone real, quando a fala diz que o app "vem até você".
- **Toque animado**: círculo laranja que expande sobre o botão citado ("Send").
- **Abertura:** ícone oficial grande com brilho laranja pulsando + frase de impacto (`Kin`, linha fina 300 + tarja 800) + selo "🇧🇷 já chegou no Brasil" quando for o caso. Tarja com no máximo ~16 caracteres em `size` 96, senão estoura a largura.
- **Fechamento:** ícone + "COMENTA" + palavra-chave na tarja laranja pulsando.
- **Pop** (`pop.wav`, volume 0,18) em cada momento em que algo novo entra; whoosh na troca de cena; impacto na abertura e no último bloco; trilha `cur_uplifting.wav` a 0,07.
- **Pílula no topo** com ponto laranja ("novo da Anthropic", "top 5 skills do GitHub").
- **Legenda sincronizada:** `LegendaSync` (`src/LegendaSync.tsx`) com o JSON do Whisper, `top={1480}` quando há celular na tela (o celular termina em ~1377 px). Blocos de até 3 palavras quebrando em pontuação ou pausa, palavra falada em escala 1,08, lista `KEYS` de palavras-chave em laranja.

## Erros que já aconteceram

- Legenda com tempo dividido por igual entre as palavras: fica dessincronizada. Sempre use o tempo real de cada palavra.
- Vídeo só com texto e cards genéricos: o usuário achou fraco. Toda cena precisa de imagem real.
- Imagem larga (tela 16:9) espremida num quadrado pequeno vira borrão: use o ícone oficial no lugar.
- Prints de app borrados no celular (vídeo Muse): os prints tinham ~544 px de largura e ainda levavam zoom de 1,25–1,45 no `Phone`. Use prints com pelo menos 1000 px de largura e evite zoom grande sobre eles.
- Aparelhos desenhados em código (disjuntor, DR) ficaram feios para o usuário: use foto realista do Gemini (ver `curso-eletrica.md`).
- `tw("comenta")` pegou "comentários" no meio do vídeo: a busca de palavra casa pelo começo, então passe o tempo mínimo (`tw("comenta", 108)`).
