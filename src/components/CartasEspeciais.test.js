// Telas das regras v0.3 (cartas 0 e especiais < = >, divisão com 0, idade).
// Rodar com: CI=true npm test
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { OPERADORES } from '../utils/baralho';
import Carta from './Carta';
import Mao from './Mao';
import Tableau from './Tableau';
import TelaIdade from './TelaIdade';
import TelaFim from './TelaFim';
import { FrenteCarta } from './CartaFisica';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const NAIPE = Object.fromEntries(OPERADORES.map((op) => [op.id, op]));
let id = 5000;
const num = (valor, naipe = 'soma') => ({ id: id++, valor, especial: null, operador: NAIPE[naipe] });
const esp = (especial, naipe = 'soma') => ({ id: id++, valor: null, especial, operador: NAIPE[naipe] });

function renderizar(elemento) {
  const div = document.createElement('div');
  document.body.appendChild(div);
  const root = createRoot(div);
  act(() => root.render(elemento));
  return {
    div,
    desmontar: () => {
      act(() => root.unmount());
      div.remove();
    },
  };
}

describe('desenho da carta especial', () => {
  test('< no centro, nome MENOR (legenda + etiqueta) e sem traço embaixo', () => {
    const { div, desmontar } = renderizar(<FrenteCarta valor="<" naipe="soma" />);
    const textos = [...div.querySelectorAll('text')].map((t) => t.textContent);
    expect(textos.filter((t) => t === '<')).toHaveLength(3); // centro + 2 índices
    expect(textos.filter((t) => t === 'MENOR')).toHaveLength(3); // legenda + 2 etiquetas
    // comparado ao 7: o 6 ganha 3 traços (centro + 2 índices); o < só as 2 etiquetas (sem traço: viraria ≤)
    const rects = (valor) => {
      const r = renderizar(<FrenteCarta valor={valor} naipe="soma" />);
      const total = r.div.querySelectorAll('rect').length;
      r.desmontar();
      return total;
    };
    expect(rects(6)).toBe(rects(7) + 3);
    expect(div.querySelectorAll('rect').length).toBe(rects(7) + 2);
    desmontar();
  });
});

describe('Carta e Mão', () => {
  test('especial em pé: rótulo acessível diz quanto vale agora', () => {
    const { div, desmontar } = renderizar(<Carta carta={esp('menor')} modo="numero" valeAgora={6} />);
    const botao = div.querySelector('[role="button"]');
    expect(botao.getAttribute('aria-label')).toBe('Jogar a carta menor (<) como número: vale 6 agora (naipe Soma)');
    expect(div.textContent).toContain('vale 6');
    desmontar();
  });

  test('Mão avisa a divisão com 0 no 0 em pé e mostra o valor das especiais', () => {
    const deitada = num(1, 'divisao');
    const jogador = { id: 0, nome: 'Ana', mao: [num(0), esp('menor'), num(5), esp('maior')] };
    const { div, desmontar } = renderizar(
      <Mao
        jogador={jogador}
        proximoTipo="numero"
        onJogar={() => {}}
        resultadoParcial={12}
        operadorPendente={NAIPE.divisao}
        cartaDeitada={deitada}
        qtdJogadores={3}
      />
    );
    const rotulos = [...div.querySelectorAll('[role="button"]')].map((b) => b.getAttribute('aria-label'));
    expect(rotulos[0]).toContain('Atenção: divisão com 0'); // 12 ÷ 0
    expect(rotulos[1]).toContain('vale 0 agora'); // < depois de 1÷ = 0
    expect(rotulos[1]).toContain('Atenção: divisão com 0');
    expect(rotulos[2]).not.toContain('Atenção'); // 12 ÷ 5
    expect(rotulos[3]).toContain('vale 2 agora');
    desmontar();
  });
});

describe('Tableau', () => {
  test('mostra o valor da especial jogada e a dica da carta deitada', () => {
    const tableau = [
      { tipo: 'numero', carta: num(9, 'divisao'), valor: 9 },
      { tipo: 'operador', carta: num(7, 'multiplicacao') },
      { tipo: 'numero', carta: esp('menor', 'multiplicacao'), valor: 6 },
      { tipo: 'operador', carta: num(8) },
    ];
    const { div, desmontar } = renderizar(<Tableau tableau={tableau} resultadoParcial={54} qtdJogadores={3} />);
    expect(div.textContent).toContain('9 vezes menor (<) valendo 6 mais, aguardando o próximo número');
    expect(div.textContent).toContain('vale 6');
    expect(div.textContent).toContain('deitada 8'); // número da carta deitada pendente
    expect(div.textContent.replace(/\u00a0/g, ' ')).toContain('Carta deitada: 8. Especial em pé agora: < vale 7 · = vale 8 · > vale 9.');
    desmontar();
  });

  test('divisão com 0: a conta termina sem resultado', () => {
    const tableau = [
      { tipo: 'numero', carta: num(6), valor: 6 },
      { tipo: 'operador', carta: num(2, 'divisao') },
      { tipo: 'numero', carta: num(0), valor: 0 },
    ];
    const { div, desmontar } = renderizar(<Tableau tableau={tableau} resultadoParcial={6} interrompida />);
    expect(div.textContent).toContain('divisão com 0, fim de jogo');
    expect(div.querySelector('.tableau__resultado')).toBeNull();
    desmontar();
  });
});

describe('TelaFim: derrota pela divisão com 0', () => {
  const base = {
    resultado: 'derrota',
    motivo: 'divisaoComZero',
    objetivo: 40,
    resultadoParcial: 6,
    tableau: [
      { tipo: 'numero', carta: num(6), valor: 6 },
      { tipo: 'operador', carta: num(2, 'divisao') },
      { tipo: 'numero', carta: num(0), valor: 0 },
    ],
  };
  test('x ÷ 0: não existe divisão por 0', () => {
    const { div, desmontar } = renderizar(
      <TelaFim estado={{ ...base, divisaoComZero: { dividendo: 6, divisor: 0 } }} dicas={[]} onNova={() => {}} />
    );
    expect(div.textContent).toContain('Divisão com 0!');
    expect(div.textContent).toContain('6 ÷ 0 é uma divisão por 0, que não tem resultado');
    desmontar();
  });
  test('0 ÷ x: diz que na matemática dá 0 e que a derrota é regra do jogo', () => {
    const { div, desmontar } = renderizar(
      <TelaFim
        estado={{ ...base, resultadoParcial: 0, divisaoComZero: { dividendo: 0, divisor: 5 } }}
        dicas={[]}
        onNova={() => {}}
      />
    );
    expect(div.textContent).toContain('Na matemática, 0 ÷ 5 = 0');
    expect(div.textContent).toContain('regra');
    desmontar();
  });
});

describe('TelaIdade', () => {
  test('passe o dispositivo → pergunta a idade; inválida mostra erro; válida informa', () => {
    const informar = jest.fn();
    const jogador = { id: 2, nome: 'Caio', mao: [esp('menor'), esp('igual'), esp('maior'), esp('menor')] };
    const { div, desmontar } = renderizar(<TelaIdade jogador={jogador} onInformar={informar} onAbandonar={() => {}} />);
    expect(div.textContent).toContain('Passe o dispositivo para');
    expect(div.querySelector('input')).toBeNull(); // a pergunta só aparece para a pessoa certa
    act(() => div.querySelector('button').click());
    const campo = div.querySelector('#campo-idade');
    expect(document.activeElement).toBe(campo);
    const digitar = (valor) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      act(() => {
        setter.call(campo, valor);
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      });
    };
    const enviar = () => act(() => div.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    digitar('0');
    enviar();
    expect(informar).not.toHaveBeenCalled();
    expect(div.querySelector('[role="alert"]').textContent).toContain('de 1 a 120');
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    digitar('11');
    enviar();
    expect(informar).toHaveBeenCalledWith(2, 11);
    desmontar();
  });
});
