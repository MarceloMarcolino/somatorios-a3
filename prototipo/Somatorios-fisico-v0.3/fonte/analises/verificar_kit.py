# Verificação final automática do kit Somatórios v0.3
import re, sys, fitz
from pathlib import Path

KIT = Path(__file__).resolve().parents[2]  # pasta Somatorios-fisico-v0.3
PT = 72 / 25.4
ESPERADO = {  # arquivo: (min pags, max pags)
    '01_Cartas_e_Marcadores_A4.pdf': (9, 9),
    '02_Mesa_e_Folha_de_Registro_A4.pdf': (3, 3),
    '03_Manual_de_Regras_A4.pdf': (5, 5),
    '04_Folha_de_Venda_A4.pdf': (1, 1),
    '05_Guia_do_Professor_A4.pdf': (3, 3),
    '06_Kit_de_Playtest_A4.pdf': (6, 6),
    '07_Roteiro_do_Video_Pitch_A4.pdf': (3, 3),
}
PROIBIDOS = [
    (r'36 cartas(?! de 1 a 9)', 'o baralho da v0.3 tem 52 cartas (36 só na variante "de 1 a 9")'),
    (r'\bjogador(?:a|es|as)?\b', 'use "pessoa(s)"'),
    (r'\bvalor[- ]alvo\b|\balvo\b', 'use "objetivo"'),
    (r'\bSomatori[aá]s\b|\bSomatorios\b', 'grafia: Somatórios'),
    (r'\binovador[a]?\b|\bincr[ií]vel\b|\brevolucion', 'adjetivo vazio'),
    (r'(?<=\d) ?[xX] ?(?=\d)', 'use × entre números'),
    (r'(?<=\d) - (?=\d)', 'use − (sinal de menos) entre números'),
    (r'(?<=\d) ?/ ?(?=\d)(?!\d{2,4}\b)', 'use ÷ (cuidado: datas são ok)'),
]
OBRIGATORIOS = {
    '03_Manual_de_Regras_A4.pdf': ['2–5', '10–20', '8+', '38', '63', 'Início da rodada', 'objetivo', 'resultado parcial',
                                   '52 cartas', 'Divisão com 0', 'idade', 'MENOR'],
    '04_Folha_de_Venda_A4.pdf': ['2–5', '10–20', '8+', '52 cartas', '63 × 88', 'cooperativ'],
    '01_Cartas_e_Marcadores_A4.pdf': ['MENOR', 'MAIOR', 'IGUAL', 'Divisão com 0'],
    '02_Mesa_e_Folha_de_Registro_A4.pdf': ['0 a 9', 'Divisão com 0', 'idade'],
}

def txt(doc):
    return '\n'.join(p.get_text() for p in doc)

def retangulos_carta(page, tol=1.2):
    achados = []
    for d in page.get_drawings():
        r = d.get('rect')
        if not r:
            continue
        w, h = r.width / PT, r.height / PT
        for alvo in [(63, 88), (88, 63)]:
            if abs(w - alvo[0]) <= tol and abs(h - alvo[1]) <= tol:
                achados.append((round(w, 1), round(h, 1)))
    return achados

def invade_rodape(page):
    """Texto que encosta no rodapé ('Página n/N') na mesma faixa horizontal. Duas checagens:
    1) por bloco: outro bloco de texto termina abaixo do topo do bloco do rodapé;
    2) por LINHA DE BASE (trechos de texto do PyMuPDF, em qualquer bloco): trecho cuja linha de base difere da do
       rodapé, mas cuja caixa se sobrepõe à linha do rodapé. Cobre o caso em que o PyMuPDF junta o texto invasor e o
       rodapé num bloco só, com as bordas inferiores a menos de 1 pt (revisão do Codex, 29/11/2026)."""
    ruins = []
    bl = page.get_text('blocks')
    pes = [b for b in bl if re.search(r'Página \d+/\d+', b[4])]
    for pe in pes:
        for b in bl:
            if b in pes or b[3] - b[1] > 200:
                continue
            if b[3] > pe[1] - 0.5 and b[1] < pe[1] and b[2] > pe[0] and b[0] < pe[2]:
                ruins.append(' '.join(b[4][:40].split()))
    trechos = [(bi, s) for bi, b in enumerate(page.get_text('dict')['blocks']) if b.get('type') == 0
               for ln in b['lines'] for s in ln['spans'] if s['text'].strip()]
    for bi, s in trechos:
        if not re.search(r'Página\s*\d+/\d+', s['text']):
            continue
        base = s['origin'][1]
        linha = [t for b2, t in trechos if b2 == bi and abs(t['origin'][1] - base) <= 0.3]
        x0, x1 = min(t['bbox'][0] for t in linha), max(t['bbox'][2] for t in linha)
        y0, y1 = min(t['bbox'][1] for t in linha), max(t['bbox'][3] for t in linha)
        for _, t in trechos:
            tx0, ty0, tx1, ty1 = t['bbox']
            if abs(t['origin'][1] - base) > 0.3 and ty1 > y0 + 0.5 and ty0 < y1 - 0.5 and tx1 > x0 and tx0 < x1:
                ruins.append(' '.join(t['text'][:40].split()))
        # 3) a LINHA (borda de cima) do rodapé: texto que a cruza, ou que fica entre ela e o rodapé, sem ser o rodapé
        #    (caso da nota da pág. 5 do playtest, juntada pelo PyMuPDF ao bloco do rodapé — revisão do Codex)
        for d in page.get_drawings():
            r = d.get('rect')
            if not r or r.height > 1.5 or r.width < 150 or not (y0 - 14 <= r.y0 <= y0):
                continue
            for _, t in trechos:
                tx0, ty0, tx1, ty1 = t['bbox']
                if abs(t['origin'][1] - base) <= 0.3 or tx1 <= r.x0 or tx0 >= r.x1:
                    continue
                if (ty0 < r.y1 - 0.3 and ty1 > r.y0 + 0.3) or (ty0 >= r.y1 - 0.3 and ty1 <= y1 + 0.5):
                    ruins.append(' '.join(t['text'][:40].split()))
    return list(dict.fromkeys(ruins))

problemas = 0
for nome, (mn, mx) in ESPERADO.items():
    f = KIT / nome
    if not f.exists():
        print(f'XX {nome}: NÃO EXISTE'); problemas += 1; continue
    d = fitz.open(f)
    tamanhos = sorted({f'{p.rect.width/PT:.0f}×{p.rect.height/PT:.0f}' for p in d})
    ok_pag = mn <= d.page_count <= mx
    t = txt(d)
    print(f"\n== {nome}: {d.page_count} pág. {'OK' if ok_pag else 'FORA DO ESPERADO'} | tamanhos {tamanhos} | {f.stat().st_size/1e6:.2f} MB")
    if not ok_pag: problemas += 1
    for pat, msg in PROIBIDOS:
        hits = sorted({m.group(0) for m in re.finditer(pat, t, flags=re.I)})
        if hits:
            ctx = []
            for m in list(re.finditer(pat, t, flags=re.I))[:4]:
                ctx.append(t[max(0, m.start()-35):m.end()+35].replace('\n', ' '))
            print(f'  ! {msg}: {hits} -> ' + ' | '.join(ctx))
    for termo in OBRIGATORIOS.get(nome, []):
        if termo.lower() not in t.lower():
            print(f'  ! faltando: "{termo}"'); problemas += 1
    for i, pg in enumerate(d, 1):
        for r in invade_rodape(pg):
            print(f'  ! pág. {i}: texto encostando no rodapé: "{r}"'); problemas += 1
    print(f"  PREENCHER: {t.count('PREENCHER')} ocorrências")
    if nome.startswith('04_'):
        palavras = len(re.findall(r'[A-Za-zÀ-ÿ0-9]+', t.replace('PREENCHER', '')))
        print(f'  palavras (aprox., inclui rótulos): {palavras}')
    if nome.startswith('02_'):
        for i, p in enumerate(d, 1):
            r = retangulos_carta(p)
            if r: print(f'  pág. {i}: espaços de carta medidos {r}')
        if not any(retangulos_carta(p) for p in d):
            print('  ! não achei retângulos de 63×88/88×63 (pode ser borda tracejada desenhada por CSS — conferir visualmente)')
print(f'\nProblemas bloqueantes: {problemas}')


