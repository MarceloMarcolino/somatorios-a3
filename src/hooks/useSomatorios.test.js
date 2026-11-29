// Testes de integração do hook com o marcador "Início da rodada" (regra do protótipo físico).
// Rodar com: CI=true npm test
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { useSomatorios, prepararPartida } from './useSomatorios';
import { OPERADORES } from '../utils/baralho';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Monta o hook num componente mínimo e devolve um acesso à API mais recente.
function montarHook() {
  const api = {};
  function Sonda() {
    Object.assign(api, useSomatorios());
    return null;
  }
  const div = document.createElement('div');
  const root = createRoot(div);
  act(() => root.render(<Sonda />));
  return { api, desmontar: () => act(() => root.unmount()) };
}

// Joga uma partida inteira (sempre a 1ª carta da mão) e registra quem jogou cada vez,
// o tipo jogado e o marcador. Para na vitória ou na derrota.
function jogarPartida(qtd) {
  const { api, desmontar } = montarHook();
  act(() => api.iniciarPartida(Array(qtd).fill('')));
  // mão sem carta de número (raro): informa uma idade para a partida começar
  while (api.estado.fase === 'idade') {
    act(() => api.informarIdade(api.estado.pendentesIdade[0], 10));
  }
  const jogadas = [];
  let guarda = 0;
  while (api.estado.fase === 'jogando' && guarda++ < 100) {
    const e = api.estado;
    jogadas.push({ vez: e.vezAtual, tipo: e.proximoTipo, marcador: e.marcador, monte: e.baralhoCompra.length });
    act(() => api.revelarMao());
    act(() => api.jogarCarta(api.estado.jogadores[api.estado.vezAtual].mao[0].id));
  }
  const final = api.estado;
  desmontar();
  return { jogadas, final };
}

describe('useSomatorios + marcador Início da rodada', () => {
  test('3 jogadores: sem marcador, sentido horário', () => {
    const { jogadas } = jogarPartida(3);
    expect(jogadas[0].marcador).toBeNull();
    jogadas.slice(0, 9).forEach((j, i) => expect(j.vez).toBe(i % 3));
  });

  test('4 jogadores: rodadas A B C D → B C D A → C D A B enquanto há monte', () => {
    for (let rep = 0; rep < 20; rep++) {
      const { jogadas } = jogarPartida(4);
      const esperado = [0, 1, 2, 3, 1, 2, 3, 0, 2, 3, 0, 1, 3, 0, 1, 2];
      jogadas
        .filter((j) => j.monte > 0)
        .forEach((j, i) => expect(j.vez).toBe(esperado[i % 16]));
    }
  });

  test('2 jogadores: A B → B A → A B (quem recebe o marcador joga duas vezes seguidas)', () => {
    for (let rep = 0; rep < 20; rep++) {
      const { jogadas } = jogarPartida(2);
      const esperado = [0, 1, 1, 0];
      jogadas
        .filter((j) => j.monte > 0)
        .forEach((j, i) => expect(j.vez).toBe(esperado[i % 4]));
    }
  });

  test('com 2 ou 4 jogadores, cada um joga números E operadores enquanto há monte', () => {
    for (const qtd of [2, 4]) {
      for (let rep = 0; rep < 20; rep++) {
        const { jogadas } = jogarPartida(qtd);
        const comMonte = jogadas.filter((j) => j.monte > 0);
        if (comMonte.length < 2 * qtd + 1) continue; // partida curta demais (vitória cedo)
        for (let p = 0; p < qtd; p++) {
          const tipos = new Set(comMonte.filter((j) => j.vez === p).map((j) => j.tipo));
          expect(tipos).toEqual(new Set(['numero', 'operador']));
        }
      }
    }
  });

  test('quando o monte acaba, o marcador é guardado', () => {
    for (let rep = 0; rep < 20; rep++) {
      const { jogadas } = jogarPartida(4);
      jogadas.filter((j) => j.monte === 0).forEach((j) => expect(j.marcador).toBeNull());
    }
  });

  test('a partida sempre termina em vitória ou derrota', () => {
    for (const qtd of [2, 3, 4, 5]) {
      const { final } = jogarPartida(qtd);
      expect(final.fase).toBe('fim');
      expect(['vitoria', 'derrota']).toContain(final.resultado);
    }
  });
});

// ---------------------------------------------------------------------------------------------
// Regras v0.3: cartas 0 e especiais < = >, divisão com 0, idade (baralho montado à mão)

const NAIPE = Object.fromEntries(OPERADORES.map((op) => [op.id, op]));
const SINAL = { '+': 'soma', '-': 'subtracao', x: 'multiplicacao', '/': 'divisao' };
const ESP = { '<': 'menor', '=': 'igual', '>': 'maior' };
let proximoId = 1000;
// c('9/') = 9 de divisão; c('</') = carta menor de divisão
function c(codigo) {
  const v = codigo.slice(0, -1);
  const operador = NAIPE[SINAL[codigo.slice(-1)]];
  return ESP[v]
    ? { id: proximoId++, valor: null, especial: ESP[v], operador }
    : { id: proximoId++, valor: Number(v), especial: null, operador };
}
// Monta o array do baralho para que a distribuição (pop, 1 carta por jogador por volta) dê estas mãos;
// depois vem o monte de compra (o primeiro da lista é o primeiro comprado).
function baralhoPara(maos, monte = []) {
  const ordem = [];
  for (let r = 0; r < 4; r++) for (const mao of maos) ordem.push(mao[r]);
  ordem.push(...monte);
  return ordem.reverse();
}
const enchimento = (qtd) => Array.from({ length: qtd }, () => c('1+'));
const mao = (...codigos) => codigos.map(c);

// Inicia com as mãos dadas; jogar(i) joga a i-ésima carta da mão de quem está na vez.
function partidaMontada(maos, monte = enchimento(12)) {
  const h = montarHook();
  act(() => h.api.iniciarPartida(maos.map((_, i) => `J${i + 1}`), { baralho: baralhoPara(maos, monte) }));
  const jogar = (i) => {
    act(() => h.api.revelarMao());
    act(() => h.api.jogarCarta(h.api.estado.jogadores[h.api.estado.vezAtual].mao[i].id));
  };
  return { ...h, jogar };
}

describe('regras v0.3: cartas especiais em pé', () => {
  test('exemplo canônico de 3 pessoas (objetivo 63): < e > copiam a carta deitada e vencem', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('9/', '8+', '2x', '=-'), // Ana 28
      mao('7x', '4+', '0/', '>-'), // Beto 18
      mao('<x', '3+', '6-', '5/'), // Caio 17
    ]);
    expect(api.estado.fase).toBe('jogando');
    expect(api.estado.objetivo).toBe(63);
    jogar(0); // Ana: 9÷ em pé -> 9
    expect(api.estado.resultadoParcial).toBe(9);
    jogar(0); // Beto: 7× deitada
    expect(api.estado.cartaDeitada.valor).toBe(7);
    jogar(0); // Caio: < em pé -> 7 - 1 = 6 -> 9 × 6 = 54
    expect(api.estado.resultadoParcial).toBe(54);
    expect(api.estado.tableau[2]).toMatchObject({ tipo: 'numero', valor: 6 });
    expect(api.estado.cartaDeitada).toBeNull();
    jogar(0); // Ana (8+, 2×, =−, comprada): deita o 8+
    jogar(2); // Beto (4+, 0÷, >−, comprada): > em pé -> 8 + 1 = 9 -> 54 + 9 = 63
    expect(api.estado.fase).toBe('fim');
    expect(api.estado.resultado).toBe('vitoria');
    expect(api.estado.motivo).toBe('objetivo');
    expect(api.estado.resultadoParcial).toBe(63);
    desmontar();
  });

  test('sem número deitado (carta deitada especial): vale o número de jogadores', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('5+', '1+', '1+', '1+'),
      mao('=x', '1+', '1+', '1+'),
      mao('<+', '1+', '1+', '1+'),
    ]);
    jogar(0); // 5
    jogar(0); // = deitado (×), sem número
    jogar(0); // < em pé -> 3 jogadores - 1 = 2 -> 5 × 2 = 10
    expect(api.estado.resultadoParcial).toBe(10);
    desmontar();
  });

  test('especial como primeira carta da partida: vale o número de jogadores (> = n + 1)', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('>+', '1+', '1+', '1+'),
      mao('1+', '1+', '1+', '1+'),
      mao('1+', '1+', '1+', '1+'),
      mao('1+', '1+', '1+', '1+'),
    ]);
    jogar(0);
    expect(api.estado.resultadoParcial).toBe(5);
    desmontar();
  });

  test('0 deitado é número: = em pé vale 0', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('8+', '1+', '1+', '1+'),
      mao('0x', '1+', '1+', '1+'),
      mao('=+', '1+', '1+', '1+'),
    ]);
    jogar(0); // 8
    jogar(0); // 0× deitado
    jogar(0); // = -> 0 -> 8 × 0 = 0
    expect(api.estado.tableau[2].valor).toBe(0);
    expect(api.estado.resultadoParcial).toBe(0);
    desmontar();
  });
});

describe('regras v0.3: divisão com 0 = derrota', () => {
  test('divisão por 0 (número 0) encerra a partida', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('6+', '1+', '1+', '1+'),
      mao('2/', '1+', '1+', '1+'),
      mao('0+', '1+', '1+', '1+'),
    ]);
    jogar(0); // 6
    jogar(0); // ÷
    jogar(0); // 0 -> 6 ÷ 0
    expect(api.estado.fase).toBe('fim');
    expect(api.estado.resultado).toBe('derrota');
    expect(api.estado.motivo).toBe('divisaoComZero');
    expect(api.estado.divisaoComZero).toEqual({ dividendo: 6, divisor: 0 });
    expect(api.estado.resultadoParcial).toBe(6);
    expect(api.estado.tableau).toHaveLength(3);
    desmontar();
  });

  test('resultado parcial 0 dividido por um número também encerra (regra do jogo)', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('0+', '1+', '1+', '1+'),
      mao('2/', '1+', '1+', '1+'),
      mao('5+', '1+', '1+', '1+'),
    ]);
    jogar(0); // 0
    jogar(0); // ÷
    jogar(0); // 0 ÷ 5
    expect(api.estado.resultado).toBe('derrota');
    expect(api.estado.divisaoComZero).toEqual({ dividendo: 0, divisor: 5 });
    desmontar();
  });

  test('especial que vale 0 como divisor (< depois de um 1÷ deitado) encerra', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('9+', '1+', '1+', '1+'),
      mao('1/', '1+', '1+', '1+'),
      mao('<+', '1+', '1+', '1+'),
    ]);
    jogar(0); // 9
    jogar(0); // 1÷ deitado
    jogar(0); // < -> 1 - 1 = 0 -> 9 ÷ 0
    expect(api.estado.motivo).toBe('divisaoComZero');
    expect(api.estado.divisaoComZero).toEqual({ dividendo: 9, divisor: 0 });
    desmontar();
  });

  test('3 ÷ 7 → 0 não perde (o 0 é resultado); a divisão seguinte com esse 0 perde', () => {
    const { api, jogar, desmontar } = partidaMontada([
      mao('3+', '4/', '1+', '1+'),
      mao('2/', '2+', '1+', '1+'),
      mao('7+', '1+', '1+', '1+'),
    ]);
    jogar(0); // Ana: 3
    jogar(0); // Beto: ÷
    jogar(0); // Caio: 7 -> 3 ÷ 7 = 0,43 -> 0
    expect(api.estado.fase).toBe('jogando');
    expect(api.estado.resultadoParcial).toBe(0);
    jogar(0); // Ana: 4÷ deitado
    jogar(0); // Beto: 2 em pé -> 0 ÷ 2
    expect(api.estado.resultado).toBe('derrota');
    expect(api.estado.motivo).toBe('divisaoComZero');
    desmontar();
  });

  test('derrota quando as cartas acabam registra o motivo', () => {
    const { api, jogar, desmontar } = partidaMontada([mao('1+', '1+', '1+', '1+'), mao('1+', '1+', '1+', '1+')], []);
    // objetivo 8; sem monte, 4 números e 4 operadores somam no máximo 4 -> derrota
    for (let i = 0; i < 8 && api.estado.fase === 'jogando'; i++) jogar(0);
    expect(api.estado.resultado).toBe('derrota');
    expect(api.estado.motivo).toBe('cartasAcabaram');
    desmontar();
  });
});

describe('regras v0.3: mão sem carta de número vale a idade', () => {
  const maos = () => [
    mao('<+', '=x', '>-', '</'), // só especiais
    mao('5+', '3x', '<-', '=/'), // 5 + 3 + 3 + 5 = 16
  ];

  test('prepararPartida pede a idade antes de calcular o objetivo', () => {
    const e = prepararPartida(['Ana', 'Beto'], baralhoPara(maos()));
    expect(e.fase).toBe('idade');
    expect(e.pendentesIdade).toEqual([0]);
    expect(e.objetivo).toBeNull();
  });

  test('idade inválida é ignorada; idade válida calcula o objetivo e começa a partida', () => {
    const { api, desmontar } = montarHook();
    act(() => api.iniciarPartida(['Ana', 'Beto'], { baralho: baralhoPara(maos()) }));
    expect(api.estado.fase).toBe('idade');
    act(() => api.informarIdade(0, 0));
    act(() => api.informarIdade(0, 10.5));
    act(() => api.informarIdade(0, 121));
    act(() => api.informarIdade(1, 30)); // Beto não está pendente
    expect(api.estado.fase).toBe('idade');
    act(() => api.informarIdade(0, 12));
    expect(api.estado.fase).toBe('jogando');
    expect(api.estado.objetivo).toBe(12 + 16);
    expect(api.estado.idades).toEqual({ 0: 12 });
    desmontar();
  });

  test('com duas mãos sem número, a partida só começa depois das duas idades', () => {
    const { api, desmontar } = montarHook();
    act(() =>
      api.iniciarPartida(['Ana', 'Beto', 'Caio'], {
        baralho: baralhoPara([mao('<+', '=x', '>-', '</'), mao('9+', '1+', '1+', '1+'), mao('<+', '=x', '>-', '</')]),
      })
    );
    expect(api.estado.pendentesIdade).toEqual([0, 2]);
    act(() => api.informarIdade(0, 9));
    expect(api.estado.fase).toBe('idade');
    act(() => api.informarIdade(2, 40));
    expect(api.estado.fase).toBe('jogando');
    expect(api.estado.objetivo).toBe(9 + 12 + 40);
    desmontar();
  });
});
