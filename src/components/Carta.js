import React from 'react';
import { FrenteCarta } from './CartaFisica';
import { rotuloFace, nomeCarta } from '../utils/baralho';
import { formatarNumero } from '../utils/jogo';

// Componente de apresentacao de UMA carta (Passo 4), com o desenho da carta do protótipo físico.
// props:
//  - carta: { id, valor, especial, operador }
//  - modo: 'numero' | 'operador'  -> como a carta sera jogada nesta vez
//  - onJogar: funcao chamada com o id da carta (callback recebido via props)
//  - desabilitada: bloqueia o clique
//  - valeAgora: valor da carta especial se jogada em pe agora (selo "vale N"); null nas demais
//  - perigo: texto curto do aviso de divisao com 0 (selo vermelho); null sem perigo
// Numero = carta em pe (retrato). Operador = carta deitada (paisagem): o sinal grande das faixas
// fica "de pe" quando a carta deita, como no baralho impresso.
export default function Carta({ carta, modo, onJogar, desabilitada, valeAgora = null, perigo = null }) {
  const ehOperador = modo === 'operador';

  const jogar = () => {
    if (!desabilitada && onJogar) onJogar(carta.id);
  };

  const aoTeclar = (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !desabilitada && onJogar) {
      e.preventDefault();
      onJogar(carta.id);
    }
  };

  let rotuloAcessivel;
  if (ehOperador) {
    rotuloAcessivel = `Jogar como operador ${carta.operador.nome} (carta deitada ${nomeCarta(carta)})`;
  } else if (carta.especial) {
    rotuloAcessivel =
      `Jogar a carta ${nomeCarta(carta)} como número` +
      (valeAgora !== null ? `: vale ${formatarNumero(valeAgora)} agora` : '') +
      ` (naipe ${carta.operador.nome})`;
  } else {
    rotuloAcessivel = `Jogar o número ${carta.valor} (naipe ${carta.operador.nome})`;
  }
  if (perigo) rotuloAcessivel += `. Atenção: ${perigo}`;

  return (
    <div className="carta-celula">
      <div
        className={
          'carta' +
          (ehOperador ? ' carta--operador' : ' carta--numero') +
          (desabilitada ? ' carta--desabilitada' : '') +
          (perigo ? ' carta--perigo' : '')
        }
        role="button"
        tabIndex={desabilitada ? -1 : 0}
        aria-label={rotuloAcessivel}
        aria-disabled={desabilitada}
        title={rotuloAcessivel}
        onClick={jogar}
        onKeyDown={aoTeclar}
      >
        <FrenteCarta
          valor={rotuloFace(carta)}
          naipe={carta.operador.id}
          deitada={ehOperador}
          className="carta__desenho"
        />
      </div>
      {/* selos visuais: o rotulo acessivel da carta ja diz o mesmo (por isso aria-hidden) */}
      {(valeAgora !== null || perigo) && (
        <div className="carta-selos" aria-hidden="true">
          {valeAgora !== null && <span className="carta-selo">vale {formatarNumero(valeAgora)}</span>}
          {perigo && (
            <span className="carta-selo carta-selo--perigo">
              <i className="fas fa-triangle-exclamation me-1"></i>
              {perigo}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
