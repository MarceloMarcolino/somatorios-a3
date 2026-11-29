# Somatórios — Protótipo físico v0.3 (print-and-play)

Kit para **imprimir, montar e testar** o Somatórios como jogo de cartas físico, agora com **52 cartas**.
A v0.3 (29/11/2026) acrescenta ao baralho da v0.2 **16 cartas novas** nos 4 naipes:

- o **0**, carta de número (em pé, vale 0);
- as **cartas especiais < (menor), = (igual) e > (maior)**, que não têm número: **copiam** um;
- a regra da **divisão com 0**: se a conta for uma divisão e tiver 0 (0 ÷ 5 ou 12 ÷ 0), todas as pessoas perdem;
- a regra da **idade**: se a sua mão não tiver nenhuma carta de número, seu total na soma inicial é a sua idade.

> **A v0.2 continua intacta** em [`../Somatorios-fisico-v0.2/`](../Somatorios-fisico-v0.2/LEIA-ME.md): foi a versão enviada
> ao DOFF 2027 (o QR "manual" dos PDFs de lá aponta para o PDF da v0.2). O vídeo do QR "vídeo" também é da v0.2: ele não
> mostra as cartas novas, mas as regras que mostra continuam valendo.

---

## O que tem nesta pasta

| Arquivo | O que é | Como usar |
|---|---|---|
| `01_Cartas_e_Marcadores_A4.pdf` | 52 cartas (págs. 1–6), versos opcionais (pág. 7), marcador **Início da rodada** (pág. 8), cartas de ajuda **Sua vez** (pág. 9) | Imprima em **100%**; recorte nas marcas |
| `02_Mesa_e_Folha_de_Registro_A4.pdf` | Mesa (A4 paisagem), Folha de registro e Placar da turma | Mesa numa capa plástica; registros: várias cópias |
| `03_Manual_de_Regras_A4.pdf` | Manual de regras, **5 páginas** (a pág. 3, nova, traz a conta, as cartas especiais, a divisão com 0 e um exemplo com especiais) | Ler antes da 1ª partida |
| `04_Folha_de_Venda_A4.pdf` | Folha de venda (*sell sheet*), 1 página | Editoras, eventos |
| `05_Guia_do_Professor_A4.pdf` | Plano de aula de 50 min, BNCC, avaliação, fundamentação | Escola, TCC, relatório |
| `06_Kit_de_Playtest_A4.pdf` | Protocolo, termos (LGPD), ficha de observação, questionário, registro de testes, PLEX | Teste com terceiros |
| `07_Roteiro_do_Video_Pitch_A4.pdf` | Roteiro narrado de ~3 min (atualizado para 52 cartas; o vídeo publicado é da v0.2) | Se for gravar um vídeo novo |
| `Inscricao_DOFF_Folha_de_Venda_e_Manual.pdf` | Folha de venda + manual num único PDF (é o alvo do QR "manual" da v0.3) | Compartilhar em um link só |
| `png/` | 52 frentes, verso e marcador em PNG 300 dpi (`carta_<naipe>_<0-9 ou menor/igual/maior>.png`) | Protótipo virtual (Dextrous, Screentop, Tabletopia) |
| `fonte/` | Gerador (Python + HTML/CSS), regras canônicas, fonte Fredoka (OFL), `config.json` | Para editar e regerar tudo |

---

## Como imprimir e montar

1. **Imprima em tamanho real / 100%** (nunca "Ajustar à página"). Confira a régua de **50 mm** no topo de cada página.
2. **Cartas** (`01`, págs. 1–6). **Já imprimiu a v0.2?** As cartas de 1 a 9 não mudaram: imprima **só as págs. 5 e 6**
   (as 16 cartas novas). Cada uma dessas páginas tem um espaço vazio: não é carta.
   - **Rápida e durável (recomendada):** sulfite + *sleeves* padrão (66 × 91 mm) com uma carta de outro jogo por trás.
   - **Cartão:** 180–240 g/m² fosco. Para versos, imprima a pág. 7 **6 vezes**, frente e verso, virando pela borda longa.
3. **Marcador** (pág. 8): recorte frente e verso, cole costas com costas sobre papelão.
4. **Cartas de ajuda** (pág. 9): imprima **2 vezes**, recorte, dobre e cole. O verso ("A conta") agora traz a divisão
   com 0 e as especiais em pé.
5. **Mesa** (`02`, pág. 1): numa capa plástica, use caneta de quadro branco (ou lápis e borracha). A faixa de baixo da
   Mesa resume a **soma inicial** com especiais.

### Sem impressora: baralho comum de 52 cartas

O baralho da v0.3 tem exatamente o tamanho de um baralho comum (sem curingas):
**Ás a 9 = 1 a 9 · 10 = 0 · J = < · Q = = · K = >** (do menor para o maior: J, Q, K) e **♥ = +, ♠ = −, ♦ = ×, ♣ = ÷**.
Para a variante **Sem cartas especiais** (36 cartas de 1 a 9), separem os 10, J, Q e K. Ela **não** é igual à v0.2:
dividir um resultado parcial 0 continua encerrando a partida.

---

## Regras em 30 segundos

Cada pessoa recebe 4 cartas, faz a **soma inicial** em silêncio e diz **só o total**; os totais somados formam o
**objetivo**. Na soma inicial, **<** vale o menor número da mão, **>** o maior e **=** copia a carta à direita (na ponta
direita, copia a da ponta esquerda); sem carta de número na mão, o total é a sua idade.
Na sua vez, jogue 1 carta — **número (carta em pé) → operador (carta deitada) → número…** — e compre 1 carta.
Depois de cada número, façam a conta (**uma operação por vez, da esquerda para a direita**; ÷ não exata arredonda, meio
→ para cima). **Especial em pé** copia o número *n* da carta deitada: < vale *n* − 1, = vale *n*, > vale *n* + 1; sem
número deitado (1ª carta ou carta deitada especial), *n* = nº de pessoas.
**Vitória:** resultado parcial = objetivo logo após um número. **Derrota:** acabaram todas as cartas **ou** houve uma
**divisão com 0**. Com **2 ou 4 pessoas**, o **marcador Início da rodada** passa para a esquerda no fim de cada rodada.
Conversem sobre a conta, mas **não digam nem mostrem as cartas da mão**.

Texto completo e único: [`fonte/REGRAS_CANONICAS.md`](fonte/REGRAS_CANONICAS.md).

---

## Decisões de design da v0.3 (e por quê)

| Tema | Decisão | Por quê |
|---|---|---|
| Cartas novas | **0 e < = > nos 4 naipes** (13 por naipe, 52 no total) | Pedido do autor (29/11/2026). Os sinais < = > ganham sentido de comparação (menor, igual, maior) e de antecessor e sucessor (*n* − 1, *n* + 1) |
| "Carta da operação" | É a **carta deitada da conta** (a do espaço Operador) | Confirmado pelo autor: o número da carta deitada, antes irrelevante, passa a importar quando a próxima carta em pé é especial |
| Divisão com 0 | **Qualquer** divisão com 0 é derrota (0 ÷ 5 e 12 ÷ 0) | Decisão do autor. O manual e o guia avisam que, **na matemática**, 0 ÷ 5 = 0 é válido: a derrota é regra do jogo, para não ensinar conta errada |
| 3 ÷ 7 → 0 | **Não** perde (o 0 é o resultado, não estava na conta); a próxima ÷ com esse 0 perde | Leitura literal de "a operação contém 0" |
| = na soma inicial | Copia a carta **à direita na ordem em que a pessoa segura as cartas**; se a copiada for especial, vale o valor dela | Regra do autor. **No físico, a pessoa pode arrumar a mão antes de somar; no app, vale a ordem da distribuição** (e a simulação também usa a ordem fixa). O playtest dirá quanto arrumar a mão muda a dificuldade |
| 0 | É **carta de número** (conta para < e >; impede a regra da idade) | O 0 é um número; deitado, também dá o *n* para as especiais (< vale −1) |
| < e > na carta | **Sem traço embaixo** (viraria ≤ e ≥); etiqueta com o nome (MENOR/MAIOR/IGUAL) embaixo do índice e legenda no centro | De cabeça para baixo, o < parece >; o nome escrito mostra o lado de cima sem criar outro sinal matemático. O 6 e o 9 seguem sublinhados |
| Folhas 5 e 6 de cartas | As 16 cartas novas em páginas próprias, 1–9 iguais à v0.2 | Quem tem a v0.2 impressa só imprime 2 páginas |
| Variantes | Nova **Sem cartas especiais** (36 cartas de 1 a 9); a **Iniciante** passa a ser sem as cartas novas | Primeira partida mais simples; para 6+, as especiais e a idade somam carga demais |
| App | Recebe as mesmas regras (ver `docs/superpowers/specs/2026-11-29-cartas-especiais-design.md`) | Consistência entre físico e digital |

As decisões da v0.2 (tamanho 63 × 88, sinal girado, paleta para daltonismo, marcador só com 2 ou 4 pessoas, regra de
conversa etc.) continuam valendo — veja o [LEIA-ME da v0.2](../Somatorios-fisico-v0.2/LEIA-ME.md#decisões-de-design-e-por-quê).

### Balanceamento (simulação Monte Carlo, 4.000 partidas por cenário — `fonte/analises/simular.py`)

| Pessoas | Objetivo médio (faixa) | Vitória, política aberta | Vitória, política silenciosa | Derrota por divisão com 0 (silenciosa) | Mediana de jogadas até vencer |
|---|---|---|---|---|---|
| 2 | 36 (6–72) | **97%** (v0.2: 92%) | **93%** (v0.2: 83%) | 0,2% | 9–13 |
| 3 | 54 (16–93) | **96%** (90%) | **89%** (80%) | 0,7% | 11–13 |
| 4 | 72 (28–116) | **93%** (80%) | **83%** (70%) | 2,2% | 13–15 |
| 5 | 90 (41–135) | **90%** (70%) | **73%** (51%) | 3,3% | 15–17 |

- Com jogo pensado, **a v0.3 vence mais que a v0.2**: as especiais se ajustam à carta deitada. **Validar no playtest se
  ficou fácil demais** (item "Especiais e divisão com 0" da pág. 5 do kit de playtest). Se ficou, uma alavanca simples
  é reduzir as especiais (por exemplo, só < e > ou só 2 naipes).
- **Ao acaso**, vence-se só 1–4% e **2 de cada 3 partidas** terminam na divisão com 0: o jogo premia o raciocínio.
- O monte maior alonga as partidas difíceis (p90 de até 33 jogadas, contra 21–25 na v0.2). A Folha de registro tem
  18 linhas; se acabarem, continuem em outra folha.
- Mão sem carta de número (regra da idade): menos de 1% das partidas.

### 52 cartas × variante Sem cartas especiais (36) — simulação

As duas formas de jogar a v0.3, **com a regra da divisão com 0 nas duas**. Política "silenciosa" (quem deita o
operador não vê a mão de quem joga o número), 4.000 partidas por linha
(`python fonte/analises/simular.py 4000 --comparar`; saída completa, com a política "aberta", em
`fonte/analises/resultado_36x52.txt`). **É simulação, não playtest:** as políticas não erram nem demoram com < = >.

| Pessoas | Vitória com 36 | Vitória com 52 | Mediana de jogadas nas vitórias (36 → 52) | Vitórias em até 5 jogadas (36 / 52) | Derrota por divisão com 0 (36 / 52) |
|---|---:|---:|---:|---:|---:|
| 2 | 82,9% | 92,0% | 11 → 13 | 739 / 562 | 0,0% / 0,2% |
| 3 | 80,1% | 88,5% | 9 → 11 | 614 / 518 | 0,0% / 0,4% |
| 4 | 68,7% | 81,9% | 13 → 13 | 249 / 266 | 0,2% / 2,7% |
| 5 | 49,1% | 74,0% | 15 → 17 | 28 / 69 | 0,1% / 2,9% |

- Com 52 cartas, as **vitórias rápidas** (até 5 jogadas) **caem com 2 e 3 pessoas e sobem com 4 e 5**.
- O maior ganho está onde o jogo era mais difícil: com **5 pessoas**, a vitória sobe cerca de **25 pontos percentuais**.
  O risco de **fácil demais** está nos grupos de 2 e 3 (perto de 90%).
- No baralho de 36, a regra do 0 quase não pesa (0,0–0,2% das partidas): a variante tem a dificuldade da v0.2.
- **Como testar à mesa** (item "Especiais: 36 × 52 cartas" da pág. 5 do kit de playtest): **dois grupos de 3** jogam
  com os dois baralhos em **ordem invertida**. Depois de **cada partida**, cada pessoa responde aos itens 8 e 8b do
  questionário com o **baralho marcado** (o questionário e a ficha de observação têm o campo). Anotem vitória, duração,
  erros e demora com < = >. Um grupo de 5, se der, ajuda a ver o ganho de cerca de 25 pontos. A decisão de reduzir as
  especiais em grupos menores espera o que as pessoas relatarem à mesa.

---

## Como regerar os PDFs

Requisitos: Python 3 com `jinja2`, `pypdf` e `PyMuPDF`; Google Chrome ou Microsoft Edge. A biblioteca de QR (`segno`)
já está em `fonte/vendor/`.

```powershell
cd fonte
python gerar_kit.py              # tudo
python gerar_kit.py folha manual # só alguns (ids: cartas mesa manual folha professor playtest video png)
python analises/verificar_kit.py # verificação automática (0 problemas bloqueantes em 29/11/2026)
python analises/simular.py 4000  # simulação (resultado de referência em analises/resultado.txt)
python analises/simular.py 4000 --comparar  # 36 × 52 cartas (analises/resultado_36x52.txt)
```

- Textos e regras: `fonte/REGRAS_CANONICAS.md` (fonte única) e `fonte/templates/*.html`.
- Desenho das cartas: `fonte/somatorios_svg.py` (`carta('<', 'soma')` desenha uma especial). O app tem uma porta do
  mesmo desenho em `src/components/CartaFisica.js`: mudou um, mude o outro.
- Prévias: `fonte/build/qa/` (gerado, fora do git).
- QR: o "manual" aponta para `Inscricao_DOFF_Folha_de_Venda_e_Manual.pdf` **desta pasta** no GitHub (só funciona depois
  que a v0.3 for enviada à `main`); o "vídeo" continua sendo o da v0.2.

---

## Perguntas em aberto (decisão do autor)

1. O jogo ficou fácil demais com as especiais? (simulação, política silenciosa: de +8 a +25 pontos percentuais de vitória em relação às
   36 cartas, maior com 5 pessoas) — decidir depois do playtest de mesa com os dois baralhos (pág. 5 do kit de playtest).
2. Na soma inicial, a pessoa pode **arrumar a mão** antes de somar (e assim escolher o que o = copia)? Hoje: pode.
3. Vale gravar um vídeo novo mostrando as cartas especiais, ou o da v0.2 basta?
4. A Mesa perdeu a dica "escreva a lápis ou use capa plástica" para caber o resumo da soma inicial: tudo bem? (a dica
   está neste LEIA-ME, item 5 da montagem).
