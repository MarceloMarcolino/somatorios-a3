# Spec — Cartas 0 e especiais < = >, divisão com 0 e idade no app (regras v0.3)

**Data:** 2026-11-29 · **Status:** implementado na branch `cartas-especiais` (worktree `Somatorios-A3-especiais`),
**sem commit**: aguarda a revisão do Codex e o teste manual do Marcelo (fluxo gated do `AGENTS.md`).
**Pedido do Marcelo:** acrescentar, "na versão de cartas e de aplicativo", as cartas 0, <, > e = nos 4 naipes, com a
regra da divisão com 0 e a da idade. Toca `src/utils/baralho.js`, `src/utils/jogo.js` e `src/hooks/useSomatorios.js`
(travados): mudança autorizada por pedido explícito.
**Fonte da verdade:** `prototipo/Somatorios-fisico-v0.3/fonte/REGRAS_CANONICAS.md` (o kit v0.2, enviado ao DOFF,
fica como estava).

## 1. Regras (iguais ao kit v0.3)

- **Baralho de 52:** por naipe, 0 a 9 e as especiais na ordem `<`, `=`, `>` (num baralho comum: J, Q, K).
  Modelo: `{ id, valor: 0..9 | null, especial: null | 'menor' | 'igual' | 'maior', operador }`; `ESPECIAIS`,
  `rotuloFace(carta)` (número ou sinal) e `nomeCarta(carta)` ("7" ou "menor (<)") em `baralho.js`.
- **Soma inicial** (`somaInicial`, `valorNaSomaInicial` em `jogo.js`): número = o número (0 vale 0); `<` = a menor
  carta de número da mão; `>` = a maior; `=` copia a carta à direita na ordem do array `mao` (a última copia a
  primeira; se a copiada for especial, vale o valor dela). Mão sem carta de número → total = idade.
  **Diferença consciente em relação ao físico:** à mesa, a pessoa pode arrumar a mão antes de somar (e escolher o que
  o `=` copia); no app, vale a ordem da distribuição, que é a ordem em que a mão aparece na tela.
- **Em pé na conta** (`valorEmPe`): especial copia o número da **carta deitada da conta** (o hook guarda a carta em
  `cartaDeitada`, não só o operador): `<` = n − 1, `=` = n, `>` = n + 1. Sem número para copiar (primeira carta da
  partida, ou carta deitada também especial) → n = número de jogadores. 0 deitado é número.
- **Divisão com 0** (`ehDivisaoComZero`; decisão do usuário: **qualquer** divisão com 0): operador ÷ e (resultado
  parcial 0 **ou** número 0) → fim imediato, derrota. Checada **antes** da vitória. 3 ÷ 7 → 0 não perde (o 0 é
  resultado); a divisão seguinte com esse 0 perde.

## 2. Hook (`useSomatorios`)

- `prepararPartida(nomes, baralhoEmbaralhado)` — função pura exportada (testes): distribui e monta o estado. Se alguma
  mão não tem carta de número, `fase: 'idade'`, `objetivo: null` e `pendentesIdade: [ids]`.
- `iniciarPartida(nomes, opcoes = {})` — `opcoes.baralho` permite injetar a ordem do baralho (testes).
- Nova ação `informarIdade(id, idade)` — aceita inteiro de 1 a 120 de um jogador pendente; com a última idade,
  calcula o objetivo e passa a `fase: 'jogando'`.
- Estado novo: `cartaDeitada`, `idades`, `pendentesIdade`, `motivo` (`'objetivo' | 'cartasAcabaram' |
  'divisaoComZero'`) e `divisaoComZero: { dividendo, divisor }`. Item de número no tableau guarda o valor resolvido:
  `{ tipo: 'numero', carta, valor }`.
- Na derrota pela divisão com 0, a carta sai da mão e entra no tableau, sem compra; `resultadoParcial` fica o anterior.

## 3. Telas

- **CartaFisica:** sinal especial no centro (Fredoka), legenda MENOR/IGUAL/MAIOR (y = H/2 + 22,5, 4,2 mm, peso 600)
  e etiqueta branca 10,4 × 3,5 mm com o nome abaixo do índice (y0 + 15,2), como em `somatorios_svg.py` v0.3.
  `<` e `>` **sem traço** (viraria ≤ ≥); 6 e 9 continuam sublinhados; `COR_INDICE` mantido.
- **Mão / Carta:** especial em número mostra o selo "vale N" e o rótulo "Jogar a carta menor (<) como número: vale 6
  agora (naipe Soma)". Jogada que faria divisão com 0 ganha contorno vermelho, selo "divisão com 0: todos perdem" e
  "Atenção: …" no rótulo; deitar um ÷ com resultado parcial 0 ganha "dividir o 0: todos perdem" (prevenção de erros).
  Os selos são visuais (`aria-hidden`); o rótulo da carta diz o mesmo.
- **Tableau:** especial jogada em pé mostra "vale N"; o operador pendente (e o operador seguido de uma especial) mostra
  "deitada N" sob o chip; dica com o valor de cada especial agora (ou "sem número: usa o número de jogadores") e alerta
  de resultado 0 com ÷. Fim por divisão com 0 troca "= resultado" por "divisão com 0". Mini-carta deitada foi testada
  e descartada: o 8 deitado parece ∞.
- **TelaIdade** (nova, `fase: 'idade'`): passe o dispositivo → "Sou Ana, continuar" → explicação, a mão (decorativa),
  campo numérico rotulado, erro com `role="alert"` + `aria-invalid`; foco no botão e depois no campo.
- **TelaFim:** título "Divisão com 0!"; para x ÷ 0, "é uma divisão por 0, que não tem resultado"; para 0 ÷ x, "Na
  matemática, 0 ÷ 5 = 0, mas no Somatórios, por regra do jogo, toda divisão com 0 encerra a partida" (não ensina
  erro). Placar mostra "Resultado parcial"; sem o "faltaram X".
- **ModalRegras:** baralho de 52, soma inicial com especiais e idade, especiais em pé, divisão com 0.
  **TelaInicial:** uma linha de dica sobre o 0, as especiais e a divisão com 0.

## 4. Verificação (29/11/2026)

- `CI=true npm test`: **97 testes** (34 novos: `jogo`, `baralho`, hook com baralho montado — exemplo canônico de 3
  pessoas com objetivo 63, sem número deitado, especial como 1ª carta, 0 deitado, divisão por 0, 0 ÷ x, `<` que vale 0
  como divisor, 3 ÷ 7 → 0, motivo da derrota, idade — e `CartasEspeciais.test.js` para as telas).
- `CI=true npm run build`: compilado sem avisos.
- Playwright (build servido, embaralhamento controlado) em 320/768/1440: sem overflow horizontal; axe-core 4.12 sem
  violações novas (só o selo do cabeçalho, já conhecido, a partir de 576 px); `prefers-reduced-motion`: sem confete.

## 5. Fora do escopo / sugestões

- Variante "Sem cartas especiais" (36 cartas de 1 a 9; a derrota ao dividir um resultado parcial 0 continua valendo, então não é igual à v0.2) como opção na tela inicial — sugestão.
- Termo "jogador" mantido no app (decisão antiga).
