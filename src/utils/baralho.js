// ====== Baralho do Somatorios (logica pura, sem React) ======
// Regras v0.3 do protótipo físico (prototipo/Somatorios-fisico-v0.3/fonte/REGRAS_CANONICAS.md):
// 52 cartas = 13 por "naipe" (cada naipe e um operador matematico):
//  - 10 cartas de numero: 0 a 9  -> { valor: 0..9, especial: null }
//  - 3 cartas especiais: < = >    -> { valor: null, especial: 'menor' | 'igual' | 'maior' }
//    (nao tem numero: copiam um; ver src/utils/jogo.js)

// Cores = paleta das cartas do protótipo físico v0.2 (fonte/somatorios_svg.py), escolhida por
// otimização para daltonismo (pior ΔE2000 = 17,2 sob deuteranopia/protanopia/tritanopia; a antiga = 6,6).
// "cor" pinta as faixas da carta e os chips; "claro" é o fundo suave do naipe. Texto pequeno não usa "cor"
// (o + e o ÷ ficam abaixo de 4,5:1 sobre branco): use os chips ou as faixas, que são elementos gráficos (≥ 3:1).
export const OPERADORES = [
  { id: 'soma',           simbolo: '+', nome: 'Soma',          cor: '#43a02a', claro: '#e3f3dd' },
  { id: 'subtracao',      simbolo: '−', nome: 'Subtração',     cor: '#a51b1b', claro: '#f7dede' }, // sinal de menos
  { id: 'multiplicacao',  simbolo: '×', nome: 'Multiplicação', cor: '#1d3a80', claro: '#dde4f5' }, // x
  { id: 'divisao',        simbolo: '÷', nome: 'Divisão',       cor: '#a774e0', claro: '#efe5fb' }, // divisao
];

// Cartas especiais, na ordem do baralho (num baralho comum: J = <, Q = =, K = >).
export const ESPECIAIS = [
  { id: 'menor', simbolo: '<', nome: 'Menor' },
  { id: 'igual', simbolo: '=', nome: 'Igual' },
  { id: 'maior', simbolo: '>', nome: 'Maior' },
];
const ESPECIAL_POR_ID = Object.fromEntries(ESPECIAIS.map((e) => [e.id, e]));

export function dadosEspecial(id) {
  return ESPECIAL_POR_ID[id] || null;
}

// Cria as 52 cartas do baralho (id unico; por naipe: 0 a 9 e depois < = >).
export function criarBaralho() {
  const cartas = [];
  let id = 0;
  for (const operador of OPERADORES) {
    for (let valor = 0; valor <= 9; valor++) {
      cartas.push({ id: id++, valor, especial: null, operador });
    }
    for (const esp of ESPECIAIS) {
      cartas.push({ id: id++, valor: null, especial: esp.id, operador });
    }
  }
  return cartas; // 4 operadores x (10 numeros + 3 especiais) = 52 cartas
}

// O que aparece no centro da carta: o numero (0-9) ou o sinal especial ('<', '=', '>').
export function rotuloFace(carta) {
  return carta.especial ? ESPECIAL_POR_ID[carta.especial].simbolo : carta.valor;
}

// Nome falado da carta, para rotulos acessiveis: "7" ou "menor (<)".
export function nomeCarta(carta) {
  if (!carta.especial) return String(carta.valor);
  const esp = ESPECIAL_POR_ID[carta.especial];
  return `${esp.nome.toLowerCase()} (${esp.simbolo})`;
}

// Embaralhamento de Fisher-Yates (retorna um novo array, nao muta o original).
export function embaralhar(cartas) {
  const copia = [...cartas];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
