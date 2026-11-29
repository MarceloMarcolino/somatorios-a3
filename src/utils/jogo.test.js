// Testes unitarios das regras matematicas do jogo (Passo 1 do plano de upgrades).
// Rodar com: CI=true npm test  (usa o Jest que ja vem no react-scripts).
import {
  EPSILON,
  aplicarOperacao,
  ehVitoria,
  somaValores,
  formatarNumero,
  ehCartaNumero,
  temCartaNumero,
  valorNaSomaInicial,
  somaInicial,
  valorEmPe,
  ehDivisaoComZero,
} from './jogo';

describe('aplicarOperacao', () => {
  test('soma', () => expect(aplicarOperacao(10, 'soma', 5)).toBe(15));
  test('subtracao', () => expect(aplicarOperacao(10, 'subtracao', 5)).toBe(5));
  test('multiplicacao', () => expect(aplicarOperacao(10, 'multiplicacao', 5)).toBe(50));
  test('divisao exata', () => expect(aplicarOperacao(10, 'divisao', 5)).toBe(2));
  test('divisao arredonda para o inteiro mais proximo (metade para cima)', () => {
    expect(aplicarOperacao(10, 'divisao', 4)).toBe(3); // 2,5 -> 3
    expect(aplicarOperacao(7, 'divisao', 2)).toBe(4);  // 3,5 -> 4
    expect(aplicarOperacao(10, 'divisao', 3)).toBe(3); // 3,33 -> 3
    expect(aplicarOperacao(10, 'divisao', 6)).toBe(2); // 1,67 -> 2
  });
  test('divisao arredonda resultado negativo conforme Math.round (em direcao ao +infinito)', () => {
    expect(aplicarOperacao(-7, 'divisao', 2)).toBe(-3); // -3,5 -> -3
  });
  test('arredondamento acontece na divisao, nao na exibicao (calculo sequencial)', () => {
    let r = aplicarOperacao(9, 'divisao', 2); // 4,5 -> 5
    r = aplicarOperacao(r, 'soma', 1);        // 6
    expect(r).toBe(6);
  });
  test('calculo e da esquerda para a direita (sem prioridade)', () => {
    // 2 + 3 = 5 ; depois 5 x 4 = 20  (e nao 2 + (3x4) = 14)
    let r = aplicarOperacao(2, 'soma', 3);
    r = aplicarOperacao(r, 'multiplicacao', 4);
    expect(r).toBe(20);
  });
  test('operador desconhecido devolve o acumulado inalterado', () => {
    expect(aplicarOperacao(7, 'inexistente', 3)).toBe(7);
  });
});

describe('ehVitoria', () => {
  test('verdadeiro quando o resultado bate o objetivo', () => {
    expect(ehVitoria(40, 40)).toBe(true);
  });
  test('falso quando o resultado e diferente do objetivo', () => {
    expect(ehVitoria(39, 40)).toBe(false);
  });
  test('falso quando ainda nao ha resultado (null)', () => {
    expect(ehVitoria(null, 40)).toBe(false);
  });
  test('tolera erro de ponto flutuante dentro de EPSILON', () => {
    const quase = 0.1 + 0.2; // 0.30000000000000004
    expect(ehVitoria(quase, 0.3)).toBe(true);
  });
  test('EPSILON e um valor pequeno', () => {
    expect(EPSILON).toBeGreaterThan(0);
    expect(EPSILON).toBeLessThan(1e-6);
  });
});

describe('somaValores', () => {
  test('soma os valores das cartas', () => {
    const cartas = [{ valor: 3 }, { valor: 5 }, { valor: 1 }];
    expect(somaValores(cartas)).toBe(9);
  });
  test('lista vazia soma 0', () => {
    expect(somaValores([])).toBe(0);
  });
});

describe('formatarNumero', () => {
  test('inteiro vira string simples', () => expect(formatarNumero(12)).toBe('12'));
  test('zero vira "0"', () => expect(formatarNumero(0)).toBe('0'));
  test('fracao e arredondada para 2 casas', () => expect(formatarNumero(12.345)).toBe('12.35'));
  test('null vira travessao', () => expect(formatarNumero(null)).toBe('—'));
  test('undefined vira travessao', () => expect(formatarNumero(undefined)).toBe('—'));
});

// ---------------- regras v0.3: cartas 0 e especiais < = > ----------------
const n = (valor) => ({ valor, especial: null });
const menor = { valor: null, especial: 'menor' };
const maior = { valor: null, especial: 'maior' };
const igual = { valor: null, especial: 'igual' };

describe('carta de numero x especial', () => {
  test('0 a 9 sao cartas de numero; < = > nao', () => {
    expect(ehCartaNumero(n(0))).toBe(true);
    expect(ehCartaNumero(menor)).toBe(false);
    expect(temCartaNumero([menor, igual, n(0)])).toBe(true);
    expect(temCartaNumero([menor, igual, maior, menor])).toBe(false);
  });
});

describe('somaInicial (preparacao)', () => {
  test('exemplo das regras: 3, <, 8, = -> 3 + 3 + 8 + 3 = 17', () => {
    const mao = [n(3), menor, n(8), igual];
    expect(valorNaSomaInicial(mao, 1)).toBe(3);
    expect(valorNaSomaInicial(mao, 3)).toBe(3); // o = da ponta direita copia a primeira
    expect(somaInicial(mao)).toBe(17);
  });
  test('> vale a maior carta de numero; 0 conta como numero (e pode ser a menor)', () => {
    expect(somaInicial([n(7), n(4), n(0), maior])).toBe(18);
    expect(somaInicial([n(5), menor, n(0), n(2)])).toBe(7);
  });
  test('= copia uma especial: vale o valor dela (inclusive seguindo outros =)', () => {
    expect(somaInicial([igual, maior, n(2), n(9)])).toBe(29); // = -> > -> 9
    expect(somaInicial([igual, igual, n(4), n(3)])).toBe(15); // 4 + 4 + 4 + 3
    expect(somaInicial([n(9), n(8), n(2), igual])).toBe(28); // exemplo canonico (Ana)
  });
  test('mao sem carta de numero: vale a idade (null enquanto nao informada)', () => {
    const mao = [menor, igual, maior, menor];
    expect(valorNaSomaInicial(mao, 0)).toBeNull();
    expect(somaInicial(mao)).toBeNull();
    expect(somaInicial(mao, 12)).toBe(12);
  });
  test('somaValores ignora as especiais (contam 0)', () => {
    expect(somaValores([n(3), menor, n(5)])).toBe(8);
  });
});

describe('valorEmPe (carta jogada como numero)', () => {
  test('carta de numero vale o numero', () => {
    expect(valorEmPe(n(0), n(7), 4)).toBe(0);
  });
  test('especial copia a carta deitada: < = n - 1, = = n, > = n + 1', () => {
    expect(valorEmPe(menor, n(7), 3)).toBe(6);
    expect(valorEmPe(igual, n(7), 3)).toBe(7);
    expect(valorEmPe(maior, n(9), 3)).toBe(10);
  });
  test('0 deitado e numero: = vale 0, < vale -1, > vale 1', () => {
    expect(valorEmPe(igual, n(0), 5)).toBe(0);
    expect(valorEmPe(menor, n(0), 5)).toBe(-1);
    expect(valorEmPe(maior, n(0), 5)).toBe(1);
  });
  test('sem numero para copiar (1a carta ou deitada especial): numero de jogadores', () => {
    expect(valorEmPe(igual, null, 5)).toBe(5);
    expect(valorEmPe(maior, null, 5)).toBe(6);
    expect(valorEmPe(menor, igual, 5)).toBe(4);
  });
});

describe('ehDivisaoComZero', () => {
  test('divisao por 0 e divisao do 0 (regra do jogo)', () => {
    expect(ehDivisaoComZero(12, 'divisao', 0)).toBe(true);
    expect(ehDivisaoComZero(0, 'divisao', 5)).toBe(true);
    expect(ehDivisaoComZero(-0, 'divisao', 5)).toBe(true); // Math.round(-0,4) = -0
  });
  test('outras contas com 0 nao contam', () => {
    expect(ehDivisaoComZero(12, 'soma', 0)).toBe(false);
    expect(ehDivisaoComZero(0, 'multiplicacao', 5)).toBe(false);
    expect(ehDivisaoComZero(3, 'divisao', 7)).toBe(false); // 3 ÷ 7 -> 0 e resultado, nao estava na conta
  });
});
