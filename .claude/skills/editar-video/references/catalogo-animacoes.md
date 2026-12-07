# Catálogo de animações e técnicas de edição


Convenções deste arquivo:
- A **lista numerada e os nomes** de cada item foram lidos no último quadro do próprio reel (grade ou índice) ou na legenda. São fiéis.
- A **descrição visual** de cada item das 3 partes de "animações de texto" é **inferida do nome + miniatura da grade** (não vi cada animação rodando, só a miniatura). Itens assim estão marcados com (inf.). Onde a legenda traz o prompt dele, está marcado (legenda).
- "Como fazer no Remotion" são ideias minhas.
- Duração e som só aparecem quando eu vi ou li; senão fica "não informado".

## Referências


Padrão visual dos reels de lista (útil para imitar o formato): fundo claro cinza-degradê ou laranja saturado, título "N coisas de X" com "claude" em laranja, selo "salva pra usar depois", logo manuscrita no canto, **índice numerado à esquerda que vai acendendo item a item** enquanto um cartão preto à direita mostra a demo (contador "03/10" no canto do cartão); no fim, **grade 4x5 com todas as demos e legenda numerada** (frame para screenshot/salvar) e depois um cartão de fechamento "gostou? salva esse vídeo" com contadores de perfil animando.

---

## 1. Animações de texto (60 itens, 3 partes de 20)

Todas "feitas só pedindo pro Claude, sem abrir o After Effects". Uso: escolher uma, descrever o efeito ao Claude; ele monta na fonte e cores do usuário. Cartões da grade: fundo preto, texto branco com acento laranja.

### Parte 1 (post 1, ~48 s, ~2,2 s por item)

1. **máquina de escrever**: letras aparecem uma a uma com cursor. (inf.) Remotion: `text.slice(0, Math.floor(frame/ritmo))` + cursor piscando com `Math.floor(frame/8)%2`.
2. **fade up**: texto sobe poucos px enquanto vai de opacity 0 a 1. (inf.) Remotion: `interpolate(frame,[0,15],[24,0])` em translateY + opacity.
3. **blur in**: texto entra desfocado e foca. (inf.) Remotion: `filter: blur(${interpolate(frame,[0,18],[16,0])}px)` + opacity.
4. **espaçamento abrindo**: letter-spacing começa apertado e abre (miniatura "espaço" com letras bem espaçadas). (inf.) Remotion: interpolar `letterSpacing` de -0.05em a 0.4em.
5. **marca-texto**: barra laranja passa por trás de "destaque" como marcador. (inf.) Remotion: div atrás com `scaleX` 0→1, `transformOrigin: left`.
6. **palavra por palavra**: frase "faz isso brilhar" onde a última palavra ganha caixa laranja. (inf.) Remotion: `words.map` com delay por índice (stagger) + caixa de fundo que entra na palavra-alvo.
7. **contador**: número sobe até valor final ("9.904+"). (inf.) Remotion: `Math.round(interpolate(frame,[0,45],[0,9904],{easing: Easing.out(Easing.cubic)}))` + `toLocaleString('pt-BR')`.
8. **embaralhar**: letras trocam por caracteres aleatórios até travar ("CÓDIGO"). (inf.) Remotion: por letra, antes do frame de travar, sortear char com `random(seed+frame)`.
9. **glitch rgb**: separação de canais vermelho/ciano com tremida ("GLITCH"). (inf.) Remotion: 3 cópias do texto com `mix-blend-mode: screen`, deslocamentos x pseudoaleatórios em poucos frames.
10. **letras virando**: cada letra gira (flip) revelando a final ("VIRA"). (inf.) Remotion: `rotateX` por letra de 90→0 com stagger.
11. **onda**: letras sobem e descem em onda ("ondinha"). (inf.) Remotion: `translateY = Math.sin(frame/6 + i*0.5)*amp`.
12. **texto partido**: palavra cortada em duas metades que deslizam e se juntam ("PARTE"). (inf.) Remotion: duas cópias com `clip-path` superior/inferior e translateX opostos que convergem.
13. **texto em 3d**: texto com profundidade extrudada ("PROFUNDO"). (inf.) Remotion: empilhar N cópias com `translateZ`/offset e sombra, ou `text-shadow` multicamada; rotateY leve.
14. **preenchimento líquido**: contorno do texto vazio enche como líquido ("ENCHE"). (inf.) Remotion: texto outline + camada preenchida com `clip-path` subindo (`inset(${100-p}% 0 0 0)`) e onda SVG na borda.
15. **marcador revelando**: barra laranja larga que depois revela o texto. (inf.) Remotion: barra com scaleX 0→1 e depois sai pelo outro lado, texto aparecendo por máscara.
16. **pulo com desfoque**: texto ("pula") salta com blur de movimento vertical. (inf.) Remotion: `spring` em translateY + `blur` proporcional à velocidade.
17. **zoom tremido**: "BOOM" entra com zoom e shake. (inf.) Remotion: `scale` 0.6→1.1→1 com spring + translate aleatório decaindo (`random`).
18. **riscar e girar**: palavra ("barato") riscada por uma linha e troca girando. (inf.) Remotion: linha com `scaleX` + depois `rotateX` trocando a palavra.
19. **rabisco subindo**: palavra ("cria") com rabisco/traço que sobe. (inf.) Remotion: path SVG com `strokeDashoffset` animado + translateY.
20. **contorno 3d**: contorno de letra com profundidade ("NÍVEL"). (inf.) Remotion: `-webkit-text-stroke` + sombras deslocadas em diagonal.

### Parte 2 (post 2, ~48,7 s)

1. **máscara subindo**: linhas de texto emergem de uma máscara (overflow hidden) de baixo pra cima ("mostra / pra que veio"). (inf.) Remotion: container `overflow:hidden`, texto com translateY 100%→0 por linha.
2. **pop por letra**: cada letra "pipoca" com escala ("apa..."). (inf.) Remotion: spring de scale por letra com stagger.
3. **caça-níquel**: letras rolam verticalmente como roleta até parar. (inf.) Remotion: coluna de caracteres com translateY e easing de desaceleração, parada escalonada.
4. **neon acendendo**: texto ("aberto") acende com tremida de luz. (inf.) Remotion: opacity em passos aleatórios (flicker) + `text-shadow` laranja crescente.
5. **brilho passando**: faixa de luz atravessa a palavra ("brilha"). (inf.) Remotion: `background: linear-gradient` com `background-clip:text` e `backgroundPosition` animado.
6. **contorno se desenhando**: contorno do texto é traçado. (inf.) Remotion: SVG text com `strokeDasharray/strokeDashoffset`; [miniatura quase invisível, nome lido].
7. **cortina abrindo**: bloco laranja abre revelando texto (miniatura mostra retângulo laranja). (inf.) Remotion: dois painéis com scaleX/translate para fora, `clip-path` no texto.
8. **fatiado**: texto cortado em fatias horizontais que se deslocam e alinham. (inf.) Remotion: N cópias com `clip-path: inset` de faixas e translateX alternado que zera. [miniatura ilegível]
9. **letras se encaixando**: letras chegam de fora e encaixam na posição. (inf.) [miniatura ilegível] Remotion: cada letra com offset/rotação aleatória (`random`) → 0 via spring.
10. **explosão de letras**: letras espalham/estouram a partir do centro. (inf.) [miniatura escura] Remotion: por letra, vetor aleatório de saída, `interpolate` de posição, rotate e opacity.
11. **digita e corrige**: digita errado, apaga e escreve certo ("é fácil"). (inf.) Remotion: máquina de estados por frame com string alvo errada → backspace → certa.
12. **legenda karaokê**: palavra atual destacada em laranja enquanto a frase corre ("fala que eu legendo"). (inf.) Remotion: tempos por palavra do JSON de transcrição; cor/caixa na palavra ativa.
13. **foco que anda**: desfoque na frase inteira exceto a palavra em foco, que muda ("foco no detalhe"). (inf.) Remotion: blur por palavra = função da distância ao índice ativo, índice avança por tempo.
14. **efeito rastro**: texto deixa cópias fantasma atrás ao se mover ("rastro"). (inf.) Remotion: N cópias com delay temporal e opacidade decrescente (`useCurrentFrame` - k).
15. **carimbo**: texto bate na tela com escala grande→1, rotação leve, borda ("aprovado"). (inf.) Remotion: spring forte de scale 2→1 + shake curto + borda; som de carimbo combina.
16. **texto em círculo**: frase girando em volta de um círculo. (inf.) Remotion: SVG `textPath` num círculo com `rotate` contínuo.
17. **letreiro correndo**: faixa de texto repetida rolando na horizontal (ticker). (inf.) Remotion: duas cópias `translateX(-(frame*v)%largura)`.
18. **cubo girando**: palavras em faces de um cubo 3D que gira ("posta"). (inf.) Remotion: `perspective` + `rotateX` por face (90° cada) com `transformStyle: preserve-3d`.
19. **imagem dentro do texto**: letras grandes ("SOL") preenchidas com imagem/vídeo. (inf.) Remotion: `background-clip:text` com imagem ou `mask`/`mix-blend-mode` sobre vídeo.
20. **atravessar a tela**: palavra ("chegou") cruza a tela de ponta a ponta. (inf.) Remotion: translateX de -100% a 100% com ease, motion blur horizontal.

### Parte 3 (post 3, ~48,2 s)

1. **placar de aeroporto** (legenda): "cada letra gira pelo alfabeto até travar na certa, uma depois da outra". Remotion: por letra, ciclar índice do alfabeto e travar com stagger; opcional flip vertical (rotateX).
2. **pixel virando nítido**: texto começa pixelado e fica nítido. (inf.) Remotion: renderizar pequeno e escalar com `image-rendering: pixelated`, ou SVG `feFlood/feComposite` com mosaico decrescente.
3. **letreiro em perspectiva**: texto sobe inclinado em 3D estilo crawl ("um vídeo sem legenda, ninguém"). (inf.) Remotion: `perspective` + `rotateX(55deg)` + translateY animado.
4. **elástico**: palavra ("estica") estica e volta. (inf.) Remotion: `scaleX` com spring de baixo damping, overshoot.
5. **palavra gigante**: letra/palavra enorme recortada ocupando a tela ("A"). (inf.) Remotion: font-size > viewport + `overflow:hidden` + translate lento.
6. **kinetic empilhado**: palavras empilhadas entram em sequência (typografia cinética). [miniatura escura] (inf.) Remotion: `Sequence` por palavra com tamanhos diferentes e alinhamento em coluna.
7. **letras caindo**: letras caem com gravidade e quicam ("gravidade"). (inf.) Remotion: spring/bounce em translateY por letra com stagger.
8. **sombra longa**: texto ("sombra") projeta sombra longa diagonal laranja. (inf.) Remotion: `text-shadow` empilhado (N passos 1px) crescendo com o frame.
9. **degradê passando**: gradiente colorido corre pelo texto ("degradê"). (inf.) Remotion: `background-clip:text` + `backgroundPosition` animado.
10. **íris abrindo**: círculo cresce revelando a palavra ("abriu") (miniatura laranja). (inf.) Remotion: `clip-path: circle(${r}%)` animado.
11. **troca de palavras**: palavra em caixa laranja troca por outra ("feito com claude"). (inf.) Remotion: slot com overflow hidden; palavra sai pra cima, nova entra de baixo.
12. **sublinhado desenhando**: sublinhado traçado sob a palavra ("importante"). (inf.) Remotion: SVG path com dashoffset ou barra scaleX.
13. **reflexo no chão**: texto com espelho invertido e fade embaixo ("reflexo"). (inf.) Remotion: cópia `scaleY(-1)` com `mask-image: linear-gradient`.
14. **tinta escorrendo** (legenda): "pingos que saem das letras e se juntam como líquido". Remotion: gooey filter SVG (`feGaussianBlur` + `feColorMatrix`) com círculos caindo das letras.
15. **código matrix**: chuva de caracteres que forma a palavra ("código"). (inf.) Remotion: colunas de chars caindo e travando na letra-alvo (como embaralhar, vertical).
16. **lupa passando** (legenda): "uma lente atravessa a frase e aumenta só o trecho embaixo dela" ("o segredo tá no detalhe"). Remotion: círculo com `clip-path` mostrando cópia ampliada (`scale 1.6`) do texto, círculo transladando.
17. **adesivo**: palavra ("adesivo") vira sticker com borda branca e leve rotação, aparecendo com pop. (inf.) Remotion: stroke grosso branco + sombra + spring de scale/rotate.
18. **caixa se desenhando**: caixa laranja desenhada em volta/atrás do texto ("destaque"). (inf.) Remotion: borda via SVG rect dashoffset, depois preenchimento.
19. **cor por letra**: cada letra assume uma cor em sequência ("colorido"). (inf.) Remotion: cor por índice com `interpolateColors` e stagger.
20. **corte diagonal**: palavra ("corte") cortada por linha diagonal, metades deslizam. (inf.) Remotion: duas cópias com `clip-path: polygon` diagonal e translate opostos.

---

## 2. Transições

Princípio: "Transição boa não chama atenção pra ela. Leva o olho pro próximo plano."

### 4 transições de motion (post 4, ~36,5 s, ~9 s por item; demos com cartões "cena 1 → cena 3", relógio, vinil, "sem corte")
Como pedir ao Claude:
1. **corte seco**: "corta na batida da trilha". O Claude mede o BPM e acha o ponto sozinho. Remotion: calcular BPM/beats do áudio (ex.: `@remotion/media-utils` `getAudioData` + detecção de pico) e trocar `Sequence` exatamente no frame do beat; sem animação.
2. **chicote** (whip pan): "desfoque só na direção do movimento, mais forte no meio". Remotion: deslocar horizontalmente as duas cenas com easing in-out e aplicar blur direcional (SVG `feGaussianBlur stdDeviation="x 0"`) cujo valor cresce até o meio (`Math.sin(p*Math.PI)`).
3. **match cut**: dizer qual forma se repete. Exemplo visto: círculo → sol → vinil → relógio (círculo laranja vira disco de vinil, relógio). Remotion: duas cenas onde o elemento tem mesma posição/tamanho no último/primeiro frame; interpolar a forma (cross-fade/morph) sem cortar o centro.
4. **one take** (rótulo "sem corte"): escolher um elemento para ser a "porta" (uma letra, um objeto) e a câmera atravessa. Remotion: `scale` enorme (30x+) centrado na "porta" com `transformOrigin` nela, e a próxima cena emerge de dentro dela (scale decrescente).
Som: não informado.

### 6 transições de motion · parte 2 (post 5, ~42,6 s, ~7 s por item; demos com imagens cinematográficas em tom laranja: envelope pegando fogo, rosto atrás de vidro, busto grego entre papéis, cavalo de poeira, painel em palco, mãos tocando)
Prompts; fechar sempre com: **"faz em WebGL, com desfoque de movimento"**. Três delas também aparecem "fora do quadro", trocando a tela inteira.
1. **Fogo**: "queima a cena a partir de um canto, com a borda em brasa e faíscas subindo". Remotion: shader/canvas com máscara de ruído (noise threshold) crescendo do canto; borda com gradiente laranja→preto brilhando; partículas subindo.
2. **Vidro canelado**: "passa um vidro canelado na frente e troca a cena atrás dele". Remotion: faixa vertical com ripas, cada ripa refratando (deslocamento x de pixel por ripa via displacement/WebGL); cena trocada enquanto a faixa cobre.
3. **Rasgo de papel**: "rasga a tela de cima até embaixo, com a fibra do papel aparecendo na borda". Remotion: máscara de borda irregular (path com ruído) avançando; textura de fibra branca na borda; duas metades se afastando.
4. **Poeira**: "desfaz a imagem em grãos levados pelo vento e monta a próxima com eles". Remotion: sistema de partículas (canvas/WebGL) amostrando pixels da cena A e reagrupando na B; vento = deslocamento x com ruído.
5. **Painel giratório**: "corta a tela em ripas verticais que giram uma depois da outra". Remotion: N colunas com `rotateY` 0→180° e stagger, frente = cena A, verso = cena B.
6. **Estilhaço**: "trinca a tela a partir de um ponto, segura um instante e estoura em câmera lenta". Remotion: Voronoi/triângulos a partir do ponto, pausa curta, cada pedaço com vetor, rotação e gravidade, em slow-mo (interpolação com easing).
Som: não informado.

---

## 3. Combinações de soundFX + texto (post 6, ~22,9 s, 7 itens de ~3 s)

Método: o Claude "desmontou o vídeo original quadro a quadro" para achar o instante exato de cada som e o tempo de cada palavra, depois refez na identidade dele. Os **7 sons estão num pack grátis em WAV** (link da bio, "arquivos"), com leia-me indicando o ponto exato de batida de cada som. Na edição: alinhar esse ponto com a entrada do texto. Formato visual: mockup de editor com prévia preta, e trilhas "texto" (laranja) e "som" (preto com forma de onda) com marcadores (losangos) na timeline.

Dica do ep. 4 (post 9): pedir pro Claude anotar o **ponto mais forte** de cada som; é nele que se encaixa o corte para o efeito bater junto com a imagem. A biblioteca dele tinha 37 sons extraídos de só 4 vídeos (um com música por baixo, ainda assim separado).

1. **cada palavra sobe + bipes**: "cada palavra sobe", a palavra sai de baixo, uma por vez, com um bipe a cada entrada. Remotion: stagger por palavra (translateY+opacity); `<Audio>` dentro de `<Sequence from={frameDaPalavra}>`.
2. **desliza pra esquerda + cliques secos**: texto entra deslizando da direita para a esquerda, cada trecho com clique seco. Remotion: translateX 100→0 com ease-out rápido; SFX curto no frame inicial.
3. **surge do desfoque + estalos**: "surge do desfoque", sai de blur forte para nítido, com estalos. Remotion: `blur(20px→0)` + opacity; som no início do desfoque.
4. **letras quicando + boing**: "letras quicando", cada letra quica; som de boing. Remotion: spring com baixo damping por letra, `<Audio>` no primeiro quique.
5. **desfoque por palavra + pings**: "desfoque por palavra", palavras ficam nítidas uma a uma, com pings. Remotion: blur por palavra decrescente por stagger; ping por palavra.
6. **letras piscando + faísca**: "letras piscando", flicker de opacidade por letra. (O usuário havia anotado "falhas"; no slide final leio "faísca".) Remotion: opacity em passos aleatórios (`random`) até estabilizar; som de faísca no início.
7. **desfoque aleatório + brilho cintilante**: letras saem do desfoque em ordem aleatória, com som de brilho cintilante. Remotion: blur por letra com delays aleatórios (`random(i)`); som sustentado cobrindo a revelação.

---

## 4. Estilos de animação (post 7, 17 s, ~1,1 s por estilo)

"10 estilos de animação pra criar no claude (pra viralizar)". Todos mostram **a mesma cena (carro vermelho flutuando/subindo sobre uma cidade/palco)** reestilizada em cada estilo, num cartão vertical à direita com contador "NN/10" e índice à esquerda acendendo. Descrições abaixo vêm do que vi nos frames 03, 04, 06, 08 e 10; os demais, só do nome.
1. **pixel art**: cena em pixels, cidade noturna com HUD ("ROADSTER") estilo 8/16 bits. (visto)
2. **quadro-negro**: desenho de giz sobre fundo escuro. (só nome)
3. **esboço neon**: linhas finas brilhantes de carro sobre fundo preto, com halo dourado/âmbar. (visto)
4. **estilo ps2**: 3D baixo-poli com texturas de baixa resolução, carro rodando sobre edifícios. (visto)
5. **quadrinhos**: halftone/contorno de HQ. (só nome)
6. **vetor flat**: ilustração vetorial chapada, lua grande, nuvens, carro vermelho e silhuetas. (visto)
7. **estilo dan koe**: referência ao estilo visual do criador Dan Koe (minimalista). (só nome, estilo não visto)
8. **animação cgi**: render 3D realista, carro no ar sobre prédios com luz. (visto)
9. **estilo lego**: blocos de lego. (só nome)
10. **estilo zackd films**: carro vermelho facetado/low-poly em fundo azul claro, com poeira e sombra no chão (frame final antes do cartão de saída). Referência ao canal "zackd films"; não verifiquei o que o estilo é. (visto parcialmente)
Como fazer no Remotion: estes são **imagens/vídeos gerados por IA** (geração do Claude + modelos de vídeo), não efeito de composição. No Remotion: usar o clip gerado como `<OffthreadVideo>` e, só para o lado gráfico, o cartão com contador, o índice acendendo (stagger de opacity/cor) e a grade final. Para imitar sem IA: pixel art = canvas com `image-rendering: pixelated` + paleta reduzida; vetor flat = SVG; quadro-negro = fonte manuscrita + filtro de giz (`feTurbulence`).

---

## 5. Fluxo de edição com Claude (posts 9 a 18)

Premissa: ele grava, manda o bruto, **dirige e revisa**; o Claude executa. Série "Editando com o Claude" (ep.1: reel editado inteiro; ep.2: bruto vira reel; ep.3: pelo celular; ep.4: efeitos sonoros). Kit grátis na bio.

O que o Claude fez no bruto (post 10 e 12):
- escolhe o **melhor take de cada frase**;
- **corta pausas** e tentativas erradas (no ep. do bastidor: ouviu 7 min de takes, manteve a melhor versão de cada fala, cortou antes dele virar pra tela);
- **copia a cor** de uma foto de referência, pixel por pixel (color match);
- **limpa o áudio**;
- monta a **legenda com destaques e um clique em cada destaque**;
- **sincroniza legendas**, monta o **cartão do perfil** e coloca **efeitos sonoros**;
- tudo em formato "bruto em cima, editado embaixo" (comparação lado a lado, 9:16 dividido).

As "4 coisas" que ensinou ao Claude (post 13, usadas no vídeo editado):
1. **Grade da área segura**: guia das zonas seguras do Reels para posicionar legendas e elementos. Remotion: componente de guia (overlay) para dev; usar constantes de margens seguras (ex.: topo ~14%, base ~20-25%).
2. **Bolinha com e sem motion blur** ("com princípios" x "sem princípios"): demo comparando uma bola com motion blur + curva (30 fps, suave) contra outra linear e travada (~6 fps, "tão travado"). Controles visíveis: "MOTION BLUR / CURVA / ANCHOR POINT". Lição: sempre usar easing (curva), motion blur e anchor point correto. Remotion: `@remotion/motion-blur` (`<Trail>`/`CameraMotionBlur`) e `Easing`/`spring` em toda animação; definir `transformOrigin` explícito.
3. **Brand book**: cores, fontes e logo do criador passados ao Claude, que aplica em tudo.
4. **Biblioteca de animações**: painel "BIBLIOTECA DE ANIMAÇÕES" com abas Todas (11), Aprovadas (8), Descartadas (2); ele aprova/descarta as que servem e o Claude só usa as aprovadas. Remotion: manter pasta de componentes de texto aprovados + um índice (nome, uso, parâmetros).

Outros detalhes visuais vistos no vídeo do post 13: layout **dividido**, animação/painel em cima (fundo claro) e apresentador embaixo; legenda em **palavra única grande** centrada no peito ("brand"); cortes rápidos.

Ep. 3 (post 14): o trabalho pesado roda no computador, o celular só dá ordens (conexão remota); 3 erros que derrubam a conexão. Ep. 2 (post 15): o que precisa estar instalado e onde ficam os arquivos para o Claude achar o material sozinho. Posts 11 e 18: legenda, corte e áudio são as três etapas que ele mais delega ("parei de fazer na mão o que dava pra pedir").

---

## 6. Outros

### 15 ganchos visuais que param o scroll (post 8, ~20,7 s, ~0,9 s por item; "com exemplos reais": cada item mostra um trecho de reel de outro criador)
Lista lida do índice: 01 entrada deslizando; 02 zoom out rápido; 03 objeto como microfone; 04 virada do notebook; 05 câmera se afastando; 06 falar na frente do assunto; 07 fone com fio de microfone; 08 câmera girando; 09 sequência de close-ups; 10 objeto como metáfora; 11 tela dividida com lousa; 12 cronômetro de verdade; 13 fazer outra coisa falando; 14 falar dirigindo; 15 andar até a câmera falando.
Como fazer no Remotion: são hooks de **gravação/enquadramento** (não efeitos); no Remotion o que dá para reproduzir é 01 (translateX do clipe de entrada), 02 e 05 (`scale` com ease-out sobre o vídeo), 08 (rotate leve), 09 (sequência de `Sequence` curtos com zooms), 11 (layout dividido 50/50) e 12 (cronômetro em overlay com `frame/fps`).
Existem posts parecidos mais antigos (5 ganchos visuais, dois posts "gancho visual") e "CPS (Cortes Por Segundo)":  ,  ,  (não aprofundados; só legenda lida: ritmo de cortes por segundo = retenção).

### Prompt Motion (post 19)
Site para criar movimentos de câmera com IA (para o modelo Kling). Só legenda lida; vídeo não analisado a fundo.

---

## Contagem

- Posts analisados: 19. Com quadros do vídeo vistos: posts 1 a 8 e 13 (9 posts). Só pela legenda: posts 9 a 12 e 14 a 19 (10 posts).
- Animações de texto: 60 (20 + 20 + 20).
- Transições: 10 (4 + 6).
- SFX + texto: 7.
- Estilos de animação: 10.
- Ganchos visuais: 15.
- Fluxo de edição: 9 ações do Claude no bruto + 4 "coisas" ensinadas + 4 episódios.

## O que NÃO consegui ver

- A **animação rodando** de cada um dos 60 textos (só a miniatura da grade final e o nome). Descrições marcadas (inf.) são dedução. Algumas miniaturas ilegíveis/escuras: parte 2 itens 6, 8, 9, 10; parte 3 item 6.
- Durações exatas por animação (só estimei pelo tempo total do reel dividido pelos itens).
- **Som** das transições e dos textos: o navegador estava sem reprodução de áudio; os nomes dos sons do pack vêm dos slides (bipes, cliques secos, estalos, boing, pings, faísca, brilho cintilante).
- Estilos 2, 5, 7, 9 do reel de estilos (só nome) e o conteúdo real do estilo "dan koe".
- "6 transições parte 1" e "soundFX + texto parte 2": não encontrados no perfil.
- Reprodução contínua do vídeo não funcionou no navegador embutido; usei salto para quadros específicos (um por carregamento), então efeitos que mudam rápido podem ter detalhes que não vi.
