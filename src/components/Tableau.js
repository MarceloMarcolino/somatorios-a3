import React from 'react';
import { formatarNumero, ehCartaNumero, valorEmPe } from '../utils/jogo';
import { rotuloFace, nomeCarta, ESPECIAIS } from '../utils/baralho';
import { FrenteCarta, ChipOperador } from './CartaFisica';

// Palavras faladas dos operadores (frase acessivel do tableau - Passo 14).
const PALAVRA_OP = {
  soma: 'mais',
  subtracao: 'menos',
  multiplicacao: 'vezes',
  divisao: 'dividido por',
};

// valor do numero jogado (especial: o valor resolvido na hora da jogada)
const valorDoItem = (item) => (item.valor !== undefined ? item.valor : item.carta.valor);

// Frase por extenso da expressao para leitores de tela.
// Ex.: "Operação em construção: 2 mais 3 vezes 4 igual a 20."
function fraseExpressao(tableau, resultadoParcial, interrompida) {
  const partes = tableau.map((item) => {
    if (item.tipo === 'operador') return PALAVRA_OP[item.carta.operador.id];
    const valor = formatarNumero(valorDoItem(item));
    return item.carta.especial ? `${nomeCarta(item.carta)} valendo ${valor}` : valor;
  });
  const pendente = tableau[tableau.length - 1].tipo === 'operador';
  let fim;
  if (interrompida) fim = ': divisão com 0, fim de jogo';
  else if (pendente) fim = ', aguardando o próximo número';
  else fim = ` igual a ${formatarNumero(resultadoParcial)}`;
  return `Operação em construção: ${partes.join(' ')}${fim}.`;
}

// Dica da carta deitada que espera o proximo numero: quanto vale cada especial em pe.
function dicaCartaDeitada(cartaDeitada, qtdJogadores) {
  const valores = ESPECIAIS.map((esp) => {
    const v = valorEmPe({ especial: esp.id }, cartaDeitada, qtdJogadores);
    return `${esp.simbolo} vale ${formatarNumero(v)}`; // sem quebrar "< vale 7" no meio
  }).join(' · ');
  if (ehCartaNumero(cartaDeitada)) {
    return `Carta deitada: ${cartaDeitada.valor}. Especial em pé agora: ${valores}.`;
  }
  return `Carta deitada sem número (${rotuloFace(cartaDeitada)}): especial em pé usa o número de jogadores (${qtdJogadores}): ${valores}.`;
}

// Mostra a conta em construcao: numeros (mini-cartas do baralho fisico, em pe) e operadores
// (chips na cor do naipe, como nos diagramas do kit) em sequencia,
// terminando com "= resultado parcial" (Passo 5). Lista com .map() + key.
// Passo 14: a frase oculta acima carrega a informacao completa; o bloco visual
// fica decorativo (aria-hidden) para o leitor nao ler a expressao duas vezes.
// Regras v0.3: o operador que espera o proximo numero mostra o numero da carta deitada (ele vale para as
// especiais em pe), assim como o operador seguido de uma especial; especial jogada em pe mostra quanto valeu;
// divisao com 0 encerra a conta (interrompida). (Sem mini-carta deitada: o 8 deitado pareceria ∞.)
export default function Tableau({ tableau, resultadoParcial, qtdJogadores = null, interrompida = false }) {
  const ultimo = tableau.length ? tableau[tableau.length - 1] : null;
  const pendente = ultimo && ultimo.tipo === 'operador' && !interrompida ? ultimo.carta : null;

  return (
    <div className="tableau mb-3">
      {tableau.length === 0 ? (
        <span className="tableau__vazio">
          <i className="fas fa-wand-magic-sparkles me-2" aria-hidden="true"></i>
          A conta aparece aqui conforme as cartas forem jogadas...
        </span>
      ) : (
        <div className="tableau__conteudo">
          <span className="visually-hidden">{fraseExpressao(tableau, resultadoParcial, interrompida)}</span>
          <div className="tableau__expressao" aria-hidden="true">
            {tableau.map((item, i) => {
              const seguinte = tableau[i + 1];
              return (
                <span key={item.carta.id} className="tableau__item">
                  {item.tipo === 'numero' ? (
                    <span className="tableau__numero">
                      <FrenteCarta valor={rotuloFace(item.carta)} naipe={item.carta.operador.id} className="mini-carta" />
                      {item.carta.especial && (
                        <span className="tableau__vale">vale {formatarNumero(valorDoItem(item))}</span>
                      )}
                    </span>
                  ) : (
                    <span className="tableau__numero">
                      <ChipOperador naipe={item.carta.operador.id} className="tableau__operador" />
                      {(item.carta === pendente || (seguinte && seguinte.carta.especial)) && (
                        <span className="tableau__vale">deitada {rotuloFace(item.carta)}</span>
                      )}
                    </span>
                  )}
                </span>
              );
            })}
            {interrompida ? (
              <span className="tableau__fatal">
                <i className="fas fa-triangle-exclamation me-1"></i>divisão com 0
              </span>
            ) : (
              <>
                <span className="tableau__igual">=</span>
                <span className="tableau__resultado">{formatarNumero(resultadoParcial)}</span>
              </>
            )}
          </div>
          {pendente && qtdJogadores !== null && (
            <p className="tableau__dica">
              {dicaCartaDeitada(pendente, qtdJogadores)}
              {resultadoParcial === 0 && pendente.operador.id === 'divisao' && (
                <strong className="tableau__alerta"> Resultado 0 com ÷: qualquer número faz uma divisão com 0 — todos perdem.</strong>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
