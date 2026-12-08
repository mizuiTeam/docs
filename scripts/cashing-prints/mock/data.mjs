// Dados da loja fictícia usada nos prints do Cashing. Tudo aqui é inventado: nenhum nome,
// e-mail, telefone ou pedido pertence a uma pessoa ou loja real.
import { productArt } from './product-art.mjs';

export const DEMO = {
  ownerId: 900001,
  ownerName: 'Ana Souza',
  ownerEmail: 'ana@lojaflorescer.com.br',
  storeName: 'Loja Florescer',
  storeUrl: 'https://lojaflorescer.com.br',
};

const DAY = 24 * 60 * 60 * 1000;
// Data fixa: os prints não mudam a cada execução
export const NOW = new Date('2026-11-20T14:30:00-03:00');

export const isoDaysAgo = (days, hours = 0) => new Date(NOW.getTime() - days * DAY - hours * 3600_000).toISOString();
export const dateDaysAgo = (days) => isoDaysAgo(days).slice(0, 10);

/** Gerador determinístico: os mesmos dados a cada execução */
export function seeded(seed = 7) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

const FIRST = ['Mariana', 'Juliana', 'Beatriz', 'Camila', 'Fernanda', 'Larissa', 'Patrícia', 'Renata', 'Aline', 'Bruna',
  'Carla', 'Daniela', 'Gabriela', 'Isabela', 'Letícia', 'Luana', 'Marcela', 'Natália', 'Paula', 'Rafaela',
  'Lucas', 'Pedro', 'Rafael', 'Thiago', 'Bruno', 'Felipe', 'Gustavo', 'Rodrigo', 'Vinícius', 'Eduardo'];
const LAST = ['Almeida', 'Barbosa', 'Cardoso', 'Costa', 'Dias', 'Ferreira', 'Gomes', 'Lima', 'Martins', 'Melo',
  'Moreira', 'Nascimento', 'Oliveira', 'Pereira', 'Ribeiro', 'Rocha', 'Santos', 'Silva', 'Teixeira', 'Vieira'];
const CITIES = [['São Paulo', 'SP'], ['Rio de Janeiro', 'RJ'], ['Belo Horizonte', 'MG'], ['Curitiba', 'PR'],
  ['Porto Alegre', 'RS'], ['Salvador', 'BA'], ['Recife', 'PE'], ['Fortaleza', 'CE'], ['Goiânia', 'GO'], ['Campinas', 'SP']];

// Foto de produto desenhada em SVG (mock/product-art.mjs): o print não depende de rede nem de imagem de terceiros
export function productImage(name, index) {
  return `data:image/svg+xml;base64,${Buffer.from(productArt(name, index)).toString('base64')}`;
}

export const PRODUCTS = [
  ['Vestido Midi Floral', 189.9], ['Blusa de Linho Off-White', 129.9], ['Calça Pantalona Preta', 159.9],
  ['Saia Plissada Rosé', 139.9], ['Macacão Jeans', 219.9], ['Camisa de Seda Azul', 179.9],
  ['Cardigã de Tricô Bege', 149.9], ['Short Alfaiataria Verde', 99.9], ['Body Canelado Branco', 69.9],
  ['Conjunto Moletom Cinza', 239.9], ['Sandália de Couro Caramelo', 199.9], ['Bolsa Tiracolo Palha', 159.9],
].map(([name, price], index) => ({
  id: 5001 + index,
  name,
  price,
  image: productImage(name, index),
  sku: `FLR-${String(100 + index)}`,
  url: `${DEMO.storeUrl}/produtos/${name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-')}`,
}));

/** Clientes fictícios: nomes combinados, e-mails no domínio de exemplo e telefones 11 9 0000-xxxx */
export const CUSTOMERS = (() => {
  const random = seeded(11);
  return Array.from({ length: 60 }, (_, index) => {
    const first = FIRST[index % FIRST.length];
    const last = LAST[Math.floor(random() * LAST.length)];
    const [city, state] = CITIES[Math.floor(random() * CITIES.length)];
    const orders = 1 + Math.floor(random() * 6);
    const spent = Math.round(orders * (120 + random() * 260) * 100) / 100;
    const slug = `${first}.${last}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return {
      id: 70001 + index,
      name: `${first} ${last}`,
      first_name: first,
      email: `${slug}@exemplo.com`,
      phone: `55119000${String(1000 + index * 37).slice(-4)}0`.slice(0, 13),
      city,
      state,
      orders,
      spent,
      last_order_days: Math.floor(random() * 120),
      created_days: 30 + Math.floor(random() * 500),
    };
  });
})();
