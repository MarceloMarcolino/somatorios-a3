// ====== Regras matematicas do Somatorios (logica pura, sem React) ======

export const EPSILON = 1e-9; // tolerancia para comparar resultados numericos (ponto flutuante)

// Aplica um operador ao valor acumulado. O calculo e da esquerda para a direita,
// SEM prioridade de operacoes (como na regra original do jogo de cartas).
export function aplicarOperacao(acumulado, operadorId, valor) {
  switch (operadorId) {
    case 'soma':          return acumulado + valor;
    case 'subtracao':     return acumulado - valor;
    case 'multiplicacao': return acumulado * valor;
    // divisao arredondada para o inteiro mais proximo (Math.round, metade para cima).
    // Negativos seguem o Math.round do JS (-3,5 -> -3). Divisao com 0 nao chega aqui:
    // pela regra v0.3 ela encerra a partida (ver ehDivisaoComZero).
    case 'divisao':       return Math.round(acumulado / valor);
    default:              return acumulado;
  }
}

// Vitoria: o resultado parcial bate exatamente o valor objetivo.
export function ehVitoria(resultadoParcial, objetivo) {
  return resultadoParcial !== null && Math.abs(resultadoParcial - objetivo) < EPSILON;
}

// Soma os valores de uma lista de cartas de numero (as especiais, sem numero, contam 0).
// O objetivo usa somaInicial, que resolve as especiais.
export function somaValores(cartas) {
  return cartas.reduce((total, carta) => total + (carta.valor || 0), 0);
}

// ====== Cartas 0 e especiais < = > (regras v0.3 do protótipo físico) ======

// Carta de numero = 0 a 9. As especiais (< = >) nao tem numero: copiam um.
export function ehCartaNumero(carta) {
  return !carta.especial;
}

export function temCartaNumero(mao) {
  return mao.some(ehCartaNumero);
}

// Valor da carta na SOMA INICIAL (preparacao), olhando a propria mao:
//  numero = o numero (0 vale 0); < = a menor carta de numero da mao; > = a maior;
//  = copia a carta a direita (a ultima copia a primeira; se a copiada for especial, vale o que ela vale).
// Devolve null se a mao nao tem nenhuma carta de numero (vale a idade: ver somaInicial).
export function valorNaSomaInicial(mao, indice) {
  const numeros = mao.filter(ehCartaNumero).map((c) => c.valor);
  if (numeros.length === 0) return null;
  let i = indice;
  // segue os "=" para a direita; ha pelo menos um numero, entao a volta sempre termina
  for (let passos = 0; passos <= mao.length; passos++) {
    const carta = mao[i];
    if (ehCartaNumero(carta)) return carta.valor;
    if (carta.especial === 'menor') return Math.min(...numeros);
    if (carta.especial === 'maior') return Math.max(...numeros);
    i = (i + 1) % mao.length; // 'igual'
  }
  return null; // inalcancavel
}

// Soma inicial de uma mao. Sem nenhuma carta de numero, o total e a idade da pessoa
// (null enquanto a idade nao for informada).
export function somaInicial(mao, idade = null) {
  if (!temCartaNumero(mao)) return idade === null || idade === undefined ? null : idade;
  return mao.reduce((total, _, i) => total + valorNaSomaInicial(mao, i), 0);
}

// Valor de uma carta jogada EM PE (como numero).
// Especial: copia o numero da carta DEITADA da conta (< = n - 1, = = n, > = n + 1).
// Sem numero para copiar (1a carta da partida ou carta deitada tambem especial): n = qtd de jogadores.
// O 0 e carta de numero: depois de um 0 deitado, = vale 0 e < vale -1.
export function valorEmPe(carta, cartaDeitada, qtdJogadores) {
  if (ehCartaNumero(carta)) return carta.valor;
  const base = cartaDeitada && ehCartaNumero(cartaDeitada) ? cartaDeitada.valor : qtdJogadores;
  if (carta.especial === 'menor') return base - 1;
  if (carta.especial === 'maior') return base + 1;
  return base; // 'igual'
}

// Divisao com 0 (regra do jogo): divisao em que o resultado parcial e 0 (0 ÷ 5) ou o numero e 0 (12 ÷ 0).
// Encerra a partida com derrota. (Na matematica, 0 ÷ 5 = 0 e valido; so a divisao POR 0 nao existe.)
export function ehDivisaoComZero(acumulado, operadorId, valor) {
  return operadorId === 'divisao' && (acumulado === 0 || valor === 0);
}

// Formata numeros para exibicao (inteiro vira "12"; fracao vira "12.5").
export function formatarNumero(n) {
  if (n === null || n === undefined) return '—'; // travessao
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}
