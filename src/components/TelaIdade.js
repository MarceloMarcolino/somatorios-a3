import React, { useEffect, useRef, useState } from 'react';
import { FrenteCarta } from './CartaFisica';
import { rotuloFace } from '../utils/baralho';
import { IDADE_MIN, IDADE_MAX } from '../hooks/useSomatorios';

// Regra v0.3 (raro, < 1% das partidas): quem recebe uma mão sem nenhuma carta de número (só < = >)
// entra no objetivo com a própria IDADE. Antes da partida, o app passa o dispositivo para essa pessoa
// (a mão continua escondida dos outros) e pergunta a idade. Depois de todas as idades, a partida começa.
export default function TelaIdade({ jogador, onInformar, onAbandonar }) {
  const [revelado, setRevelado] = useState(false);
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState('');
  const botaoRef = useRef(null);
  const campoRef = useRef(null);

  // foco no próximo passo: botão "Sou ..." e depois o campo da idade
  useEffect(() => {
    if (revelado) campoRef.current && campoRef.current.focus();
    else botaoRef.current && botaoRef.current.focus();
  }, [revelado]);

  const aoEnviar = (e) => {
    e.preventDefault();
    const idade = Number(texto);
    if (texto.trim() === '' || !Number.isInteger(idade) || idade < IDADE_MIN || idade > IDADE_MAX) {
      setErro(`Digite a sua idade em anos: um número inteiro de ${IDADE_MIN} a ${IDADE_MAX}.`);
      campoRef.current && campoRef.current.focus();
      return;
    }
    onInformar(jogador.id, idade);
  };

  return (
    <div className="tela-idade mx-auto">
      <div className="card card-ludico shadow-sm overflow-hidden">
        <div className="marca text-center text-white px-3 py-3">
          <h2 className="h4 m-0">Preparação da partida</h2>
        </div>
        <div className="card-body">
          {!revelado ? (
            <div className="text-center">
              <p className="tela-idade__rotulo">Passe o dispositivo para</p>
              <p className="tela-idade__nome">{jogador.nome}</p>
              <p className="text-muted">
                Antes de começar, {jogador.nome} precisa responder uma pergunta. Só{' '}
                <strong>{jogador.nome}</strong> deve ver a próxima tela.
              </p>
              <div className="d-grid gap-2">
                <button ref={botaoRef} type="button" className="btn btn-primary btn-grande" onClick={() => setRevelado(true)}>
                  <i className="fas fa-eye me-2" aria-hidden="true"></i>
                  Sou {jogador.nome}, continuar
                </button>
                <button type="button" className="btn btn-outline-secondary btn-grande" onClick={onAbandonar}>
                  <i className="fas fa-right-from-bracket me-2" aria-hidden="true"></i>Voltar ao início
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={aoEnviar} noValidate>
              <p className="tela-idade__explica">
                <strong>{jogador.nome}</strong>, a sua mão não tem nenhuma carta de número (só cartas especiais
                &lt;, = e &gt;). Pela regra, a sua parte do objetivo é a sua <strong>idade</strong>.
              </p>
              <div className="tela-idade__mao" aria-hidden="true">
                {jogador.mao.map((carta) => (
                  <FrenteCarta key={carta.id} valor={rotuloFace(carta)} naipe={carta.operador.id} className="mini-carta" />
                ))}
              </div>
              <label htmlFor="campo-idade" className="form-label fw-semibold">
                Quantos anos você tem?
              </label>
              <input
                ref={campoRef}
                id="campo-idade"
                type="number"
                inputMode="numeric"
                min={IDADE_MIN}
                max={IDADE_MAX}
                step={1}
                className={'form-control form-control-lg tela-idade__campo' + (erro ? ' is-invalid' : '')}
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value);
                  if (erro) setErro('');
                }}
                aria-invalid={erro ? 'true' : 'false'}
                aria-describedby={erro ? 'erro-idade' : undefined}
              />
              {erro && (
                <p id="erro-idade" className="tela-idade__erro" role="alert">
                  {erro}
                </p>
              )}
              <div className="d-grid mt-3">
                <button type="submit" className="btn btn-primary btn-grande">
                  <i className="fas fa-check me-2" aria-hidden="true"></i>Confirmar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
