import React from 'react';
import { useDialogoAcessivel } from '../hooks/useDialogoAcessivel';
import { ChipOperador } from './CartaFisica';

// HEURÍSTICA - Ajuda e documentação. Acessível por teclado (Passo 7):
// foco preso no diálogo, Esc fecha, foco devolvido ao botão de origem.
export default function ModalRegras({ onFechar }) {
  const ref = useDialogoAcessivel(onFechar);

  return (
    <div className="modal-simples" onClick={onFechar}>
      <div
        ref={ref}
        className="card card-ludico shadow-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-regras"
        tabIndex={-1}
        style={{ maxWidth: 640, maxHeight: '85vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="marca d-flex justify-content-between align-items-center px-3 py-3 text-white">
          <h2 className="h5 m-0" id="titulo-regras">
            <i className="fas fa-book me-2" aria-hidden="true"></i>Como jogar
          </h2>
          <button className="btn-close btn-close-white" aria-label="Fechar" onClick={onFechar}></button>
        </div>
        <div className="card-body">
          <ol className="m-0">
            <li className="mb-2">
              <strong>Objetivo:</strong> todos jogam JUNTOS para que o resultado da conta chegue
              exatamente ao <strong>valor objetivo</strong>.
            </li>
            <li className="mb-2">
              <strong>Baralho:</strong> 52 cartas em quatro naipes, que são os operadores{' '}
              <ChipOperador naipe="soma" /> +, <ChipOperador naipe="subtracao" /> −,{' '}
              <ChipOperador naipe="multiplicacao" /> × e <ChipOperador naipe="divisao" /> ÷. Cada naipe tem
              10 cartas de número (0 a 9) e 3 cartas especiais: <strong>&lt; (menor)</strong>,{' '}
              <strong>= (igual)</strong> e <strong>&gt; (maior)</strong>, que não têm número: copiam um.
            </li>
            <li className="mb-2">
              <strong>Início:</strong> cada jogador recebe 4 cartas. O objetivo é a soma das mãos de
              todos (o app calcula). Na soma da mão, o &lt; vale a menor carta de número da mão, o &gt; vale
              a maior e o = copia a carta à direita (o = da ponta direita copia a primeira carta). Mão sem
              nenhuma carta de número? A parte desse jogador é a <strong>idade</strong> dele (o app pergunta).
            </li>
            <li className="mb-2">
              <strong>Na sua vez:</strong> jogue uma carta. A sequência é sempre{' '}
              <em>número, operador, número, operador...</em> A mesma carta vale como número (em pé)
              ou como operador (deitada: o sinal grande das faixas fica de pé).
            </li>
            <li className="mb-2">
              <strong>Cartas especiais em pé:</strong> copiam o número da carta deitada da conta: o &lt;
              vale esse número menos 1, o = vale o mesmo e o &gt; vale mais 1. Sem número para copiar
              (primeira carta da partida, ou carta deitada também especial), vale o número de jogadores: com
              4 jogadores, o &lt; vale 3, o = vale 4 e o &gt; vale 5. O app mostra quanto cada uma vale.
            </li>
            <li className="mb-2">
              <strong>Marcador Início da rodada (2 ou 4 jogadores):</strong> quem começa fica com o
              marcador. Quando todos jogarem 1 vez, ele passa para o próximo jogador, que começa a
              nova rodada. Assim todos alternam números e operadores. Com 2 jogadores, quem recebe o
              marcador joga duas vezes seguidas. Quando o monte de compra acaba, o marcador é
              guardado e a vez segue em ordem.
            </li>
            <li className="mb-2">
              <strong>Conta:</strong> o resultado é calculado da esquerda para a direita, sem
              prioridade de operações. Quando uma divisão não der exata, o resultado é arredondado
              para o inteiro mais próximo. Após jogar, você compra uma carta nova.
            </li>
            <li className="mb-2">
              <strong>Divisão com 0:</strong> se a conta for uma divisão e tiver 0 (resultado parcial 0,
              como em 0 ÷ 5, ou número 0, como em 12 ÷ 0), a partida acaba e todos perdem. Na matemática,
              0 ÷ 5 = 0; só a divisão por 0 não tem resultado. No Somatórios, por regra do jogo, toda
              divisão com 0 encerra a partida.
            </li>
            <li>
              <strong>Vitória:</strong> o resultado parcial bate o objetivo (todos vencem juntos).{' '}
              <strong>Derrota:</strong> as cartas acabam antes disso, ou acontece uma divisão com 0.
            </li>
          </ol>
        </div>
        <div className="card-footer bg-white border-0 text-end">
          <button className="btn btn-primary btn-grande" onClick={onFechar}>
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}
