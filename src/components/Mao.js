import React from 'react';
import Carta from './Carta';
import { valorEmPe, ehDivisaoComZero } from '../utils/jogo';

const PERIGO_NUMERO = 'divisão com 0: todos perdem';
const PERIGO_OPERADOR = 'dividir o 0: todos perdem';

// Mostra a mao do jogador da vez e instrui claramente o que jogar (Passo 4).
// Renderiza a lista de cartas com .map() + key (requisito de listas).
// Regras v0.3 (so leitura do estado): as cartas especiais mostram quanto valem se jogadas em pe agora,
// e as jogadas que fariam uma divisao com 0 ganham um aviso (prevencao de erros).
export default function Mao({
  jogador,
  proximoTipo,
  onJogar,
  resultadoParcial = null,
  operadorPendente = null,
  cartaDeitada = null,
  qtdJogadores = 2,
}) {
  const ehOperador = proximoTipo === 'operador';
  const temEspecial = jogador.mao.some((c) => c.especial);

  // valor da especial em pe agora e aviso de divisao com 0 (null = nada a mostrar)
  const selos = (carta) => {
    if (ehOperador) {
      const perigo = resultadoParcial === 0 && carta.operador.id === 'divisao' ? PERIGO_OPERADOR : null;
      return { valeAgora: null, perigo };
    }
    const valor = valorEmPe(carta, cartaDeitada, qtdJogadores);
    const perigo =
      resultadoParcial !== null && operadorPendente && ehDivisaoComZero(resultadoParcial, operadorPendente.id, valor)
        ? PERIGO_NUMERO
        : null;
    return { valeAgora: carta.especial ? valor : null, perigo };
  };

  return (
    <section className="mao text-center" aria-label={`Mão de ${jogador.nome}`}>
      <p className="mao__jogador">
        <i className="fas fa-user me-2" aria-hidden="true"></i>
        {jogador.nome}
      </p>

      {/* Prevencao de erros + reconhecimento: dizemos exatamente o que jogar */}
      <div
        className={'faixa-instrucao ' + (ehOperador ? 'faixa-instrucao--operador' : 'faixa-instrucao--numero')}
        role="status"
      >
        <i
          className={'fas me-2 ' + (ehOperador ? 'fa-arrows-left-right' : 'fa-hashtag')}
          aria-hidden="true"
        ></i>
        Sua vez de jogar {ehOperador ? <strong>um OPERADOR</strong> : <strong>um NÚMERO</strong>}
        <span className="faixa-instrucao__dica">
          {ehOperador
            ? ' — a carta deita e vale como sinal (+, −, ×, ÷).'
            : temEspecial
              ? ' — a carta em pé vale pelo número; as especiais (<, =, >) mostram quanto valem agora.'
              : ' — a carta em pé vale pelo número.'}
        </span>
      </div>

      <div className="mao__cartas" style={{ minHeight: 140 }}>
        {jogador.mao.map((carta) => (
          <Carta key={carta.id} carta={carta} modo={proximoTipo} onJogar={onJogar} {...selos(carta)} />
        ))}
      </div>
    </section>
  );
}
