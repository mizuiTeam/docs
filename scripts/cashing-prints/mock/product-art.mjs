// Fotos de produto da loja fictícia: ilustrações em SVG (fundo de estúdio, sombra no chão e a peça
// na cor do produto). Não dependem de rede nem de imagem de terceiros.

const LINE = 'stroke="#00000022" stroke-width="2" stroke-linejoin="round"';

const buttons = (x, from, to, step = 34) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => `<circle cx="${x}" cy="${from + i * step}" r="4" fill="#00000030"/>`).join('');

const lines = (coords) => coords.map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#00000026" stroke-width="2"/>`).join('');

// Cada peça: a cor e o desenho, numa área de 400x400 com o chão em y≈340.
const ART = {
  vestido: (c) =>
    `<path d="M172 64 L186 64 L192 112 L208 112 L214 64 L228 64 L238 150 L304 330 L96 330 L162 150 Z" fill="${c}" ${LINE}/>` +
    [[150, 210], [210, 190], [250, 250], [180, 280], [130, 300], [230, 300], [270, 300], [200, 240], [160, 250], [245, 205]]
      .map(([x, y]) => `<g fill="#ffffffcc"><circle cx="${x}" cy="${y}" r="7"/><circle cx="${x}" cy="${y}" r="3" fill="#f2c94c"/></g>`)
      .join('') +
    `<path d="M164 150 Q200 162 236 150" stroke="#00000026" stroke-width="3" fill="none"/>`,
  blusa: (c) =>
    `<path d="M140 92 L176 74 Q200 98 224 74 L260 92 L304 156 L274 174 L256 144 L256 304 L144 304 L144 144 L126 174 L96 156 Z" fill="${c}" ${LINE}/>`,
  calca: (c) =>
    `<path d="M138 70 L262 70 L280 332 L208 332 L200 156 L192 332 L120 332 Z" fill="${c}" ${LINE}/>` +
    `<path d="M138 92 L262 92" stroke="#ffffff22" stroke-width="3"/>`,
  saia: (c) =>
    `<path d="M150 84 L250 84 L304 318 L96 318 Z" fill="${c}" ${LINE}/>` +
    lines([[170, 100, 140, 318], [190, 100, 180, 318], [210, 100, 220, 318], [230, 100, 260, 318]]) +
    `<rect x="150" y="76" width="100" height="16" rx="4" fill="${c}" ${LINE}/>`,
  macacao: (c) =>
    `<path d="M162 66 L178 66 L182 120 L218 120 L222 66 L238 66 L244 170 L262 332 L208 332 L200 210 L192 332 L138 332 L156 170 Z" fill="${c}" ${LINE}/>` +
    `<rect x="176" y="128" width="48" height="34" rx="4" fill="#ffffff1f" ${LINE}/>` +
    `<circle cx="180" cy="80" r="5" fill="#d9b44a"/><circle cx="220" cy="80" r="5" fill="#d9b44a"/>`,
  camisa: (c) =>
    `<path d="M140 92 L178 72 L200 96 L222 72 L260 92 L306 200 L278 210 L256 150 L256 306 L144 306 L144 150 L122 210 L94 200 Z" fill="${c}" ${LINE}/>` +
    `<path d="M178 72 L200 112 L222 72 L210 70 L200 92 L190 70 Z" fill="#ffffff55" ${LINE}/>` +
    buttons(200, 128, 290),
  cardiga: (c) =>
    `<path d="M138 88 L180 70 L200 150 L220 70 L262 88 L310 280 L282 290 L258 170 L258 312 L142 312 L142 170 L118 290 L90 280 Z" fill="${c}" ${LINE}/>` +
    `<path d="M200 150 L200 312" stroke="#00000033" stroke-width="3"/>` +
    buttons(210, 176, 296, 40) +
    `<path d="M142 296 L258 296" stroke="#00000022" stroke-width="10"/>`,
  short: (c) =>
    `<path d="M128 120 L272 120 L290 270 L212 270 L200 196 L188 270 L110 270 Z" fill="${c}" ${LINE}/>` +
    `<rect x="128" y="108" width="144" height="22" rx="4" fill="${c}" ${LINE}/>` +
    lines([[160, 130, 152, 180], [240, 130, 248, 180]]),
  body: (c) =>
    `<path d="M158 70 L182 70 Q200 100 218 70 L242 70 L250 210 Q236 266 214 300 L186 300 Q164 266 150 210 Z" fill="${c}" ${LINE}/>` +
    lines([[176, 110, 176, 280], [200, 110, 200, 296], [224, 110, 224, 280]]),
  moletom: (c) =>
    `<path d="M136 104 L172 82 Q200 50 228 82 L264 104 L312 268 L282 278 L258 170 L258 312 L142 312 L142 170 L118 278 L88 268 Z" fill="${c}" ${LINE}/>` +
    `<path d="M172 82 Q200 130 228 82" fill="#00000018"/>` +
    `<rect x="166" y="220" width="68" height="44" rx="10" fill="#00000014"/>` +
    lines([[190, 104, 186, 150], [210, 104, 214, 150]]),
  sandalia: (c) =>
    `<path d="M80 300 Q90 270 150 268 L300 262 Q336 262 334 290 Q332 312 300 314 L120 316 Q82 316 80 300 Z" fill="#5a3a22" ${LINE}/>` +
    `<path d="M86 296 Q96 274 150 274 L300 268 Q326 268 326 288 Q324 304 300 306 L122 308 Q90 308 86 296 Z" fill="${c}"/>` +
    `<path d="M210 272 Q236 200 268 272" stroke="${c}" stroke-width="18" fill="none" stroke-linecap="round"/>` +
    `<path d="M150 274 Q176 226 206 272" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>` +
    `<path d="M120 276 Q110 236 140 230" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/>` +
    `<circle cx="141" cy="230" r="6" fill="#d9b44a"/>`,
  bolsa: (c) =>
    `<path d="M150 150 Q150 70 200 70 Q250 70 250 150" stroke="#8a5a2b" stroke-width="12" fill="none"/>` +
    `<path d="M112 150 L288 150 L270 314 L130 314 Z" fill="${c}" ${LINE}/>` +
    lines([[120, 186, 282, 186], [124, 222, 278, 222], [127, 258, 274, 258], [130, 292, 270, 292],
      [150, 150, 158, 314], [190, 150, 192, 314], [230, 150, 228, 314], [262, 150, 252, 314]]) +
    `<rect x="186" y="164" width="28" height="18" rx="4" fill="#8a5a2b"/>`,
};

// Peça e cor de cada produto do catálogo fictício, pela primeira palavra do nome.
const KIND = {
  vestido: ['vestido', '#e7a3b6'], blusa: ['blusa', '#f4efe4'], calca: ['calca', '#2c2c2e'],
  saia: ['saia', '#e5b4ad'], macacao: ['macacao', '#5d7fa6'], camisa: ['camisa', '#86abd9'],
  cardiga: ['cardiga', '#d8c19c'], short: ['short', '#7f9c78'], body: ['body', '#f7f6f2'],
  conjunto: ['moletom', '#a9abae'], sandalia: ['sandalia', '#b47b45'], bolsa: ['bolsa', '#dcbc7b'],
};

const BACKGROUNDS = ['#f6f0ea', '#eef2f0', '#f3eef5', '#f1efe9'];

export function productArt(name, index) {
  const first = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(' ')[0];
  const [kind, color] = KIND[first] ?? ['blusa', '#d8c19c'];
  const bg = BACKGROUNDS[index % BACKGROUNDS.length];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${bg}"/></linearGradient></defs>` +
    `<rect width="400" height="400" fill="url(#g)"/>` +
    `<ellipse cx="200" cy="344" rx="128" ry="14" fill="#00000014"/>` +
    ART[kind](color) +
    `</svg>`
  );
}
