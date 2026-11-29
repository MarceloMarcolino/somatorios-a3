// Testes unitarios da logica pura do baralho (Passo 1 do plano de upgrades).
// Rodar com: CI=true npm test  (usa o Jest que ja vem no react-scripts).
import { OPERADORES, ESPECIAIS, criarBaralho, embaralhar, rotuloFace, nomeCarta } from './baralho';

describe('OPERADORES', () => {
  test('tem exatamente 4 operadores, na ordem esperada', () => {
    expect(OPERADORES).toHaveLength(4);
    expect(OPERADORES.map((o) => o.id)).toEqual([
      'soma',
      'subtracao',
      'multiplicacao',
      'divisao',
    ]);
  });

  test('cada operador tem simbolo, nome e cor hexadecimal', () => {
    for (const op of OPERADORES) {
      expect(typeof op.simbolo).toBe('string');
      expect(op.simbolo.length).toBeGreaterThan(0);
      expect(typeof op.nome).toBe('string');
      expect(op.nome.length).toBeGreaterThan(0);
      expect(op.cor).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });
});

describe('criarBaralho (v0.3)', () => {
  test('cria 52 cartas (4 operadores x 13: 0 a 9 e < = >)', () => {
    expect(criarBaralho()).toHaveLength(52);
  });

  test('cada operador tem os numeros de 0 a 9 e as especiais na ordem < = >', () => {
    const baralho = criarBaralho();
    for (const op of OPERADORES) {
      const doNaipe = baralho.filter((c) => c.operador.id === op.id);
      expect(doNaipe.filter((c) => !c.especial).map((c) => c.valor)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(doNaipe.filter((c) => c.especial).map((c) => c.especial)).toEqual(['menor', 'igual', 'maior']);
    }
  });

  test('todos os ids das cartas sao unicos', () => {
    const ids = criarBaralho().map((c) => c.id);
    expect(new Set(ids).size).toBe(52);
  });

  test('cada carta referencia um operador valido; especiais nao tem numero', () => {
    for (const carta of criarBaralho()) {
      expect(OPERADORES).toContain(carta.operador);
      if (carta.especial) {
        expect(carta.valor).toBeNull();
      } else {
        expect(carta.valor).toBeGreaterThanOrEqual(0);
        expect(carta.valor).toBeLessThanOrEqual(9);
      }
    }
  });
});

describe('ESPECIAIS, rotuloFace e nomeCarta', () => {
  test('tres especiais: < menor, = igual, > maior', () => {
    expect(ESPECIAIS.map((e) => [e.id, e.simbolo])).toEqual([
      ['menor', '<'],
      ['igual', '='],
      ['maior', '>'],
    ]);
  });
  test('rotuloFace: numero ou sinal; nomeCarta: rotulo falado', () => {
    const [soma] = OPERADORES;
    expect(rotuloFace({ valor: 0, especial: null, operador: soma })).toBe(0);
    expect(rotuloFace({ valor: null, especial: 'maior', operador: soma })).toBe('>');
    expect(nomeCarta({ valor: 7, especial: null })).toBe('7');
    expect(nomeCarta({ valor: null, especial: 'menor' })).toBe('menor (<)');
  });
});

describe('embaralhar', () => {
  test('mantem o mesmo multiconjunto de cartas', () => {
    const original = criarBaralho();
    const misturado = embaralhar(original);
    expect(misturado).toHaveLength(original.length);
    const idsOriginais = original.map((c) => c.id).sort((a, b) => a - b);
    const idsMisturados = misturado.map((c) => c.id).sort((a, b) => a - b);
    expect(idsMisturados).toEqual(idsOriginais);
  });

  test('nao muta o array original', () => {
    const original = criarBaralho();
    const copia = [...original];
    embaralhar(original);
    expect(original).toEqual(copia);
  });

  test('retorna um novo array (referencia diferente do original)', () => {
    const original = criarBaralho();
    expect(embaralhar(original)).not.toBe(original);
  });
});
