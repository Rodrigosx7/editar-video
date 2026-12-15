# Curso de elétrica residencial em reels (narrado, sem rosto)

Série feita em 13–14/12/2026 para o @napraticaofc: aulas curtas (70–100 s), voz Roberta, fundo claro do padrão laranja.
Composições prontas em `ferramentas/remotion/src/`:

| Composição | Tema | Duração |
|---|---|---|
| `EletricaAula1` | tensão, corrente, potência (lei de Ohm) | 69,6 s |
| `EletricaAula2` | choque: quem machuca é a corrente | 86,5 s |
| `EletricaInterruptor` | aula prática: lógica do interruptor + lâmpada e como ligar (fase + neutro) | 88,5 s |
| `EletricaAula3` | DR 30 mA ("o disjuntor não te salva"), DR aberto por dentro | 90,9 s |
| `EletricaAula4` | fio terra e tomada de 3 pinos (1ª aula com fotos do Gemini) | 87,3 s |
| `EletricaAula5` | bitola do fio; o disjuntor protege o fio | 100,2 s |
| `EletricaAula6` | circuitos separados (TUG/TUE, etiquetas no quadro) | 99,0 s |

Para começar uma aula nova, copie a `EletricaAula6.tsx` (a mais recente) e troque cenas, fotos e tempos.

## Metodologia (pedido do usuário: "Trabalhe bastante pra metodologia ficar boa de entender")
Cada aula segue a mesma ordem:
1. **Gancho** nos 2 primeiros segundos com uma situação real e um pouco de medo ou surpresa ("você no banho e a casa inteira apaga", "o disjuntor da sua casa não te salva de um choque").
2. **Retomada** da aula anterior em 1 frase.
3. **Título** da aula (`Kin`, "AULA N · TEMA").
4. **Analogia antes do termo técnico** (água na mangueira, estrada com pistas, rio transbordando), depois o nome certo.
5. **Uma ideia por tela.** Conta com os números na tela, somando ou dividindo junto com a fala (ex.: 5.500 W ÷ 220 V = 25 A).
6. Regra da norma (NBR 5410) quando houver, em cartões curtos.
7. **Resumo de 1 frase** no fim.
8. Chamada: "salva esse vídeo e me segue" e o tema da próxima aula (loop aberto para a próxima).

O texto do post (`texto-post.md`) leva o resumo em tópicos e os avisos de segurança do tema (desligar o disjuntor, testar antes de mexer, quando chamar um eletricista, limites do que foi mostrado, ex.: interruptor só para circuito fase + neutro).

## Imagens: fotos do Gemini para aparelhos, desenho só para esquema
Pedido do usuário (13/12/2026), depois de achar feios os aparelhos desenhados em código (disjuntor, DR):
- **Aparelhos e lugares** (tomada, plugue, quadro, disjuntor, chuveiro, cozinha) são **fotos realistas que o usuário gera no Gemini** com prompts que você escreve. Mesmo estilo em todas, fundo cinza claro, sem texto.
- **Desenho em código só para esquemas de circuito** (caminho da corrente, fios, analogias animadas).
- Por cima da foto vão as marcações animadas: anéis, setas, selos, X vermelho, brilho no ponto citado.

Modelo de prompt (uma linha de estilo + um prompt por foto, em inglês):

```
Estilo para todas: realistic photo, soft studio light, light gray background where there is a background, no text, no letters, no logos, vertical 9:16.
1. <assunto>: "<descrição do objeto e do enquadramento>, realistic photo, light gray background, vertical 9:16, no text, no letters, no logos."
```
Exemplo (aula 6): "Close-up of a row of white DIN-rail circuit breakers where all levers are up except one in the middle that is down (tripped), realistic photo, light gray background, vertical 9:16, no text, no letters, no logos."

Para a tomada brasileira, cite o padrão no prompt ("Brazilian wall socket (NBR 14136 standard, three round holes in a recessed hexagon shape)").
Antes de usar, **confira cada foto**: texto ou letra que apareceu, pino na posição errada, cor de fio errada (terra verde-amarelo). As fotos vieram em 941x1672; salve em `ferramentas/remotion/public/` como `a<aula>-<n>.png` (é o nome que as composições usam). Foto de aula anterior pode ser reaproveitada.

## Peças das composições
- `Foto`: cartão com borda branca e sombra; zoom lento (1 → 1,12–1,35) até o ponto `fx, fy` da imagem original; `children` em SVG nas coordenadas da foto para as marcações; `filtro` para piscar/escurecer (casa apagando).
- `Punch`: punch-in de 6% com tremida que some em ~18 quadros, disparado nos tempos da lista `PUNCH` (impactos da fala).
- `Selo`, `Titulo`, `Topo` (pílula + barra de progresso), `Kin`, `Wipe` (de `Promo.tsx`).
- `Legenda` própria: blocos de até 3 palavras quebrando em pontuação ou pausa > 0,3 s, palavra ainda não dita em 35% de opacidade, palavras-chave (`KEYS`) e números exatos (`EXATAS`) em laranja, `top={1480}`.
- **Som:** whoosh em cada troca de cena e impacto nas cenas fortes (lista `scenes`), pop quando algo entra, clique/buzz no disjuntor desarmando, ding em revelação, tick nos números; trilha `cur_uplifting.wav` a 0,07.
- **Tempos:** `tw("palavra", depois)` devolve o início da primeira palavra que **começa com** esse texto depois do segundo `depois`. Como casa por prefixo, passe sempre o tempo mínimo: `tw("comenta")` pegou "comentários" no vídeo da internet morta, e "1" casou "100.000" na aula 2.

## Narração e tempo das palavras
1. Escreva `narracao.txt` (texto da voz, com `[excited]` no início) e mostre a estimativa de créditos antes de gerar (~0,5 crédito por caractere pelo conector; uma aula de 90 s gastou 700–830).
2. Gere com o conector da ElevenLabs: voz **Roberta - Smooth and Confident** (`RGymW84CSmfVugnA5tvA`), modelo `eleven_v4`, 1 take.
3. Tempo por palavra: use o que a ElevenLabs devolver. Nas aulas não veio, então use `ferramentas/alinhar_pausas.py narracao.txt voz.mp3 <aula>-palavras.json -32 0.07` e confira a lista de frases que ele imprime. Depois troque na legenda os números por extenso por dígitos ("duzentos e vinte" → 220) e siglas faladas pela sigla ("dê-érre" → DR).
4. Arquivos de cada aula ficam juntos: `roteiro.md` (tabela cena → fala → visual, com os prompts das fotos), `narracao.txt`, MP3 da voz, JSON das palavras, composição, MP4 e `texto-post.md`.
