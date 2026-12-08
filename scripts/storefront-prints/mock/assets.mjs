// As ilustrações que os widgets buscam no CDN da Mizui (static.cashing.com.br/assets). O print não
// sai para a rede: cada arquivo pedido vira um desenho simples, escolhido pelo nome do arquivo.

const svg = (body, size = 96) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96">${body}</svg>`;

const circle = (fill) => `<circle cx="48" cy="48" r="44" fill="${fill}"/>`;
const label = (text, color = '#fff', size = 34) =>
  `<text x="48" y="${48 + size / 3}" font-family="Inter,Arial" font-size="${size}" font-weight="700" text-anchor="middle" fill="${color}">${text}</text>`;

const ICONS = [
  [/disabled/, () => svg(circle('#d9d4cf') + label('%', '#fff'))],
  [/percentage/, () => svg(circle('#7C3AED') + label('%'))],
  [/absolute|subtotal|default/, () => svg(circle('#7C3AED') + label('R$', '#fff', 26))],
  [/shipping|frete/, () => svg(circle('#0E9F6E') + '<path d="M22 34h30v24H22zM52 42h12l8 8v8H52z" fill="#fff"/><circle cx="32" cy="62" r="6" fill="#fff"/><circle cx="62" cy="62" r="6" fill="#fff"/>')],
  [/buy_x_get_y|gift|brinde/, () => svg(circle('#DB2777') + '<rect x="26" y="42" width="44" height="30" rx="3" fill="#fff"/><rect x="22" y="32" width="52" height="12" rx="3" fill="#fff"/><rect x="45" y="32" width="6" height="40" fill="#DB2777"/>')],
  [/progressive/, () => svg(circle('#7C3AED') + '<rect x="24" y="54" width="12" height="16" fill="#fff"/><rect x="42" y="42" width="12" height="28" fill="#fff"/><rect x="60" y="28" width="12" height="42" fill="#fff"/>')],
  [/empty|history/, () => svg('<rect x="14" y="22" width="68" height="52" rx="8" fill="#F1ECF9"/><rect x="24" y="34" width="34" height="6" rx="3" fill="#C9B8EE"/><rect x="24" y="46" width="48" height="6" rx="3" fill="#DDD2F5"/><rect x="24" y="58" width="26" height="6" rx="3" fill="#DDD2F5"/>', 160)],
];

/** O desenho de um arquivo do CDN, pelo nome */
export function assetFor(url) {
  const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
  const match = ICONS.find(([pattern]) => pattern.test(name));
  const body = match ? match[1]() : svg(circle('#EDE7F6'));
  return { status: 200, contentType: 'image/svg+xml', body };
}
