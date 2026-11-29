// ====== Hook de estado do jogo Somatorios ======
// Concentra TODA a regra de fluxo do jogo em um unico useState + acoes (useCallback).
// Os componentes de tela so leem o "estado" e disparam as acoes - separacao limpa.
// Regras v0.3 do protótipo físico: cartas 0 e especiais < = >, divisao com 0 = derrota,
// idade de quem recebe uma mao sem carta de numero (prototipo/Somatorios-fisico-v0.3/fonte/REGRAS_CANONICAS.md).

import { useState, useCallback } from 'react';
import { criarBaralho, embaralhar } from '../utils/baralho';
import {
  aplicarOperacao,
  ehVitoria,
  somaInicial,
  temCartaNumero,
  valorEmPe,
  ehDivisaoComZero,
} from '../utils/jogo';
import { usaMarcador, marcadorInicial, proximaVez } from '../utils/marcador';

const CARTAS_POR_JOGADOR = 4;
export const IDADE_MIN = 1;
export const IDADE_MAX = 120;

// Objetivo coletivo = soma das somas iniciais (com as idades de quem nao tem carta de numero).
function calcularObjetivo(jogadores, idades) {
  return jogadores.reduce((total, j) => total + somaInicial(j.mao, idades[j.id]), 0);
}

// Distribui as cartas e monta o estado inicial (logica pura; exportada para os testes).
// "baralho" ja embaralhado: as cartas saem do FIM do array (pop), 1 por jogador por volta.
export function prepararPartida(nomes, baralhoEmbaralhado) {
  const baralho = [...baralhoEmbaralhado];

  const jogadores = nomes.map((nome, i) => ({
    id: i,
    nome: (nome && nome.trim()) || `Jogador ${i + 1}`,
    mao: [],
  }));

  // distribui 4 cartas para cada jogador
  for (let rodada = 0; rodada < CARTAS_POR_JOGADOR; rodada++) {
    for (const jogador of jogadores) {
      jogador.mao.push(baralho.pop());
    }
  }

  // mao sem nenhuma carta de numero: a parte dessa pessoa no objetivo e a idade dela (pedida antes de jogar)
  const pendentesIdade = jogadores.filter((j) => !temCartaNumero(j.mao)).map((j) => j.id);

  const base = {
    jogadores,
    baralhoCompra: baralho,
    idades: {},
    pendentesIdade,
    tableau: [],              // sequencia de cartas jogadas: { tipo: 'numero', carta, valor } | { tipo: 'operador', carta }
    resultadoParcial: null,   // resultado acumulado da operacao
    operadorPendente: null,   // operador aguardando o proximo numero
    cartaDeitada: null,       // a carta deitada da conta (o numero dela vale para as especiais em pe)
    vezAtual: 0,              // indice do jogador da vez
    // marcador "Inicio da rodada" (regra do prototipo fisico): so com 2 ou 4 jogadores
    usaMarcador: usaMarcador(jogadores.length),
    marcador: marcadorInicial(jogadores.length, 0), // quem esta com o marcador (null = sem/guardado)
    jogadasNaRodada: 0,       // jogadas ja feitas na rodada atual
    eventoRodada: null,       // 'novaRodada' | 'marcadorGuardado' | null (aviso para a proxima vez)
    proximoTipo: 'numero',    // 'numero' | 'operador' - o que deve ser jogado agora
    revelado: false,          // pass-and-play: a mao so aparece quando o jogador confirma
    resultado: null,          // 'vitoria' | 'derrota' ao fim
    motivo: null,             // ao fim: 'objetivo' | 'cartasAcabaram' | 'divisaoComZero'
    divisaoComZero: null,     // { dividendo, divisor } da conta que encerrou a partida
  };

  if (pendentesIdade.length > 0) {
    return { ...base, fase: 'idade', objetivo: null };
  }
  return { ...base, fase: 'jogando', objetivo: calcularObjetivo(jogadores, {}) };
}

export function useSomatorios() {
  // fase: 'inicio' | 'idade' | 'jogando' | 'fim'
  const [estado, setEstado] = useState({ fase: 'inicio' });

  // Inicia uma nova partida a partir de uma lista de nomes (2 a 5 jogadores).
  // opcoes.baralho (testes): baralho ja na ordem de distribuicao, no lugar do embaralhado.
  const iniciarPartida = useCallback((nomes, opcoes = {}) => {
    const baralho = opcoes.baralho || embaralhar(criarBaralho());
    setEstado(prepararPartida(nomes, baralho));
  }, []);

  // Idade de quem recebeu uma mao sem carta de numero (inteiro de 1 a 120).
  // Quando todas as idades pendentes chegam, calcula o objetivo e a partida comeca.
  const informarIdade = useCallback((idJogador, idade) => {
    setEstado((e) => {
      if (e.fase !== 'idade' || !e.pendentesIdade.includes(idJogador)) return e;
      if (!Number.isInteger(idade) || idade < IDADE_MIN || idade > IDADE_MAX) return e;
      const idades = { ...e.idades, [idJogador]: idade };
      const pendentesIdade = e.pendentesIdade.filter((id) => id !== idJogador);
      if (pendentesIdade.length > 0) return { ...e, idades, pendentesIdade };
      return { ...e, idades, pendentesIdade, fase: 'jogando', objetivo: calcularObjetivo(e.jogadores, idades) };
    });
  }, []);

  // Revela a mao do jogador da vez (depois do "passe o dispositivo").
  const revelarMao = useCallback(() => {
    setEstado((e) => (e.fase === 'jogando' ? { ...e, revelado: true } : e));
  }, []);

  // Joga uma carta da mao do jogador atual.
  const jogarCarta = useCallback((cartaId) => {
    setEstado((e) => {
      if (e.fase !== 'jogando' || !e.revelado) return e;

      // copias imutaveis do que sera alterado
      const jogadores = e.jogadores.map((j) => ({ ...j, mao: [...j.mao] }));
      const baralhoCompra = [...e.baralhoCompra];
      const tableau = [...e.tableau];
      const jogador = jogadores[e.vezAtual];

      const idx = jogador.mao.findIndex((c) => c.id === cartaId);
      if (idx === -1) return e; // carta nao esta na mao do jogador da vez
      const [carta] = jogador.mao.splice(idx, 1); // remove a carta jogada

      let { resultadoParcial, operadorPendente, cartaDeitada, proximoTipo } = e;

      if (proximoTipo === 'numero') {
        // joga como NUMERO (especial em pe copia o numero da carta deitada da conta)
        const valor = valorEmPe(carta, cartaDeitada, jogadores.length);
        tableau.push({ tipo: 'numero', carta, valor });

        // DERROTA imediata: divisao com 0 (resultado parcial 0 ou numero 0). Vem antes da vitoria.
        if (resultadoParcial !== null && ehDivisaoComZero(resultadoParcial, operadorPendente.id, valor)) {
          return {
            ...e,
            jogadores,
            tableau,
            fase: 'fim',
            resultado: 'derrota',
            motivo: 'divisaoComZero',
            divisaoComZero: { dividendo: resultadoParcial, divisor: valor },
          };
        }

        resultadoParcial = resultadoParcial === null ? valor : aplicarOperacao(resultadoParcial, operadorPendente.id, valor);
        operadorPendente = null;
        cartaDeitada = null;
        proximoTipo = 'operador';
      } else {
        // joga como OPERADOR (a carta fica deitada esperando o proximo numero)
        operadorPendente = carta.operador;
        cartaDeitada = carta;
        tableau.push({ tipo: 'operador', carta });
        proximoTipo = 'numero';
      }

      // repoe a mao comprando do baralho (se houver carta)
      if (baralhoCompra.length > 0) {
        jogador.mao.push(baralhoCompra.pop());
      }

      const base = {
        ...e,
        jogadores,
        baralhoCompra,
        tableau,
        resultadoParcial,
        operadorPendente,
        cartaDeitada,
        proximoTipo,
      };

      // VITORIA: so pode ocorrer logo apos jogar um numero (proximoTipo virou 'operador')
      if (proximoTipo === 'operador' && ehVitoria(resultadoParcial, e.objetivo)) {
        return { ...base, fase: 'fim', resultado: 'vitoria', motivo: 'objetivo' };
      }

      // DERROTA: acabaram TODAS as cartas (baralho de compra + maos) sem atingir o objetivo
      const cartasRestantes = baralhoCompra.length + jogadores.reduce((s, j) => s + j.mao.length, 0);
      if (cartasRestantes === 0) {
        return { ...base, fase: 'fim', resultado: 'derrota', motivo: 'cartasAcabaram' };
      }

      // passa a vez: com marcador (2 ou 4 jogadores), a rodada comeca com quem esta com ele;
      // sem marcador (ou depois que o monte acaba), sentido horario pulando quem ficou sem cartas
      const prox = proximaVez({
        vezAtual: e.vezAtual,
        marcador: e.marcador,
        jogadasNaRodada: e.jogadasNaRodada,
        cartasNaMao: jogadores.map((j) => j.mao.length),
        cartasNoMonte: baralhoCompra.length,
      });

      return {
        ...base,
        vezAtual: prox.vez,
        marcador: prox.marcador,
        jogadasNaRodada: prox.jogadasNaRodada,
        eventoRodada: prox.evento,
        revelado: false,
      };
    });
  }, []);

  // Volta para a tela inicial (abandonar ou nova partida).
  const voltarAoInicio = useCallback(() => setEstado({ fase: 'inicio' }), []);

  return { estado, iniciarPartida, informarIdade, revelarMao, jogarCarta, voltarAoInicio };
}
