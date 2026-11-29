# Simulacao Monte Carlo do Somatorios v0.3 (regras de fonte/REGRAS_CANONICAS.md).
# Uso: python simular.py [partidas_por_linha]  (resultado de referencia em resultado.txt, 4000 partidas)
#      python simular.py 4000 --comparar  (36 x 52 cartas com a regra do 0 nos dois; resultado_36x52.txt)
# Regras simuladas:
#  - baralho de 52 cartas: 0 a 9 e as especiais < > = em 4 naipes (ou 36 cartas 1 a 9, para comparar com a v0.2);
#  - 4 cartas por pessoa; objetivo = soma inicial das maos (< = menor numero da mao, > = maior,
#    = copia a carta a direita, a ultima copia a primeira; mao sem numero = idade da pessoa);
#  - numero -> operador -> numero, da esquerda para a direita, divisao arredondada (meio para cima);
#  - especial em pe: < = numero da carta deitada - 1, > = + 1, = igual; sem numero deitado
#    (1a carta da partida ou carta deitada especial) usa o numero de pessoas;
#  - divisao que tenha 0 (resultado parcial 0 ou numero 0) = derrota imediata;
#  - marcador Inicio da rodada com 2 ou 4 pessoas (guardado quando o monte acaba);
#  - vitoria so logo apos um numero; derrota quando acabam todas as cartas.
# Politicas: aberta (o grupo combina olhando a mao de quem joga o proximo numero), silenciosa
# (quem deita o operador estima a media das cartas possiveis) e aleatoria.
import math
import random
import statistics
import sys
from fractions import Fraction

OPS = ['+', '-', 'x', '/']
ESPECIAIS = ['<', '>', '=']
IDADE = 10  # idade usada quando a mao nao tem nenhuma carta de numero (8+)


def valores(especiais):
    return (list(range(0, 10)) + ESPECIAIS) if especiais else list(range(1, 10))


def baralho(especiais):
    return [(v, op) for op in OPS for v in valores(especiais)]


def eh_numero(v):
    return isinstance(v, int)


def soma_inicial(mao, idade=IDADE):
    nums = [v for v, _ in mao if eh_numero(v)]
    if not nums:
        return idade

    def valor(i):
        v = mao[i][0]
        if eh_numero(v):
            return v
        if v == '<':
            return min(nums)
        if v == '>':
            return max(nums)
        return valor((i + 1) % len(mao))  # '=': copia a carta a direita (a ultima copia a primeira)

    return sum(valor(i) for i in range(len(mao)))


def valor_em_pe(v, deitada, n):
    if eh_numero(v):
        return v
    base = deitada if (deitada is not None and eh_numero(deitada)) else n
    return base - 1 if v == '<' else base + 1 if v == '>' else base


REGRA_ZERO = True  # a v0.2 nao tem a regra da divisao com 0 (desligada na comparacao com o baralho de 36)


def divisao_com_zero(r, op, v):
    return REGRA_ZERO and op == '/' and (r == 0 or v == 0)


def aplicar(r, op, v):
    if op == '+':
        return r + v
    if op == '-':
        return r - v
    if op == 'x':
        return r * v
    return math.floor(Fraction(r, v) + Fraction(1, 2))  # arredonda, meio para cima


def proxima_vez(vez, marcador, jogadas, maos, monte):
    n = len(maos)
    if marcador is not None and monte > 0:
        jogadas += 1
        if jogadas >= n:
            marcador = (marcador + 1) % n
            return marcador, marcador, 0
        return (vez + 1) % n, marcador, jogadas
    for k in range(1, n + 1):
        j = (vez + k) % n
        if maos[j]:
            return j, None, 0
    return None, None, 0


INF = float('inf')


def distancia(r, op, deitada, w, n, alvo):
    """Distancia ao objetivo se a carta w for jogada em pe depois do operador (op, deitada)."""
    val = valor_em_pe(w, deitada, n)
    if divisao_com_zero(r, op, val):
        return INF
    return abs(aplicar(r, op, val) - alvo)


def jogar(n, politica, especiais, rng):
    deck = baralho(especiais)
    rng.shuffle(deck)
    maos = [[deck.pop() for _ in range(4)] for _ in range(n)]
    alvo = sum(soma_inicial(m) for m in maos)
    sem_numero = sum(1 for m in maos if not any(eh_numero(v) for v, _ in m))
    vez, marcador, jogadas = 0, (0 if n % 2 == 0 else None), 0
    r = None
    pend = None  # (operador, numero da carta deitada)
    prox = 'num'
    turnos = 0
    st = dict(neg=False, esp_em_pe=0, zero_em_pe=0)

    def fim(v, motivo):
        return dict(v=v, motivo=motivo, t=turnos, alvo=alvo, sem_numero=sem_numero, **st)

    while True:
        mao = maos[vez]
        if prox == 'num':
            deitada = pend[1] if pend else None
            cands = []
            for i, (v, _) in enumerate(mao):
                val = valor_em_pe(v, deitada, n)
                if r is None:
                    cands.append((abs(val - alvo), i, val, False))
                elif divisao_com_zero(r, pend[0], val):
                    cands.append((INF, i, val, True))
                else:
                    cands.append((abs(aplicar(r, pend[0], val) - alvo), i, val, False))
            if politica == 'aleatoria':
                _, i, val, perde = rng.choice(cands)
            else:
                cands.sort(key=lambda c: c[0])
                _, i, val, perde = cands[0]
            v, _ = mao.pop(i)
            turnos += 1
            if not eh_numero(v):
                st['esp_em_pe'] += 1
            if v == 0:
                st['zero_em_pe'] += 1
            if perde:
                return fim(False, 'zero')
            r = val if r is None else aplicar(r, pend[0], val)
            pend = None
            prox = 'op'
            if r < 0:
                st['neg'] = True
        else:
            if politica == 'aberta':
                # quem joga o proximo numero: mesma regra de vez, com o estado depois de jogar e comprar
                tamanhos = [len(m) for m in maos]
                tamanhos[vez] += -1 + (1 if deck else 0)
                quem, _, _ = proxima_vez(vez, marcador, jogadas, tamanhos, max(len(deck) - 1, 0))
                outra = maos[quem] if quem is not None and quem != vez else None
                best = None
                for i, (v, op) in enumerate(mao):
                    if outra is not None:
                        alvos = [w for w, _ in outra]
                    else:
                        alvos = [w for k, (w, _) in enumerate(mao) if k != i]
                    for w in alvos or [v]:
                        d = distancia(r, op, v, w, n, alvo)
                        if best is None or d < best[0]:
                            best = (d, i)
                escolha = best[1]
            elif politica == 'silenciosa':
                best = None
                tipos = valores(especiais)
                for i, (v, op) in enumerate(mao):
                    ds = [distancia(r, op, v, w, n, alvo) for w in tipos]
                    exp = statistics.mean(d if d != INF else 3 * alvo for d in ds)
                    if best is None or exp < best[0]:
                        best = (exp, i)
                escolha = best[1]
            else:
                escolha = rng.randrange(len(mao))
            v, op = mao.pop(escolha)
            pend = (op, v)
            prox = 'num'
            turnos += 1
        if deck:
            mao.append(deck.pop())
        if prox == 'op' and r == alvo:
            return fim(True, 'vitoria')
        if not deck and all(not m for m in maos):
            return fim(False, 'cartas')
        vez, marcador, jogadas = proxima_vez(vez, marcador, jogadas, maos, len(deck))


def resumo(n, politica, especiais, N, semente=1234):
    global REGRA_ZERO
    REGRA_ZERO = especiais
    rng = random.Random(semente + 17 * n + (101 if especiais else 0))
    res = [jogar(n, politica, especiais, rng) for _ in range(N)]
    vit = [x for x in res if x['v']]
    tv = sorted(x['t'] for x in vit) or [0]
    return dict(
        wr=len(vit) / N,
        zero=sum(x['motivo'] == 'zero' for x in res) / N,
        tmed=statistics.median(tv), tp90=tv[int(0.9 * (len(tv) - 1))],
        alvo=statistics.mean(x['alvo'] for x in res),
        amin=min(x['alvo'] for x in res), amax=max(x['alvo'] for x in res),
        sem_num=sum(x['sem_numero'] > 0 for x in res) / N,
        esp=statistics.mean(x['esp_em_pe'] for x in res),
        neg=sum(x['neg'] for x in res) / N,
    )


def comparar(N):
    """Baralho completo (52) x variante Sem cartas especiais (36), com a regra da divisao com 0 nos dois
    (as duas formas de jogar a v0.3). Resultado de referencia em resultado_36x52.txt."""
    global REGRA_ZERO
    REGRA_ZERO = True
    print(f'# Somatorios v0.3 — 36 x 52 cartas, regra da divisao com 0 nos dois, {N} partidas por linha (semente fixa)')
    print('politica   pessoas | vitoria 36  vitoria 52 | mediana de jogadas nas vitorias 36 -> 52 | '
          'vitorias em ate 5 jogadas 36 / 52 | derrota por divisao com 0 36 / 52')
    for pol in ['aberta', 'silenciosa']:
        for n in [2, 3, 4, 5]:
            linha = []
            for esp in (False, True):
                rng = random.Random(777 + 17 * n + (101 if esp else 0))
                res = [jogar(n, pol, esp, rng) for _ in range(N)]
                vit = [x for x in res if x['v']]
                linha.append((len(vit) / N, statistics.median(x['t'] for x in vit) if vit else None,
                              sum(x['t'] <= 5 for x in vit), sum(x['motivo'] == 'zero' for x in res) / N))
            a, b = linha
            med = lambda m: '—' if m is None else f'{m:.0f}'  # sem vitórias: sem mediana
            print(f"{pol:10s} {n}       | {a[0]*100:9.1f}%  {b[0]*100:9.1f}% | {med(a[1]):>6} -> {med(b[1]):<6}"
                  f"                          | {a[2]:5d} / {b[2]:<5d}                     | {a[3]*100:4.1f}% / {b[3]*100:4.1f}%",
                  flush=True)


if __name__ == '__main__':
    if '--comparar' in sys.argv:
        args = [a for a in sys.argv[1:] if a != '--comparar']
        comparar(int(args[0]) if args else 4000)
        raise SystemExit(0)
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 4000
    print(f'# Somatorios v0.3 — {N} partidas por linha (semente fixa)')
    for pol in ['aberta', 'silenciosa', 'aleatoria']:
        for esp in [False, True]:
            for n in [2, 3, 4, 5]:
                s = resumo(n, pol, esp, N)
                print(f"{pol:10s} baralho={'52 (v0.3)' if esp else '36 (v0.2)'} n={n} | vitoria={s['wr']*100:5.1f}% "
                      f"derrota-por-divisao-com-0={s['zero']*100:5.1f}% | jogadas ate vencer mediana={s['tmed']:4.1f} "
                      f"p90={s['tp90']:2d} | objetivo med={s['alvo']:5.1f} [{s['amin']}-{s['amax']}] | "
                      f"mao-sem-numero={s['sem_num']*100:4.2f}% | especiais em pe/partida={s['esp']:.2f} | "
                      f"negativo={s['neg']*100:4.1f}%", flush=True)
